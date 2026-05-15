import { promises as fs } from "node:fs";
import path from "node:path";
import JSZip from "jszip";

const HANDOUT_DIR = "AI_Automations_Takeaways";
const ZIP_FILENAME = "Practical-AI-Seminar-Takeaways.zip";

export async function GET() {
  const dir = path.join(process.cwd(), "public", HANDOUT_DIR);

  let entries: string[];
  try {
    entries = await fs.readdir(dir);
  } catch {
    return new Response("Handout not available", { status: 404 });
  }

  const zip = new JSZip();
  for (const name of entries) {
    if (name.startsWith(".")) continue;
    const buf = await fs.readFile(path.join(dir, name));
    zip.file(name, buf);
  }

  const buf = await zip.generateAsync({ type: "nodebuffer" });

  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${ZIP_FILENAME}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
