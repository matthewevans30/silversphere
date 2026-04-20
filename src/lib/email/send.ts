import { Resend } from "resend";

const resendKey = process.env.RESEND_API_KEY;
const resend = resendKey ? new Resend(resendKey) : null;

const FROM = process.env.EMAIL_FROM ?? "matthew@silversphere.tech";
const FROM_NAME = process.env.EMAIL_FROM_NAME ?? "Matthew — Silver Sphere";

export interface EmailAttachment {
  filename: string;
  content: string; // base64-encoded
  contentType?: string;
}

export interface SendArgs {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
}

export async function sendEmail({
  to,
  subject,
  html,
  replyTo,
  attachments,
}: SendArgs) {
  if (!resend) {
    console.warn("[email] RESEND_API_KEY not set — skipping send:", subject);
    return { success: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    const result = await resend.emails.send({
      from: `${FROM_NAME} <${FROM}>`,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      replyTo,
      attachments,
    });
    if (result.error) {
      console.error("[email] send failed:", result.error);
      return { success: false, error: result.error.message };
    }
    return { success: true, id: result.data?.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[email] send threw:", err);
    return { success: false, error: message };
  }
}

export function getNotifyEmails(): string[] {
  return (process.env.NOTIFY_EMAILS ?? "matthewevans300@gmail.com")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
}
