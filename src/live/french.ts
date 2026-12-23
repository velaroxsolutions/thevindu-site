// How many days in a row of French, from Duolingo. It's the same address their own profile pages read,
// but nobody promises it stays, so the number hides when it stops answering.
import { get, once } from './once.ts';

export const frenchDays = (user: string) =>
  once<number>('french', async () => {
    const answer = await get(`https://www.duolingo.com/2017-06-30/users?username=${encodeURIComponent(user)}`);
    const profile = (await answer.json())?.users?.[0];
    return Math.max(profile?.streakData?.currentStreak?.length ?? 0, profile?.streak ?? 0) || null;
  });

/** The month a streak began, like 2024-12. */
export const startOf = (days: number, today = new Date()) =>
  new Date(today.getTime() - days * 864e5).toISOString().slice(0, 7);
