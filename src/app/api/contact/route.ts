import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { contactSchema } from "@/lib/validate";
import { sendEmail, getNotifyEmails } from "@/lib/email/send";
import {
  contactNotification,
  contactConfirmation,
} from "@/lib/email/templates";
import { addContactToBrevo } from "@/lib/brevo";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const data = parsed.data;

  // Fire DB write + user confirmation + Brevo in background — don't block response
  void prisma.submission
    .create({
      data: {
        kind: "contact",
        name: data.name,
        email: data.email,
        phone: data.phone,
        preferredContact: data.preferred_contact,
        reason: data.reason,
        message: data.message,
        subscribeOptIn: data.subscribe ?? false,
        source: data.source,
      },
    })
    .catch((err) => console.error("[api/contact] db error:", err));

  if (data.subscribe) {
    void prisma.newsletterSubscriber
      .upsert({
        where: { email: data.email },
        create: { email: data.email, name: data.name, source: "contact" },
        update: { unsubscribedAt: null },
      })
      .catch((err) => console.error("[api/contact] newsletter upsert:", err));
    void addContactToBrevo(data.email, data.name);
  }

  void sendEmail({
    to: data.email,
    subject: "Got your message — we'll be in touch",
    html: contactConfirmation({ name: data.name, email: data.email }),
  });

  // Only AWAIT the notification to Matthew — that's the critical path
  await sendEmail({
    to: getNotifyEmails(),
    subject: `New contact: ${data.name}`,
    html: contactNotification(data),
    replyTo: data.email,
  });

  return NextResponse.json({ success: true });
}
