import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/** One file per post. Add and edit them at /write, or by hand. `draft: true` hides one. */
const post = z.object({
  title: z.string(),
  short: z.string().optional(), // label on the planet; the title is used if it's missing
  date: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});
const lessons = defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/lessons' }), schema: post });
const research = defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/research' }), schema: post });

const log = defineCollection({
  loader: file('./src/data/log.yaml'),
  schema: z.object({ date: z.coerce.date(), kind: z.string(), link: z.string().optional(), text: z.string(), project: z.string().optional() }),
});

export const collections = { lessons, research, log };
