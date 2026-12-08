/* Regenerate public/og.png from the current avatar.*/
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { html } from "satori-html";
import { Resvg } from "@resvg/resvg-js";
import { site } from "../src/lib/site.ts";
import { getAvatarSrc } from "../src/lib/avatar.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const FONTS = join(ROOT, "scripts", "og-fonts");

const W = 1200;
const H = 630;
const VOID = "#141210";
const BONE = "#F2EDE3";
const FOG = "#B7AEA1";
const DIM = "#8C8478";
const ACCENT = "#E8A33D";

function findAvatar(): string | null {
  const src = getAvatarSrc();
  return src ? join(PUBLIC, basename(src)) : null;
}

const domain: string = site.email.split("@")[1];
const nickname: string =
  site.socials.find((s) => s.label === "GitHub")?.handle.replace(/^@/, "") ??
  "aitronz";
const city: string = site.location.split(",")[0];

const avatarPath = findAvatar();
if (!avatarPath) {
  console.error(
    "No avatar found: add public/avatar.jpg (.png/.webp, any case) first.",
  );
  process.exit(1);
}

const ext: string = (avatarPath.split(".").pop() ?? "jpeg")
  .toLowerCase()
  .replace("jpg", "jpeg");
const avatarURI: string = `data:image/${ext};base64,${readFileSync(avatarPath).toString("base64")}`;

const bricolageBold = readFileSync(join(FONTS, "Bricolage-Bold.ttf"));
const bricolageRegular = readFileSync(join(FONTS, "Bricolage-Regular.ttf"));
const monoR = readFileSync(join(FONTS, "SpaceMono-Regular.ttf"));
const monoB = readFileSync(join(FONTS, "SpaceMono-Bold.ttf"));

function dots(): string {
  return (
    `<div style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;display:flex">` +
    `<svg width="${W}" height="${H}"><defs><pattern id="dots" width="44" height="44" patternUnits="userSpaceOnUse">` +
    `<circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.055)"/></pattern></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#dots)"/></svg></div>`
  );
}

function eyebrow(): string {
  return `<div style="font-family:Space Mono;font-weight:700;font-size:30px;letter-spacing:4px;color:${ACCENT}">${domain}</div>`;
}

function headline(): string {
  return (
    `<div style="font-weight:700;font-size:102px;line-height:1.04;color:${BONE};margin-top:26px">${site.firstName}, aka</div>` +
    `<div style="margin-top:6px;display:flex"><span style="font-weight:700;font-size:102px;line-height:1.04;color:${BONE};background-color:rgba(232,163,61,0.33);border-radius:10px;padding:0 14px">${nickname}.</span></div>`
  );
}

function subline(): string {
  return `<div style="font-weight:400;font-size:37px;color:${FOG};margin-top:30px">${site.role}, ${city}</div>`;
}

function statusline(): string {
  return `<div style="font-family:Space Mono;font-size:24px;color:${DIM};margin-top:96px">${site.availability}</div>`;
}

function photo(): string {
  return (
    `<div style="width:380px;height:380px;border-radius:190px;overflow:hidden;border:6px solid ${ACCENT};flex-shrink:0;display:flex">` +
    `<img src="${avatarURI}" style="width:380px;height:380px" /></div>`
  );
}

const markup: string =
  `<div style="position:relative;display:flex;flex-direction:row;align-items:center;width:${W}px;height:${H}px;background-color:${VOID};padding:0 96px;font-family:Bricolage">` +
  dots() +
  `<div style="display:flex;flex-direction:column;flex:1">` +
  eyebrow() +
  headline() +
  subline() +
  statusline() +
  `</div>` +
  photo() +
  `</div>`;

const svg: string = await satori(html(markup), {
  width: W,
  height: H,
  fonts: [
    { name: "Bricolage", data: bricolageBold, weight: 700, style: "normal" },
    { name: "Bricolage", data: bricolageRegular, weight: 400, style: "normal" },
    { name: "Space Mono", data: monoR, weight: 400, style: "normal" },
    { name: "Space Mono", data: monoB, weight: 700, style: "normal" },
  ],
});

const png: Uint8Array = new Resvg(svg, { fitTo: { mode: "width", value: W } })
  .render()
  .asPng();
const out = join(PUBLIC, "og.png");
writeFileSync(out, png);
console.log(
  `Wrote public/og.png from ${avatarPath.split("/").pop()} (${Math.round(png.length / 1024)} KB). Rebuild to ship it.`,
);
