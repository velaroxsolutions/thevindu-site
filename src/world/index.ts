// The World, built from the real words and posts.
import * as words from '../check/words.ts';
import { posts } from '../check/posts.ts';
import { frenchDays, startOf } from '../live/french.ts';
import { buildWorld } from './build.ts';

export async function world() {
  const days = await frenchDays(words.site().accounts.duolingo);
  return buildWorld({
    islands: words.islands(),
    threads: words.threads(),
    drawings: words.drawings(),
    projects: words.projects(),
    lessons: await posts('lessons'),
    research: await posts('research'),
    french: days ? startOf(days) : undefined,
  });
}
