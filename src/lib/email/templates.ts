// Branded HTML email templates. Dark theme matches the SilverSphere site.
// Asset references use NEXT_PUBLIC_SITE_URL so they work in production.

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://silversphere.tech";
const SITE_LABEL = SITE.replace(/^https?:\/\//, "").replace(/\/$/, "");
const LOGO = `${SITE}/silversphereLogo.webp`;

const BG = "#0a0a0a";
const BOX = "#151515";
const BORDER = "rgba(255,255,255,0.08)";
const TEXT = "#e5e2e1";
const MUTED = "#909090";
const DIM = "#666";
const ACCENT = "#007668";

function shell(body: string, preheader = ""): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Silver Sphere</title>
</head>
<body style="margin:0; padding:0; background:${BG}; color:${TEXT}; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<span style="display:none; font-size:1px; color:${BG}; line-height:1px; max-height:0; max-width:0; opacity:0; overflow:hidden;">${preheader}</span>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:${BG};">
  <tr><td align="center" style="padding:40px 20px;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;">
      <tr><td style="padding-bottom:32px; text-align:center;">
        <img src="${LOGO}" alt="Silver Sphere" width="48" height="48" style="display:inline-block; border:0;" />
        <div style="font-family:'Space Grotesk',Helvetica,Arial,sans-serif; font-weight:700; font-size:16px; letter-spacing:-0.02em; color:${TEXT}; margin-top:8px;">SILVER SPHERE</div>
      </td></tr>
      <tr><td style="background:${BOX}; border:1px solid ${BORDER}; padding:40px 32px;">
        ${body}
      </td></tr>
      <tr><td style="padding-top:24px; text-align:center; color:${DIM}; font-size:11px; line-height:1.6;">
        Silver Sphere Tech · The Woodlands, TX<br/>
        <a href="${SITE}" style="color:${DIM}; text-decoration:underline;">${SITE_LABEL}</a>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function heading(text: string): string {
  return `<h1 style="margin:0 0 16px; font-family:'Space Grotesk',Helvetica,Arial,sans-serif; font-weight:800; font-size:24px; color:${TEXT}; letter-spacing:-0.02em;">${text}</h1>`;
}

function para(text: string): string {
  return `<p style="margin:0 0 16px; color:${MUTED}; font-size:15px; line-height:1.6;">${text}</p>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="border-radius:999px; background:#ffffff;"><a href="${href}" style="display:inline-block; padding:12px 28px; font-size:14px; font-weight:600; color:#000; text-decoration:none; border-radius:999px;">${label}</a></td></tr></table>`;
}

function row(label: string, value: string): string {
  return `<tr><td style="padding:8px 16px 8px 0; color:${DIM}; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; font-family:monospace; vertical-align:top; width:120px;">${label}</td><td style="padding:8px 0; color:${TEXT}; font-size:14px;">${escapeHtml(value)}</td></tr>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Contact ──────────────────────────────────────────────────────────────────

export function contactNotification(data: {
  name: string;
  email: string;
  phone?: string;
  preferred_contact?: string;
  reason?: string;
  message: string;
}): string {
  const rows = [
    row("Name", data.name),
    row("Email", data.email),
    data.phone ? row("Phone", data.phone) : "",
    data.preferred_contact ? row("Preferred", data.preferred_contact) : "",
    data.reason ? row("Interested in", data.reason) : "",
  ]
    .filter(Boolean)
    .join("");

  return shell(
    `
    ${heading("New contact form submission")}
    ${para(`A new inquiry came in through ${SITE_LABEL}.`)}
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%; margin:16px 0 24px; border-top:1px solid ${BORDER};">
      ${rows}
    </table>
    <div style="border-top:1px solid ${BORDER}; padding-top:16px;">
      <div style="color:${DIM}; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; font-family:monospace; margin-bottom:8px;">Message</div>
      <div style="color:${TEXT}; font-size:14px; line-height:1.6; white-space:pre-wrap;">${escapeHtml(data.message)}</div>
    </div>
    `,
    `Contact from ${data.name}`
  );
}

export function contactConfirmation(data: { name: string }): string {
  return shell(
    `
    ${heading(`Thanks for reaching out, ${escapeHtml(data.name.split(" ")[0])}.`)}
    ${para("Got your message. I'll read it carefully and get back to you within 24 hours — usually sooner.")}
    ${para("If it's urgent or you'd rather talk live, book a 30-min call below and we'll figure out what's worth building.")}
    ${button(`${SITE}/contact`, "Book a Call")}
    ${para("— Matthew")}
    `,
    "Got your message — I'll be in touch soon."
  );
}

// ── Event signup ─────────────────────────────────────────────────────────────

const EVENT_DATE = "Saturday, May 16, 2026";
const EVENT_TIME = "10:00 – 11:30 AM";
const EVENT_LOCATION = "The Woodlands, TX";

export function eventSignupNotification(data: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  hopes?: string;
}): string {
  const rows = [
    row("Name", data.name),
    row("Email", data.email),
    data.phone ? row("Phone", data.phone) : "",
    data.company ? row("Company", data.company) : "",
  ]
    .filter(Boolean)
    .join("");

  return shell(
    `
    ${heading("New seminar signup")}
    ${para("Someone signed up for Practical AI on May 16.")}
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%; margin:16px 0 24px; border-top:1px solid ${BORDER};">
      ${rows}
    </table>
    ${
      data.hopes
        ? `<div style="border-top:1px solid ${BORDER}; padding-top:16px;">
           <div style="color:${DIM}; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; font-family:monospace; margin-bottom:8px;">Hopes</div>
           <div style="color:${TEXT}; font-size:14px; line-height:1.6; white-space:pre-wrap;">${escapeHtml(data.hopes)}</div>
         </div>`
        : ""
    }
    `,
    `Seminar signup from ${data.name}`
  );
}

export function eventSignupConfirmation(data: { name: string }): string {
  return shell(
    `
    ${heading(`You're in, ${escapeHtml(data.name.split(" ")[0])}.`)}
    ${para(`You're signed up for <strong style="color:${TEXT};">Practical AI for Businesses &amp; Professionals</strong> on <strong style="color:${TEXT};">${EVENT_DATE}</strong>.`)}
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%; margin:16px 0 24px;">
      <tr>
        <td style="padding:8px 16px 8px 0; color:${DIM}; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; font-family:monospace; vertical-align:top; width:120px;">Date</td>
        <td style="padding:8px 0; color:${TEXT}; font-size:14px;">${EVENT_DATE}</td>
      </tr>
      <tr>
        <td style="padding:8px 16px 8px 0; color:${DIM}; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; font-family:monospace; vertical-align:top;">Time</td>
        <td style="padding:8px 0; color:${TEXT}; font-size:14px;">${EVENT_TIME}</td>
      </tr>
      <tr>
        <td style="padding:8px 16px 8px 0; color:${DIM}; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; font-family:monospace; vertical-align:top;">Location</td>
        <td style="padding:8px 0; color:${TEXT}; font-size:14px;">${EVENT_LOCATION}</td>
      </tr>
      <tr>
        <td style="padding:8px 16px 8px 0; color:${DIM}; font-size:12px; text-transform:uppercase; letter-spacing:0.1em; font-family:monospace; vertical-align:top;">Cost</td>
        <td style="padding:8px 0; color:${TEXT}; font-size:14px;">Free</td>
      </tr>
    </table>
    ${para("90-min lecture · 30-min Q&amp;A · 30-min open floor. You'll leave with a working automation idea and a template you can actually use.")}
    ${para("I'll send venue details and a calendar invite as we get closer. If you have questions between now and then, just reply to this email.")}
    ${para("— Matthew")}
    `,
    `You're signed up for May 16`
  );
}

// ── Newsletter ───────────────────────────────────────────────────────────────

export function newsletterWelcome(): string {
  return shell(
    `
    ${heading("Welcome to the list.")}
    ${para("One short email a week. New tools, practical workflows, and what's actually worth paying attention to in AI and automation for businesses.")}
    ${para("No pitch, no fluff. If it's not useful, unsubscribe anytime — no hard feelings.")}
    ${para("— Matthew")}
    `,
    "You're on the list."
  );
}
