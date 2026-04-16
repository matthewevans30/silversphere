// Optional Brevo (Sendinblue) contact sync. No-ops if BREVO_API_KEY is unset.

const API_KEY = process.env.BREVO_API_KEY;
const LIST_ID = process.env.BREVO_LIST_ID;

export async function addContactToBrevo(email: string, name?: string) {
  if (!API_KEY) return { skipped: true };

  try {
    const [firstName, ...rest] = (name ?? "").trim().split(" ");
    const lastName = rest.join(" ");

    const res = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "api-key": API_KEY,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        email,
        attributes: firstName
          ? { FIRSTNAME: firstName, LASTNAME: lastName }
          : undefined,
        listIds: LIST_ID ? [Number(LIST_ID)] : undefined,
        updateEnabled: true,
      }),
    });

    if (!res.ok && res.status !== 204) {
      const text = await res.text();
      // 400 "Contact already exist" is common + harmless when updateEnabled used with list
      if (res.status === 400 && text.includes("already exist")) {
        return { success: true, alreadyExists: true };
      }
      console.error("[brevo] failed:", res.status, text);
      return { success: false, error: `${res.status}: ${text}` };
    }
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[brevo] threw:", err);
    return { success: false, error: message };
  }
}
