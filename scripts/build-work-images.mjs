/**
 * Turns raw portfolio screenshots into the web assets used on /work.
 *
 * Each source is a full macOS browser capture. We trim the window shadow, slice
 * off the browser chrome (the UI draws its own frame on top), downscale, and
 * encode to webp.
 *
 * Staleness is decided by hashing the source bytes, not by mtime — replacing a
 * file often preserves its original timestamp, which silently skipped rebuilds.
 *
 * Run after dropping new screenshots into src/assets/portfolio:
 *   node scripts/build-work-images.mjs          # only rebuild what changed
 *   node scripts/build-work-images.mjs --force  # rebuild everything
 *
 * Reports orphaned outputs whose source no longer exists.
 *
 * Also emits src/data/workImageVersions.ts — a content hash per output — which
 * the UI appends as ?v=. Without it, a replaced image keeps its URL and browsers
 * (and Next's image optimizer) happily serve the previously cached bytes.
 */
import sharp from "sharp";
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src/assets/portfolio");
const OUT = path.join(ROOT, "public/work");

/** Browser tab+address bar height in the 3644x2206 capture batch. */
const CHROME_H = 197;
const MAX_WIDTH = 2400;

/** source basename (no extension) -> output path under public/work (no extension) */
const MAP = {
  "contemplay-home": "contemplay/home",
  "contemplay-home2": "contemplay/home-2",
  "contemplay-art": "contemplay/art",
  "contemplay-art2": "contemplay/art-2",
  "contemplay-art3": "contemplay/art-3",
  "contemplay-cms": "contemplay/cms",
  "contemplay-designeye": "contemplay/apartment-therapy",
  "contemplay-designeye3": "contemplay/apartment-therapy-3",
  "contemplay-livinglens": "contemplay/living-lens",
  "contemplay-livinglens2": "contemplay/living-lens-2",
  ERH: "elk-ridge/home",
  ERH2: "elk-ridge/home-2",
  ERH3: "elk-ridge/home-3",
  ERH4: "elk-ridge/home-4",
  ERH5: "elk-ridge/home-5",
  tnr: "trunorth/home",
  tnr2: "trunorth/home-2",
  tnr3: "trunorth/home-3",
  tnr4: "trunorth/home-4",
  courseswap: "courseswap/home",
  courseswap2: "courseswap/home-2",
  courseswap3: "courseswap/home-3",
  dibella: "dibella/home",
  dibella2: "dibella/home-2",
  easystay: "easystay/home",
  easystay2: "easystay/home-2",
  jakebennett: "jake-bennett/home",
  jakebennett2: "jake-bennett/home-2",
  jakebennett3: "jake-bennett/home-3",
  hightide: "high-tide/home",
};

/** Device mockups ship pre-framed with alpha — copied through, never cropped. */
const PASSTHROUGH = {
  "easystay/app-1": 1100,
  "easystay/app-2": 1100,
};

const force = process.argv.includes("--force");

const MANIFEST = path.join(OUT, ".manifest.json");

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function hashOf(p) {
  return createHash("sha1").update(await readFile(p)).digest("hex");
}

let manifest = {};
try {
  manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
} catch {
  // first run
}

let built = 0;
let skipped = 0;
const expected = new Set();

for (const [name, outRel] of Object.entries(MAP)) {
  const srcPath = path.join(SRC, `${name}.png`);
  const outPath = path.join(OUT, `${outRel}.webp`);
  expected.add(path.relative(OUT, outPath));

  if (!(await exists(srcPath))) {
    console.warn(`!  missing source: ${name}.png`);
    continue;
  }

  const hash = await hashOf(srcPath);
  if (!force && manifest[name] === hash && (await exists(outPath))) {
    skipped++;
    continue;
  }
  manifest[name] = hash;

  const trimmed = await sharp(srcPath)
    .trim({ threshold: 12 })
    .toBuffer({ resolveWithObject: true });

  await mkdir(path.dirname(outPath), { recursive: true });
  const info = await sharp(trimmed.data)
    .extract({
      left: 0,
      top: CHROME_H,
      width: trimmed.info.width,
      height: trimmed.info.height - CHROME_H,
    })
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(outPath);

  console.log(`✓  ${outRel.padEnd(32)} ${info.width}x${info.height}`);
  built++;
}

for (const rel of Object.keys(PASSTHROUGH)) {
  expected.add(`${rel}.webp`);
}

// Flag generated files whose source is gone, so deletions don't linger.
async function walk(dir, base = "") {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = path.join(base, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(path.join(dir, entry.name), rel)));
    else if (entry.name.endsWith(".webp")) out.push(rel);
  }
  return out;
}

const orphans = (await walk(OUT)).filter((f) => !expected.has(f));
if (orphans.length) {
  console.log(`\nOrphaned (source no longer exists):`);
  for (const o of orphans) {
    console.log(`   ${o}`);
    if (process.argv.includes("--clean")) {
      await unlink(path.join(OUT, o));
      console.log(`   removed`);
    }
  }
  if (!process.argv.includes("--clean")) {
    console.log(`   re-run with --clean to delete them`);
  }
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));

// Emit cache-busting versions keyed by public path.
const versions = {};
for (const outRel of [...Object.values(MAP), ...Object.keys(PASSTHROUGH)]) {
  const outPath = path.join(OUT, `${outRel}.webp`);
  if (await exists(outPath)) {
    versions[`/work/${outRel}.webp`] = (await hashOf(outPath)).slice(0, 8);
  }
}
await writeFile(
  path.join(ROOT, "src/data/workImageVersions.ts"),
  "// Generated by scripts/build-work-images.mjs — do not edit.\n" +
    "// Content hashes appended as ?v= so replaced images bust every cache.\n" +
    `export const workImageVersions: Record<string, string> = ${JSON.stringify(versions, null, 2)};\n`
);
console.log(`\nwrote src/data/workImageVersions.ts (${Object.keys(versions).length} entries)`);

console.log(`\n${built} rebuilt, ${skipped} up to date.`);
