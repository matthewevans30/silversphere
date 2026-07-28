import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { newsletterSchema } from "@/lib/validate";
import { sendEmail, getNotifyEmails } from "@/lib/email/send";
import { newsletterWelcome } from "@/lib/email/templates";
import { addContactToBrevo } from "@/lib/brevo";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const { email, name, source } = parsed.data;

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email, name, source: source ?? "unknown" },
      update: { name: name ?? undefined, unsubscribedAt: null },
    });
  } catch (err) {
    console.error("[api/newsletter] db error:", err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  // Fire-and-log side effects. We don't fail the request if these fail.
  void sendEmail({
    to: email,
    subject: "Welcome to the list",
    html: newsletterWelcome({ email }),
    unsubscribeEmail: email,
  });
  void sendEmail({
    to: getNotifyEmails(),
    subject: `New newsletter subscriber: ${email}`,
    html: `<p><strong>${name ?? "(no name)"}</strong> subscribed.</p>
<p>Email: ${email}<br/>Source: ${source ?? "unknown"}</p>`,
    replyTo: email,
  });
  void addContactToBrevo(email, name);

  return NextResponse.json({ success: true });
}
