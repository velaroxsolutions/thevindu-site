// What each text file has to look like. A file with a missing or misspelled name doesn't pass.
import { z } from 'astro/zod';

const text = z.string().min(1);
const colour = z.string().regex(/^#[0-9a-f]{6}$/i, 'a colour is # and six letters or numbers');
const id = z.string().regex(/^[a-z0-9-]+$/, 'an id only has small letters, numbers and dashes');
const page = z.string().regex(/^(\/|https:\/\/)/, 'a page starts with / or https://');
const tags = z.array(text).default([]);

/** A year or a month. 2018 and 2026-09 are fine, 2026-13 is not. */
export const date = z
  .union([z.string(), z.number()])
  .transform(String)
  .refine((d) => /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(d), 'a date is a year or a month, like 2026 or 2026-09');

const button = z.strictObject({ words: text, page });
const named = z.strictObject({ name: text, line: text });

export const site = z.strictObject({
  name: text,
  fullName: text,
  address: z.url(),
  location: text,
  description: text,
  email: z.email(),
  accounts: z.strictObject({ github: text, duolingo: text }),
  links: z.array(z.strictObject({ name: text, page })).min(1),
});

export const home = z.strictObject({
  headline: text,
  who: text,
  planet: text,
  hint: text,
  timeline: z.strictObject({ play: text, now: text, done: text }),
  search: z.strictObject({ button: text, topics: z.array(text), none: text }),
  end: z.strictObject({ question: text, button: text, creed: text }),
});

const landmark = z.strictObject({
  title: text,
  drawing: text,
  line: text,
  page: page.optional(),
  since: date.optional(),
  tags,
  quiet: z.boolean().default(false),
  live: z.enum(['french']).optional(),
});

export const islands = z
  .array(
    z.strictObject({
      id,
      name: text,
      colour,
      sign: text,
      crane: z.boolean().default(false),
      from: z.enum(['items', 'lessons', 'projects', 'research']).default('items'),
      line: text.optional(),
      more: button.optional(),
      past: z.boolean().default(false),
      until: date.optional(),
      items: z.array(landmark).default([]),
    }),
  )
  .min(1);

export const threads = z.strictObject({ says: text, pairs: z.array(z.tuple([text, text])) });

export const drawings = z.strictObject({ trees: z.array(text), flags: z.array(text) });

export const projects = z.array(
  z.strictObject({
    id,
    title: text,
    earlier: z.boolean().default(false),
    drawing: text,
    tags,
    when: text,
    since: date.optional(),
    built: text,
    line: text,
    worked: text,
    didnt: text,
    tools: z.array(text).default([]),
    links: z.array(button).default([]),
    story: z.array(z.strictObject({ heading: text, words: text })).default([]),
  }),
);

export const earlier = z.array(z.strictObject({ title: text, line: text.optional() }));

export const photos = z.array(z.strictObject({ file: z.string().regex(/\.jpg$/, 'a photo is a .jpg file'), alt: text }));

const heading = z.strictObject({ title: text, line: text });

/** The words around a live number. */
const number = z.strictObject({ line: text, short: text, page });

export const pages = z.strictObject({
  lessons: heading,
  research: heading.extend({ notes: button.extend({ line: text }) }),
  projects: heading.extend({ worked: text, broke: text, didnt: text, earlier: text }),
  about: heading.extend({
    intro: text,
    numbers: z.strictObject({
      title: text,
      github: number,
      french: number,
      chess: z.strictObject({ number: text, line: text, short: text, page }),
      photos: z.strictObject({ number: text, short: text }),
    }),
    photos: heading.extend({ links: z.array(button) }),
  }),
  speak: z.strictObject({ line: text, button: text }),
  missing: heading,
});

const job = z.strictObject({ title: text, when: text, line: text });

export const resume = z.strictObject({
  summary: text,
  openTo: text,
  short: z.strictObject({ study: text, building: text, work: text, tools: text }),
  experience: z.array(z.strictObject({ title: text, when: text, place: text, points: z.array(text) })),
  projects: z.array(job),
  skills: z.array(named),
  education: z.array(job),
  awards: z.array(named),
  certificates: z.array(named),
  languages: z.array(named),
});

/** A real day, like 2026-12-21. Astro would quietly turn December 41 into January 10. */
const day = z
  .union([z.date(), z.string()])
  .refine((d) => {
    const real = new Date(d);
    return !Number.isNaN(+real) && (d instanceof Date || real.toISOString().slice(0, 10) === d);
  }, 'a date is a real day, like 2026-12-21')
  .transform((d) => new Date(d));

/** The top of a lesson or research file. */
export const post = z.strictObject({
  title: text,
  short: text.optional(), // the name under its landmark. Without it, the title is used.
  date: day,
  drawing: text.optional(), // a flag for research. Lessons are trees and don't need one.
  tags,
  draft: z.boolean().default(false), // true hides it
});
