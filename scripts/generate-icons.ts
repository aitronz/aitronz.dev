/* Regenerate public/apple-touch-icon.png from the current avatar. */
import { readFileSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { getAvatarSrc } from "../src/lib/avatar.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");

const src = getAvatarSrc();
if (!src) {
  console.error(
    "No avatar found: add public/avatar.jpg (.png/.webp, any case) first.",
  );
  process.exit(1);
}

const input = join(PUBLIC, basename(src));
const out = join(PUBLIC, "apple-touch-icon.png");

await sharp(readFileSync(input)).resize(180, 180, { fit: "cover" }).png().toFile(out);
console.log(
  `Wrote public/apple-touch-icon.png from ${basename(src)}. Rebuild to ship it.`,
);
