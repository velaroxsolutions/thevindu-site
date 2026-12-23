// What exists on each date. Dates are written like 2018 or 2026-09, so sorting them as words also sorts them in time.
import type { Island, Landmark } from '../world/types.ts';

/** A date, or null for Now. */
export type Moment = string | null;

/** Every date something went up, oldest first. Things that go up this month belong to Now. */
export const datesOf = (islands: Island[], thisMonth: string) =>
  [...new Set(islands.flatMap((i) => i.landmarks.map((l) => l.since)))]
    .filter((since): since is string => since !== undefined && since < thisMonth)
    .sort();

/** At Now, everything stands except what's gone. In the past, only what has a date can stand. */
export function existsAt({ since, until }: Landmark, moment: Moment) {
  if (moment === null) return !until;
  return since !== undefined && since <= moment && (!until || moment < until);
}

/** How much of an island is above the water: nothing when it's empty, and all of it when everything stands. */
export function grownAt({ landmarks }: Island, moment: Moment) {
  const standing = landmarks.filter((l) => existsAt(l, moment)).length;
  return standing ? 0.45 + 0.55 * (standing / landmarks.length) : 0;
}

/** What went up on a date, for the caption and to turn the planet toward it. */
export const newAt = (islands: Island[], moment: string) =>
  islands.flatMap((island) => island.landmarks.filter((l) => l.since === moment).map((landmark) => ({ island, landmark })));

/** "Sep 2026: Curriculum developer" */
export function caption(islands: Island[], moment: string) {
  const [year, month] = moment.split('-');
  const date = month
    ? new Date(Date.UTC(+year, +month - 1)).toLocaleDateString('en-CA', { timeZone: 'UTC', month: 'short', year: 'numeric' })
    : year;
  const names = newAt(islands, moment).filter(({ landmark }) => !landmark.quiet).map(({ landmark }) => landmark.title);
  return names.length ? `${date}: ${names.join(', ')}` : date;
}
