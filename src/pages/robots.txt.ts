import type { APIRoute } from "astro";

// Served at /robots.txt. The sitemap URL derives from the configured
// `site`, so a domain move needs no manual sync.
export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL("sitemap-index.xml", site).href;
  const body = `User-agent: *\nAllow: /\n# Disallow: /~secrets/.shadow\n\nSitemap: ${sitemapURL}\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
