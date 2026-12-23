// Every text file, read and checked. This is the only way the rest of the site gets its words.
import type { z } from 'astro/zod';
import { read } from './read.ts';
import * as shapes from './shapes.ts';

export type Site = z.infer<typeof shapes.site>;
export type Home = z.infer<typeof shapes.home>;
export type IslandWords = z.infer<typeof shapes.islands>[number];
export type Threads = z.infer<typeof shapes.threads>;
export type Drawings = z.infer<typeof shapes.drawings>;
export type Project = z.infer<typeof shapes.projects>[number];
export type PageWords = z.infer<typeof shapes.pages>;
export type Resume = z.infer<typeof shapes.resume>;

// Read again on every call, so a saved change shows up right away while working on the site.
export const site = () => read('site.yaml', shapes.site);
export const home = () => read('home.yaml', shapes.home);
export const islands = () => read('islands.yaml', shapes.islands);
export const threads = () => read('threads.yaml', shapes.threads);
export const drawings = () => read('drawings.yaml', shapes.drawings);
export const projects = () => read('projects.yaml', shapes.projects);
export const earlier = () => read('earlier.yaml', shapes.earlier);
export const pages = () => read('pages.yaml', shapes.pages);
export const photos = () => read('photos.yaml', shapes.photos);
export const resume = () => read('resume.yaml', shapes.resume);
