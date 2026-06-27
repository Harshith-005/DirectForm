import { createServiceClient } from "@/lib/supabase/server";
import { validateTurnstile } from "@/lib/turnstile/validate";
import { rateLimit } from "@/lib/redis/rateLimit";
import { sendSubmissionEmail, sendAutoReplyEmail } from "@/lib/smtp/sendEmail";
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: formId } = await params;
  const origin = request.headers.get("origin") || "";

  try {
    const supabase = createServiceClient();

    // ─── 1. FETCH FORM ───
    const { data: form, error: formError } = await supabase
      .from("forms")
      .select("*")
      .eq("id", formId)
      .single();

    if (formError || !form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    // ─── 2. CORS CHECK ───
    const hostname = origin.replace(/https?:\/\//, "").replace(/:\d+$/, "");
    const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";
    const allowedDomains = form.allowed_domains || [];
    const isAllowed =
      isLocalhost ||
      allowedDomains.length === 0 ||
      allowedDomains.some((d: string) => hostname.endsWith(d));

    if (!isAllowed) {
      return NextResponse.json({ error: "Domain not allowed" }, { status: 403 });
    }

    // ─── 3. PARSE & SANITIZE FORM DATA ───
    const contentType = request.headers.get("content-type") || "";
    const contentLength = parseInt(request.headers.get("content-length") || "0", 10);

    // Limit arbitrary payload size to 2MB to prevent memory exhaustion attacks
    if (contentLength > 2 * 1024 * 1024) {
      return NextResponse.json({ error: "Payload too large (Max 2MB)" }, { status: 413 });
    }

    let rawData: Record<string, string> = {};

    if (contentType.includes("application/json")) {
      try {
        const bodyText = await request.text();
        if (bodyText) {
          rawData = JSON.parse(bodyText);
        }
      } catch (e) {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
      }
    } else {
      const formData = await request.formData();
      formData.forEach((value, key) => {
        rawData[key] = value.toString();
      });
    }

    // Basic XSS Sanitization: Strip specific dangerous tags from all string values
    for (const key in rawData) {
      if (typeof rawData[key] === "string") {
        rawData[key] = rawData[key]
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "[filtered]") // Remove script blocks
          .replace(/onerror\s*=\s*(['"]?).*?\1/gi, "[filtered]") // Remove inline event handler exploits
          .trim();
      }
    }

    // ─── 4. EXTRACT RESERVED FIELDS ───
    const thanksUrl = new URL(`${process.env.NEXT_PUBLIC_APP_URL}/thanks`);
    if (origin) {
      thanksUrl.searchParams.set("return", origin);
    }
    const redirectUrl =
      rawData._next || rawData._redirect || form.redirect_url || thanksUrl.toString();
    const replyTo = rawData._replyto;
    const customSubject = rawData._subject;
    const gotcha = rawData._gotcha;

    // Honeypot check
    if (gotcha) {
      // It's a bot. Silently accept and return.
      const isJsonRequest = contentType.includes("application/json");
      if (isJsonRequest) {
        return NextResponse.json({ success: true });
      }
      return NextResponse.redirect(redirectUrl, { status: 302 });
    }

    // Strip reserved fields before storing
    const { _next, _redirect, _subject, _replyto, _gotcha, "cf-turnstile-response": token, ...cleanData } = rawData;

    // ─── 5. TURNSTILE VALIDATION ───
    if (token) {
      const valid = await validateTurnstile(token);
      if (!valid) {
        return NextResponse.json({ error: "Spam check failed" }, { status: 400 });
      }
    }

    // ─── 6. RATE LIMITING ───
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const ipHash = createHash("sha256").update(ip).digest("hex");
    let allowed = true;
    try {
      allowed = await rateLimit(ipHash, formId);
    } catch (err) {
      // If Redis is unavailable, skip rate limiting but don't crash the submission
      console.error("Rate limit check failed (Redis unavailable), skipping:", err);
    }

    if (!allowed) {
      return NextResponse.json({ error: "Too many submissions" }, { status: 429 });
    }

    // ─── 7. STORE SUBMISSION ───
    const { error: insertError } = await supabase
      .from("submissions")
      .insert({
        form_id: formId,
        data: cleanData,
        ip_hash: ipHash,
      });

    if (insertError) {
      return NextResponse.json({ error: "Failed to save submission" }, { status: 500 });
    }

    // ─── 8. SEND EMAIL & AUTO-REPLY ───
    const needsProfile = form.email_notify || form.auto_reply_enabled;
    let profile = null;

    if (needsProfile) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", form.user_id)
        .single();
      profile = data;
    }

    if (form.email_notify && profile) {
      try {
        await sendSubmissionEmail(form, profile, cleanData, customSubject);
      } catch (err) {
        console.error("Submission email error:", err);
      }
    }

    // ─── 9. AUTO-REPLY ───
    if (form.auto_reply_enabled && profile) {
      const recipientEmail = replyTo || cleanData.email;
      if (recipientEmail) {
        sendAutoReplyEmail(form, profile, recipientEmail, cleanData).catch((err) =>
          console.error("Auto-reply error:", err)
        );
      }
    }

    // ─── 10. TRIGGER WEBHOOK ───
    if (form.webhook_url) {
      // Fire and forget
      fetch(form.webhook_url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form_id: form.id,
          form_name: form.name,
          data: cleanData,
          created_at: new Date().toISOString()
        })
      }).catch(err => console.error("Webhook error:", err));
    }

    // ─── 11. RESPOND ───
    const isJsonRequest = contentType.includes("application/json");
    if (isJsonRequest) {
      return NextResponse.json({ success: true });
    }

    return NextResponse.redirect(redirectUrl, { status: 302 });

  } catch (err) {
    console.error("Submit error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}