import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { handoutSchema } from "@/lib/validate";
import { sendEmail, getNotifyEmails } from "@/lib/email/send";
import { handoutDelivery, handoutNotification } from "@/lib/email/templates";
import { addContactToBrevo } from "@/lib/brevo";

const HANDOUT_EVENT_ID = "may-16-2026";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = handoutSchema.safeParse(body);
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
        kind: "handout",
        name: data.name,
        email: data.email,
        eventId: HANDOUT_EVENT_ID,
        subscribeOptIn: data.subscribe ?? false,
        source: data.source,
      },
    });

    if (data.subscribe) {
      await prisma.newsletterSubscriber.upsert({
        where: { email: data.email },
        create: {
          email: data.email,
          name: data.name,
          source: "handout",
        },
        update: { unsubscribedAt: null },
      });
    }
  } catch (err) {
    console.error("[api/handout] db error:", err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  void sendEmail({
    to: getNotifyEmails(),
    subject: `Handout requested: ${data.name ?? data.email}`,
    html: handoutNotification(data),
    replyTo: data.email,
  });

  void sendEmail({
    to: data.email,
    subject: "Your seminar handout — Practical AI, May 16",
    html: handoutDelivery({ name: data.name, email: data.email }),
    unsubscribeEmail: data.email,
  });

  if (data.subscribe) {
    void addContactToBrevo(data.email, data.name);
  }

  return NextResponse.json({ success: true });
}
