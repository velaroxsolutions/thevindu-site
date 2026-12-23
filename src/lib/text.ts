// Loads the plain text files in src/text, so words can change without touching code.
import { parse } from 'yaml';
import home from '../text/homepage.yaml?raw';
import pages from '../text/pages.yaml?raw';
import projects from '../text/projects.yaml?raw';
type Words = Record<string, string>;
export const T = parse(home) as { hero: Words; now: { title: string; latest: string; blocks: { title: string; line: string; link?: string; icon?: string; since?: string }[] }; lessons: Words; projects: Words; research: Words; about: Words; end: Words; threads: { says: string; pairs: [string, string][] } };
export const PAGES = parse(pages) as { description: string; open: string; lessons: Words; projects: Words; research: Words; speak: Words; about: Words };
export const PROJECT_TEXT = parse(projects);
