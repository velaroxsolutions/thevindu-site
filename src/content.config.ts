// Tells Astro where the posts are and what the top of each one has to look like.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { post } from './check/shapes.ts';

const folder = (name: string) =>
  defineCollection({ loader: glob({ pattern: '*.md', base: `./src/posts/${name}` }), schema: post });

export const collections = { lessons: folder('lessons'), research: folder('research') };
