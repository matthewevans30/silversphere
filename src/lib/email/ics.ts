const EVENT_UID = "may-16-2026@silversphere.tech";
const EVENT_TITLE = "Practical AI for Businesses & Professionals";
const EVENT_DESCRIPTION =
  "Free 90-minute seminar on practical AI tools and workflows, followed by 30 minutes of Q&A and 30 minutes of open floor for one-on-one conversations.\\n\\nHosted by Silver Sphere Tech. https://silversphere.tech/seminar";
const EVENT_LOCATION =
  "Kevin Brady Community Center, Room #121, The Woodlands, TX";
// 2026-05-16 10:00 America/Chicago (CDT = UTC-5) → 15:00 UTC
// End 11:30 → 16:30 UTC; plus 30 Q&A + 30 floor → 12:30 local = 17:30 UTC
const START_UTC = "20260516T150000Z";
const END_UTC = "20260516T173000Z";

function stamp(): string {
  return new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

export function buildMay16Ics(): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Silver Sphere Tech//Event//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${EVENT_UID}`,
    `DTSTAMP:${stamp()}`,
    `DTSTART:${START_UTC}`,
    `DTEND:${END_UTC}`,
    `SUMMARY:${EVENT_TITLE}`,
    `DESCRIPTION:${EVENT_DESCRIPTION}`,
    `LOCATION:${EVENT_LOCATION}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
