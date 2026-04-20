import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/lib/unsubscribe";

export async function POST(req: Request) {
  let body: { email?: string; token?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const token = (body.token ?? "").trim();

  if (!email || !token || !verifyToken(email, token)) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: {
        email,
        unsubscribedAt: new Date(),
        source: "unsubscribe",
      },
      update: { unsubscribedAt: new Date() },
    });
  } catch (err) {
    console.error("[api/unsubscribe] db error:", err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
