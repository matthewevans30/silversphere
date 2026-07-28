// Branded HTML email templates. Dark theme matches the SilverSphere site.
// Asset references use NEXT_PUBLIC_SITE_URL so they work in production.

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://silversphere.tech";
const SITE_LABEL = SITE.replace(/^https?:\/\//, "").replace(/\/$/, "");
const LOGO = `${SITE}/android-chrome-192x192.png`;

const PAGE_BG = "#2a2a2a";
const BOX = "#1c1c1c";
const BORDER = "rgba(255,255,255,0.08)";
const TEXT = "#e5e2e1";
const MUTED = "#b8b8b8";
const DIM = "#8a8a8a";
const ACCENT = "#7cd6c5";

import { unsubscribeUrl } from "@/lib/unsubscribe";

function shell(body: string, preheader = "", recipientEmail?: string): string {
  const unsubBlock = recipientEmail
    ? `<div style="margin-top:14px; color:${DIM}; font-size:11px; line-height:1.7;">
          Didn&rsquo;t sign up for this? <a href="${unsubscribeUrl(
            recipientEmail
          )}" style="color:${DIM}; text-decoration:underline;">Unsubscribe</a> and we won&rsquo;t email you again.
        </div>`
    : "";
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="dark light" />
<meta name="supported-color-schemes" content="dark light" />
<title>silversphere.tech</title>
</head>
<body style="margin:0; padding:0; background:${PAGE_BG}; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<span style="display:none; font-size:1px; color:${PAGE_BG}; line-height:1px; max-height:0; max-width:0; opacity:0; overflow:hidden;">${preheader}</span>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:${PAGE_BG};">
  <tr><td align="center" style="padding:48px 20px;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px; background:${BOX}; border:1px solid ${BORDER}; border-radius:6px;">
      <tr><td align="center" style="padding:40px 40px 8px;">
        <img src="${LOGO}" alt="silversphere.tech" width="56" height="56" style="display:block; border:0; margin:0 auto;" />
        <div style="font-family:'Space Grotesk',Helvetica,Arial,sans-serif; font-weight:700; font-size:14px; letter-spacing:0.08em; color:${TEXT}; margin-top:12px; text-transform:uppercase;">silversphere.tech</div>
      </td></tr>
      <tr><td style="padding:24px 40px 40px; text-align:center;">
        ${body}
      </td></tr>
      <tr><td style="padding:20px 40px 28px; text-align:center; color:${DIM}; font-size:11px; line-height:1.7; letter-spacing:0.02em; border-top:1px solid ${BORDER};">
        Silver Sphere Tech &middot; The Woodlands, TX<br/>
        <a href="${SITE}" style="color:${DIM}; text-decoration:underline;">${SITE_LABEL}</a>
        ${unsubBlock}
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function heading(text: string): string {
  return `<h1 style="margin:0 0 20px; font-family:'Space Grotesk',Helvetica,Arial,sans-serif; font-weight:700; font-size:26px; line-height:1.25; color:${TEXT}; letter-spacing:-0.02em; text-align:center;">${text}</h1>`;
}

function para(text: string): string {
  return `<p style="margin:0 0 16px; color:${MUTED}; font-size:15px; line-height:1.65; text-align:center;">${text}</p>`;
}

function row(label: string, value: string): string {
  return `<tr><td style="padding:10px 20px 10px 0; color:${DIM}; font-size:11px; text-transform:uppercase; letter-spacing:0.12em; font-family:monospace; vertical-align:top; width:110px; text-align:left;">${label}</td><td style="padding:10px 0; color:${TEXT}; font-size:14px; text-align:left;">${escapeHtml(
    value
  )}</td></tr>`;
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
      <div style="color:${TEXT}; font-size:14px; line-height:1.6; white-space:pre-wrap;">${escapeHtml(
      data.message
    )}</div>
    </div>
    `,
    `Contact from ${data.name}`
  );
}

export function contactConfirmation(data: {
  name: string;
  email: string;
}): string {
  return shell(
    `
    ${heading(
      `Thanks for reaching out, ${escapeHtml(data.name.split(" ")[0])}.`
    )}
    ${para("We received your message and will be in contact shortly.")}
    ${para("— The Silver Sphere Team")}
    `,
    "Got your message — we'll be in touch soon.",
    data.email
  );
}

// ── Event signup ─────────────────────────────────────────────────────────────

const EVENT_DATE = "Saturday, May 16, 2026";
const EVENT_TIME = "10:00 – 11:30 AM seminar; optional Q&A and open floor until 12:30 PM";
const EVENT_VENUE = "Kevin Brady Community Center, Room #121";
const EVENT_LOCATION = "The Woodlands, TX";

export function eventSignupNotification(data: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  hopes?: string;
  heardFrom?: string;
}): string {
  const rows = [
    row("Name", data.name),
    row("Email", data.email),
    data.phone ? row("Phone", data.phone) : "",
    data.company ? row("Company", data.company) : "",
    data.heardFrom ? row("Heard via", data.heardFrom) : "",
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
           <div style="color:${TEXT}; font-size:14px; line-height:1.6; white-space:pre-wrap;">${escapeHtml(
            data.hopes
          )}</div>
         </div>`
        : ""
    }
    `,
    `Seminar signup from ${data.name}`
  );
}

export function eventSignupConfirmation(data: {
  name: string;
  email: string;
}): string {
  return shell(
    `
    ${heading(`You're in, ${escapeHtml(data.name.split(" ")[0])}.`)}
    ${para(
      `You're signed up for <strong style="color:${TEXT};">Practical AI for Businesses &amp; Professionals</strong> on <strong style="color:${TEXT};">${EVENT_DATE}</strong>.`
    )}
    <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:24px auto 28px; border-top:1px solid ${BORDER}; border-bottom:1px solid ${BORDER};">
      ${row("Date", EVENT_DATE)}
      ${row("Time", EVENT_TIME)}
      <tr><td style="padding:10px 20px 10px 0; color:${DIM}; font-size:11px; text-transform:uppercase; letter-spacing:0.12em; font-family:monospace; vertical-align:top; width:110px; text-align:left;">Venue</td><td style="padding:10px 0; color:${TEXT}; font-size:14px; text-align:left;">${EVENT_VENUE}<br/><span style="color:${MUTED};">${EVENT_LOCATION}</span></td></tr>
      <tr><td style="padding:10px 20px 10px 0; color:${DIM}; font-size:11px; text-transform:uppercase; letter-spacing:0.12em; font-family:monospace; vertical-align:top; text-align:left;">Cost</td><td style="padding:10px 0; color:${ACCENT}; font-size:14px; font-weight:600; text-align:left;">Free</td></tr>
    </table>
    ${para(
      "The 90-minute seminar runs from 10:00 to 11:30 AM, followed by optional Q&amp;A and open floor time until 12:30 PM."
    )}
    ${para(
      `A calendar invite is attached to this email. If you have any questions between now and then, just reply.`
    )}
    ${para(
      `Matthew · <a href="${SITE}" style="color:${ACCENT}; text-decoration:none;">${SITE_LABEL}</a>`
    )}
    `,
    `You're signed up for May 16`,
    data.email
  );
}

// ── Seminar handout ──────────────────────────────────────────────────────────

export function handoutDelivery(data: { name?: string; email: string }): string {
  const firstName = data.name ? escapeHtml(data.name.split(" ")[0]) : null;
  const link = `${SITE}/handout/files`;
  return shell(
    `
    ${heading(firstName ? `Here it is, ${firstName}.` : "Here's your handout.")}
    ${para(
      "Everything we covered at Practical AI for Businesses &amp; Professionals on May 16 — workflows, tools, and the prompts we walked through — is collected on the page below."
    )}
    <div style="text-align:center; margin:28px 0;">
      <a href="${link}" style="display:inline-block; background:${TEXT}; color:#0a0a0a; text-decoration:none; font-family:'Space Grotesk',Helvetica,Arial,sans-serif; font-weight:600; font-size:14px; padding:14px 28px; border-radius:999px; letter-spacing:0.02em;">Open the handout</a>
    </div>
    ${para(
      `Or paste this into your browser: <a href="${link}" style="color:${ACCENT}; text-decoration:none;">${link}</a>`
    )}
    ${para(
      "You can grab individual files or download everything as a zip. Questions while you're working through it? Just reply."
    )}
    ${para(
      `Matthew · <a href="${SITE}" style="color:${ACCENT}; text-decoration:none;">${SITE_LABEL}</a>`
    )}
    `,
    "Your seminar handout is ready.",
    data.email
  );
}

export function handoutNotification(data: {
  name?: string;
  email: string;
}): string {
  const rows = [
    data.name ? row("Name", data.name) : "",
    row("Email", data.email),
  ]
    .filter(Boolean)
    .join("");

  return shell(
    `
    ${heading("Handout requested")}
    ${para("Someone grabbed the May 16 seminar handout.")}
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%; margin:16px 0 24px; border-top:1px solid ${BORDER};">
      ${rows}
    </table>
    `,
    `Handout request from ${data.name ?? data.email}`
  );
}

// ── Seminar reminder (T-2 days) ──────────────────────────────────────────────

export function seminarReminder(data: {
  name?: string;
  email: string;
}): string {
  const firstName = data.name ? escapeHtml(data.name.split(" ")[0]) : null;
  return shell(
    `
    ${heading(firstName ? `See you tomorrow, ${firstName}.` : "See you tomorrow.")}
    ${para(
      "Our first meetup, <strong style=\"color:" +
        TEXT +
        ';">Practical AI for Businesses &amp; Professionals</strong>, is tomorrow morning.'
    )}
    <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:24px auto 28px; border-top:1px solid ${BORDER}; border-bottom:1px solid ${BORDER};">
      ${row("Date", "Saturday, May 16")}
      ${row("Time", "10:00 AM")}
      <tr><td style="padding:10px 20px 10px 0; color:${DIM}; font-size:11px; text-transform:uppercase; letter-spacing:0.12em; font-family:monospace; vertical-align:top; width:110px; text-align:left;">Venue</td><td style="padding:10px 0; color:${TEXT}; font-size:14px; text-align:left;">Kevin Brady Community Center<br/><span style="color:${MUTED};">Room #121 · The Woodlands, TX</span></td></tr>
    </table>
    ${para(
      "We're going to cover a spectrum of ways AI and automations can work for you, and I'd like to open the floor to you too. If you have any workflows where AI has been working for you — or where you want it to work, but it isn't yet — feel free to bring questions and/or success stories."
    )}
    ${para(
      "We anticipate a pretty full house tomorrow, so please update your attendance if your plans have changed."
    )}
    ${para("Looking forward to seeing y'all there!")}
    ${para(
      `Matthew · <a href="${SITE}" style="color:${ACCENT}; text-decoration:none;">${SITE_LABEL}</a>`
    )}
    `,
    "Tomorrow: Practical AI for Businesses & Professionals.",
    data.email
  );
}

// ── Newsletter ───────────────────────────────────────────────────────────────

export function newsletterWelcome(data: { email: string }): string {
  return shell(
    `
    ${heading("Hello and welcome!")}
    ${para(
      "We'll be sharing one short email a week regarding new tools, practical workflows, and what's worth paying attention to in AI and automation for businesses."
    )}
    ${para(
      "If this landed in your spam, be sure to add us to your contacts to ensure you get our future emails."
    )}
    ${para("— Matthew")}
    `,
    "You're on the list.",
    data.email
  );
}
