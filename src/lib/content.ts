import { getCollection, type CollectionEntry } from 'astro:content';
import { notionLog } from './live/notionLog';

export type Entry = CollectionEntry<'lessons'> | CollectionEntry<'research'>;
const live = <T extends Entry>(l: T[]) => l.filter((e) => !e.data.draft).sort((a, b) => +b.data.date - +a.data.date || a.id.localeCompare(b.id));
export const lessons = async () => live(await getCollection('lessons'));
export const research = async () => live(await getCollection('research'));
/** The first sentence or two, as plain text. */
export const blurb = (body = '', n = 130) => {
  const t = body.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_#>`]/g, '').split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)) + '…';
};
export const tagsOf = (l: Entry[]) => [...new Set(l.flatMap((e) => e.data.tags))].sort((a, b) => a.localeCompare(b));
export const month = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'UTC', month: 'long', year: 'numeric' });
export const day = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });

/** The last few updates: the Notion log (one row from my phone) plus log.yaml. */
export async function lately(n = 3) {
  const [local, notion] = await Promise.all([getCollection('log'), notionLog()]);
  return [
    ...local.map((e) => ({ date: e.data.date, text: e.data.text, link: e.data.link })),
    ...(notion ?? []).map((e) => ({ date: new Date(e.date), text: e.text, link: e.link })),
  ].sort((a, b) => +b.date - +a.date).slice(0, n);
}
