import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { eventSignupSchema } from "@/lib/validate";
import { sendEmail, getNotifyEmails } from "@/lib/email/send";
import {
  eventSignupNotification,
  eventSignupConfirmation,
} from "@/lib/email/templates";
import { buildMay16Ics } from "@/lib/email/ics";
import { addContactToBrevo } from "@/lib/brevo";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = eventSignupSchema.safeParse(body);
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
        kind: "event_signup",
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        hopes: data.hopes,
        heardFrom: data.heardFrom,
        eventId: data.eventId,
        subscribeOptIn: data.subscribe ?? true,
        source: data.source,
      },
    });

    if (data.subscribe) {
      await prisma.newsletterSubscriber.upsert({
        where: { email: data.email },
        create: {
          email: data.email,
          name: data.name,
          source: "event_signup",
        },
        update: { unsubscribedAt: null },
      });
    }
  } catch (err) {
    console.error("[api/event-signup] db error:", err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  void sendEmail({
    to: getNotifyEmails(),
    subject: `Seminar signup: ${data.name}`,
    html: eventSignupNotification(data),
    replyTo: data.email,
  });

  void sendEmail({
    to: data.email,
    subject: "You're signed up — May 16 seminar",
    html: eventSignupConfirmation({ name: data.name, email: data.email }),
    unsubscribeEmail: data.email,
    attachments: [
      {
        filename: "silversphere-may-16.ics",
        content: Buffer.from(buildMay16Ics()).toString("base64"),
        contentType: "text/calendar",
      },
    ],
  });

  if (data.subscribe) {
    void addContactToBrevo(data.email, data.name);
  }

  return NextResponse.json({ success: true });
}
