// Small helpers for showing words.
import { islands } from '../check/words.ts';

export const month = (date: Date) =>
  date.toLocaleDateString('en-CA', { timeZone: 'UTC', month: 'long', year: 'numeric' });

/** The start of a post as plain text, for lists and search engines. */
export function opening(body = '', longest = 130) {
  const first = body
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_#>`]/g, '')
    .trim()
    .split(/\n\s*\n/)[0]
    .replace(/\s+/g, ' ');
  return first.length <= longest ? first : `${first.slice(0, first.lastIndexOf(' ', longest))}…`;
}

/** A topic as part of an address: "social media" becomes "social-media". */
export const slug = (topic: string) => topic.replace(/\s+/g, '-');

export const colourOf = (island: string) => islands().find((i) => i.id === island)!.colour;
