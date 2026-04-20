import crypto from "node:crypto";

const SECRET = process.env.UNSUBSCRIBE_SECRET ?? process.env.RESEND_API_KEY ?? "";
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://silversphere.tech";

export function signEmail(email: string): string {
  if (!SECRET) throw new Error("UNSUBSCRIBE_SECRET not configured");
  return crypto
    .createHmac("sha256", SECRET)
    .update(email.toLowerCase())
    .digest("hex")
    .slice(0, 32);
}

export function verifyToken(email: string, token: string): boolean {
  if (!SECRET || !email || !token) return false;
  const expected = signEmail(email);
  if (expected.length !== token.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token));
}

export function unsubscribeUrl(email: string): string {
  const token = signEmail(email);
  const params = new URLSearchParams({ e: email, t: token });
  return `${SITE}/unsubscribe?${params.toString()}`;
}
