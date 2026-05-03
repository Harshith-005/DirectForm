import { createTransport } from "nodemailer";
import { Form, Profile } from "@/types";

export async function sendSubmissionEmail(
  form: Form,
  profile: Profile,
  submissionData: Record<string, string>,
  customSubject?: string
) {
  // Check if user has SMTP configured
  if (
    !profile.smtp_host ||
    !profile.smtp_user ||
    !profile.smtp_pass ||
    !profile.smtp_from
  ) {
    console.log("No SMTP configured for user — skipping email");
    return;
  }

  const transporter = createTransport({
    host: profile.smtp_host,
    port: profile.smtp_port || 587,
    secure: profile.smtp_port === 465,
    auth: {
      user: profile.smtp_user,
      pass: profile.smtp_pass,
    },
  });

  const fields = Object.entries(submissionData)
    .map(
      ([key, value]) => `
      <tr>
        <td style="padding:8px 12px;font-weight:bold;background:#f4f4f4;border:1px solid #ddd">${key}</td>
        <td style="padding:8px 12px;border:1px solid #ddd">${value}</td>
      </tr>`
    )
    .join("");

  await transporter.sendMail({
    from: `"DirectForm" <${profile.smtp_from}>`,
    to: profile.email,
    subject: customSubject || `New submission on "${form.name}"`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#1E3A5F">New Form Submission</h2>
        <p>You got a new submission on <strong>${form.name}</strong></p>
        <table style="width:100%;border-collapse:collapse;margin-top:16px">
          ${fields}
        </table>
        <p style="margin-top:24px;color:#888;font-size:13px">
          Received at ${new Date().toLocaleString()}
        </p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard"
           style="display:inline-block;margin-top:16px;padding:10px 20px;background:#1E3A5F;color:white;text-decoration:none;border-radius:6px">
          View in Dashboard
        </a>
      </div>
    `,
  });
}

export async function sendAutoReplyEmail(
  form: Form,
  profile: Profile,
  recipientEmail: string,
  submissionData: Record<string, string>
) {
  // Need SMTP to send
  if (
    !profile.smtp_host ||
    !profile.smtp_user ||
    !profile.smtp_pass ||
    !profile.smtp_from
  ) {
    console.log("No SMTP configured for user — skipping auto-reply");
    return;
  }

  const transporter = createTransport({
    host: profile.smtp_host,
    port: profile.smtp_port || 587,
    secure: profile.smtp_port === 465,
    auth: {
      user: profile.smtp_user,
      pass: profile.smtp_pass,
    },
  });

  let subject = form.auto_reply_subject || "Thanks for your submission!";
  let body = form.auto_reply_body || "We have received your submission and will get back to you soon.";

  // Replace {{variables}} with submission data
  const replaceVars = (text: string) => {
    return text.replace(/\{\{\s*([^}]+)\s*\}\}/g, (match, key) => {
      const value = submissionData[key.trim()];
      return value !== undefined ? value : match;
    });
  };

  subject = replaceVars(subject);
  body = replaceVars(body);

  await transporter.sendMail({
    from: `"DirectForm" <${profile.smtp_from}>`,
    to: recipientEmail,
    subject,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#1E3A5F">${subject}</h2>
        <p style="font-size:15px;line-height:1.6;color:#333">${body.replace(/\n/g, "<br>")}</p>
        <p style="margin-top:24px;color:#888;font-size:13px">
          This is an automated reply from ${form.name}.
        </p>
      </div>
    `,
  });
}