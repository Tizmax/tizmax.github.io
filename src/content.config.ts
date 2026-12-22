import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number(),
    where: z.string().optional(),
    when: z.string().optional(),
    stack: z.string(),
    color: z.enum(['blue', 'yellow', 'coral', 'mint', 'pink']),
    illustration: z.enum(['agent', 'robot', 'can', 'track', 'gan']),
    // false: listed on the projects page only, without its own page
    page: z.boolean().default(true),
  }),
});

export const collections = { projects };
