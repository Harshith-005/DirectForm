import { Resend } from "resend";
import { Form } from "@/types";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendSubmissionEmail(
  form: Form,
  toEmail: string,
  submissionData: Record<string, string>
) {
  // Build the fields section of the email
  const fields = Object.entries(submissionData)
    .map(([key, value]) => `<tr>
      <td style="padding:8px 12px;font-weight:bold;background:#f4f4f4;border:1px solid #ddd">${key}</td>
      <td style="padding:8px 12px;border:1px solid #ddd">${value}</td>
    </tr>`)
    .join("");

  await resend.emails.send({
    from: "StaticForm <onboarding@resend.dev>",
    to: toEmail,
    subject: `New submission on "${form.name}"`,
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