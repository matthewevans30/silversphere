import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/lib/unsubscribe";

export async function POST(req: Request) {
  // Accept three input shapes:
  //   1. JSON body { email, token } — from our own /unsubscribe page
  //   2. Query string ?e=&t= — from Gmail RFC 8058 one-click (body is List-Unsubscribe=One-Click)
  //   3. Form-encoded body email=&token= — fallback
  const url = new URL(req.url);
  let email = (url.searchParams.get("e") ?? "").trim().toLowerCase();
  let token = (url.searchParams.get("t") ?? "").trim();

  if (!email || !token) {
    const ct = req.headers.get("content-type") ?? "";
    if (ct.includes("application/json")) {
      try {
        const body = (await req.json()) as { email?: string; token?: string };
        email = (body.email ?? "").trim().toLowerCase();
        token = (body.token ?? "").trim();
      } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
      }
    } else if (ct.includes("application/x-www-form-urlencoded")) {
      const form = new URLSearchParams(await req.text());
      email = email || (form.get("email") ?? "").trim().toLowerCase();
      token = token || (form.get("token") ?? "").trim();
    }
  }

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
