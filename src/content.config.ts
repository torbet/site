import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

const writing = defineCollection({
  loader: glob({ base: "content/writing", pattern: "*/index.md" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
  }),
});

const work = defineCollection({
  loader: glob({ base: "content/work", pattern: "*.yml" }),
  schema: z.object({
    company: z.string(),
    role: z.string(),
    start: z.coerce.date(),
    end: z.coerce.date().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ base: "content/projects", pattern: "*.yml" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    repo: z.url(),
    rank: z.int(),
  }),
});

const now = defineCollection({
  loader: glob({ base: "content/now", pattern: "*/index.md" }),
  schema: z.object({
    date: z.coerce.date(),
  }),
});

export const collections = { writing, work, projects, now };
