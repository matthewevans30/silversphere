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

  try {
    await prisma.submission.create({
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
    });

    if (data.subscribe) {
      await prisma.newsletterSubscriber.upsert({
        where: { email: data.email },
        create: { email: data.email, name: data.name, source: "contact" },
        update: { unsubscribedAt: null },
      });
    }
  } catch (err) {
    console.error("[api/contact] db error:", err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  // Matthew notification
  void sendEmail({
    to: getNotifyEmails(),
    subject: `New contact: ${data.name}`,
    html: contactNotification(data),
    replyTo: data.email,
  });

  // User confirmation
  void sendEmail({
    to: data.email,
    subject: "Got your message — I'll be in touch",
    html: contactConfirmation({ name: data.name }),
  });

  if (data.subscribe) {
    void addContactToBrevo(data.email, data.name);
  }

  return NextResponse.json({ success: true });
}
