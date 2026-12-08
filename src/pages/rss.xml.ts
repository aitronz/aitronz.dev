import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { site } from "../lib/site";

export const GET: APIRoute = async (context) => {
  const posts = (await getCollection("writing")).sort((a, b) =>
    a.data.date < b.data.date ? 1 : -1,
  );
  const slugOf = (id: string) => id.replace(/\.md$/, "");
  return rss({
    title: `${site.handle} · Notes`,
    description: "Whatever's on my mind: programs, classes, side projects.",
    site: context.site ?? site.url,
    items: posts.map((post) => {
      const parsed = new Date(post.data.date);
      return {
        title: post.data.title,
        description: post.data.excerpt,
        pubDate: Number.isNaN(parsed.getTime()) ? new Date() : parsed,
        link: `/notes/${slugOf(post.id)}/`,
      };
    }),
  });
};
