import type { APIRoute } from "astro";
import { site } from "../lib/site";

export const GET: APIRoute = () => {
  const body = {
    name: `${site.handle} · ${site.name}`,
    short_name: site.handle,
    description: site.manifestDescription,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#141210",
    theme_color: "#141210",
    icons: [
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
  return new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8" },
  });
};
