import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { createTransport } from "nodemailer";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { smtp_host, smtp_port, smtp_user, smtp_pass, smtp_from } =
    await request.json();

  if (!smtp_host || !smtp_user || !smtp_pass || !smtp_from) {
    return NextResponse.json(
      { error: "All SMTP fields are required" },
      { status: 400 }
    );
  }

  try {
    const transporter = createTransport({
      host: smtp_host,
      port: smtp_port || 587,
      secure: smtp_port === 465,
      auth: {
        user: smtp_user,
        pass: smtp_pass,
      },
    });

    await transporter.sendMail({
        from: `"DirectForm" <${smtp_from}>`,
        to: user.email!,
      subject: "DirectForm — SMTP Test Email",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#1E3A5F">SMTP Test Successful!</h2>
          <p>Your SMTP settings are configured correctly.</p>
          <p>You will now receive email notifications whenever someone submits your DirectForm forms.</p>
          <p style="margin-top:24px;color:#888;font-size:13px">
            Sent at ${new Date().toLocaleString()}
          </p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to send email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}