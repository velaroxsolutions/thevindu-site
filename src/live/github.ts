// The past year on GitHub, the same one GitHub draws on a profile.
import { get, once } from './once.ts';

/** `level` is how green GitHub makes the square, from 0 to 4. `count` is missing when GitHub doesn't say. */
export type Day = { date: string; count: number | null; level: 0 | 1 | 2 | 3 | 4 };
export type Year = { total: number; days: Day[] };

/** With a GITHUB_TOKEN it asks GitHub's own door for programs. Without one, it reads the profile page. */
export const githubYear = (user: string) =>
  once<Year>('github', async () => {
    const token = process.env.GITHUB_TOKEN?.trim();
    return (token && (await fromApi(user, token).catch(() => null))) || fromProfile(user);
  });

async function fromApi(user: string, token: string): Promise<Year | null> {
  const query = `query($user: String!) { user(login: $user) { contributionsCollection { contributionCalendar {
    totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }`;
  const answer = await get('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { user } }),
  });
  const calendar = (await answer.json())?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) return null;

  type ApiDay = { date: string; contributionCount: number; contributionLevel: string };
  const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
  return {
    total: calendar.totalContributions,
    days: calendar.weeks.flatMap((week: { contributionDays: ApiDay[] }) =>
      week.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: Math.max(0, levels.indexOf(d.contributionLevel)) })),
    ),
  };
}

const fromProfile = async (user: string) =>
  readProfile(await (await get(`https://github.com/users/${user}/contributions`)).text());

/** Reads the squares out of the profile page. When the page looks different than expected, the answer is null. */
export function readProfile(html: string): Year | null {
  const part = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

  // The numbers are in little labels that point at their square.
  const counts = new Map<string, number>();
  for (const [, tag, words] of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/g)) {
    const square = part(tag, 'for');
    const count = words.trim().match(/^(No|[\d,]+) contributions?/i)?.[1];
    if (square && count) counts.set(square, count.toLowerCase() === 'no' ? 0 : Number(count.replaceAll(',', '')));
  }

  const days: Day[] = [];
  for (const [, tag] of html.matchAll(/<td\b([^>]*ContributionCalendar-day[^>]*)>/g)) {
    const date = part(tag, 'data-date'), level = Number(part(tag, 'data-level'));
    if (!date || !(level >= 0 && level <= 4)) continue;
    days.push({ date, count: counts.get(part(tag, 'id') ?? '') ?? null, level: level as Day['level'] });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  const total = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i)?.[1];
  return days.length > 300 && total ? { total: Number(total.replaceAll(',', '')), days } : null;
}
