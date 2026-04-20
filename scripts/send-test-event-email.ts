// Sends the event signup confirmation email (with .ics attachment) to a test inbox.
// Run: npx tsx scripts/send-test-event-email.ts

import "dotenv/config";
import { sendEmail } from "../src/lib/email/send";
import { eventSignupConfirmation } from "../src/lib/email/templates";
import { buildMay16Ics } from "../src/lib/email/ics";

const TO = "matthewevans300@gmail.com";
const TEST_NAME = "Matthew";

async function main() {
  console.log(`Sending test event confirmation to ${TO}…`);

  const result = await sendEmail({
    to: TO,
    subject: "You're signed up — May 16 seminar",
    html: eventSignupConfirmation({ name: TEST_NAME, email: TO }),
    attachments: [
      {
        filename: "silversphere-may-16.ics",
        content: Buffer.from(buildMay16Ics()).toString("base64"),
        contentType: "text/calendar",
      },
    ],
  });

  if (result.success) {
    console.log(`✓ Sent. Resend id: ${result.id}`);
  } else {
    console.error(`✗ Failed: ${result.error}`);
    process.exit(1);
  }
}

main();
