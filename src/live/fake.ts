// Made-up numbers for the tests. They never reach the real site: only FAKE_NUMBERS turns them on.
import type { Day, Year } from './github.ts';

const days: Day[] = Array.from({ length: 366 }, (_, i) => {
  const level = ([0, 1, 0, 2, 3, 0, 4] as const)[i % 7];
  return { date: new Date(Date.UTC(2025, 11, 21 + i)).toISOString().slice(0, 10), count: level * 3, level };
});
const year: Year = { total: 1234, days };

export const FAKE = { github: year, french: 700 };
