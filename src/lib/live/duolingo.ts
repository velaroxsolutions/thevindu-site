import { live, status } from './core';
import { PROFILES } from '../../data/profiles';
// Duolingo has no official public API; this is the endpoint their web profile reads. It can stop answering,
// so the streak only shows when it loaded on this build and isn't zero. Never an old number.
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
export async function streak(): Promise<number | null> {
  const d = await live('duolingo', async (get) => {
    const r = await get(`https://www.duolingo.com/2017-06-30/users?username=${encodeURIComponent(PROFILES.duolingo.user)}`, { headers: { 'User-Agent': UA } });
    const u = r?.users?.[0];
    return u ? { days: Math.max(u.streakData?.currentStreak?.length ?? 0, u.streak ?? 0) } : null;
  });
  return (status.duolingo === 'live' || status.duolingo === 'fixture') && d?.days ? d.days : null;
}
