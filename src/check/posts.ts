// The lessons and the research, newest first, without drafts.
import { readFileSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import { checkPost } from './read.ts';

export type Kind = 'lessons' | 'research';
export type Post = CollectionEntry<Kind>;

export async function posts(kind: Kind): Promise<Post[]> {
  const all: Post[] = await getCollection(kind);
  all.forEach((p) => checkPost(p.filePath!, readFileSync(p.filePath!, 'utf8')));
  return all
    .filter((p) => !p.data.draft)
    .sort((a, b) => +b.data.date - +a.data.date || a.id.localeCompare(b.id));
}
