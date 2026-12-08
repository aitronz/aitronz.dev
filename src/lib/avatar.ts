import fs from "node:fs";

/** Finds public/avatar.* (any case/format) or returns null for the monogram fallback. */
export function getAvatarSrc(): string | null {
  try {
    const match = fs
      .readdirSync("public")
      .find((f) => /^avatar\.(jpe?g|png|webp|avif|gif)$/i.test(f));
    return match ? `/${match}` : null;
  } catch {
    return null;
  }
}
