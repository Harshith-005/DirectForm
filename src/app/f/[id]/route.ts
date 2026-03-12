import { createServiceClient } from "@/lib/supabase/server";
import { validateTurnstile } from "@/lib/turnstile/validate";
import { rateLimit } from "@/lib/redis/rateLimit";
import { sendSubmissionEmail } from "@/lib/resend/sendEmail";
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
    const isAllowed =
      isLocalhost ||
      form.allowed_domains.length === 0 ||
      form.allowed_domains.some((d: string) => hostname.endsWith(d));

    if (!isAllowed) {
      return NextResponse.json({ error: "Domain not allowed" }, { status: 403 });
    }

    // ─── 3. PARSE FORM DATA ───
    const contentType = request.headers.get("content-type") || "";
    let rawData: Record<string, string> = {};

    if (contentType.includes("application/json")) {
      rawData = await request.json();
    } else {
      const formData = await request.formData();
      formData.forEach((value, key) => {
        rawData[key] = value.toString();
      });
    }

    // ─── 4. EXTRACT RESERVED FIELDS ───
    const redirectUrl =
      rawData._redirect || form.redirect_url || `${process.env.NEXT_PUBLIC_APP_URL}/thanks`;

    // Strip reserved fields before storing
    const { _redirect, _subject, _replyto, "cf-turnstile-response": token, ...cleanData } = rawData;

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
    const allowed = await rateLimit(ipHash, formId);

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

    // ─── 8. SEND EMAIL ───
    // ─── 8. SEND EMAIL ───
    // if (form.email_notify) {
    //   const { data: profile } = await supabase
    //     .from("profiles")
    //     .select("email")
    //     .eq("id", form.user_id)
    //     .single();
    //   if (profile?.email) {
    //     await sendSubmissionEmail(form, profile.email, cleanData);
    //   }
    // }

    // ─── 9. RESPOND ───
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