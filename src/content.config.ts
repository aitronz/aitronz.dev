import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const httpsUrl = z
  .url()
  .refine((value) => new URL(value).protocol === "https:");

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    tag: z.string(),
    description: z.string(),
    stack: z.array(z.string()),
    live: httpsUrl.optional(),
    repo: httpsUrl.optional(),
    year: z.string().optional(),
    stats: z
      .array(z.object({ value: z.string(), label: z.string() }))
      .optional(),
    cover: z.enum(["waveform", "contour", "terminal"]).optional(),
    banner: z
      .object({
        src: z.string(),
        alt: z.string(),
        width: z.number().int().positive().default(1280),
        height: z.number().int().positive().default(640),
      })
      .optional(),
    featured: z.boolean().default(false),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    date: z.string(),
    minutes: z.number(),
    excerpt: z.string(),
  }),
});

export const collections = { projects, writing };
