import { live, status } from './core';
import { loadContributions, type Contributions } from './contributions';
/** The past year on GitHub, or null when it didn't load on this build. Never an old number. */
export async function contributions(): Promise<Contributions | null> {
  const d = await live('contributions', loadContributions);
  return status.contributions === 'live' || status.contributions === 'fixture' ? d : null;
}
