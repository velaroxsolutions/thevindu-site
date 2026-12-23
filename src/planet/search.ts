// Finds landmarks by name, by line or by topic.
import type { Island, Landmark } from '../world/types.ts';

/** "#Apps", "apps" and "app" all mean the same. */
const plain = (words: string) => words.trim().toLowerCase().replace(/^#/, '').replace(/s$/, '');

export function search(words: string, islands: Island[]): Landmark[] {
  const wanted = plain(words);
  if (!wanted) return [];

  const score = (landmark: Landmark, island: Island) => {
    if (landmark.tags.some((tag) => plain(tag) === wanted)) return 3;
    if (landmark.title.toLowerCase().includes(wanted)) return 2;
    if (wanted.length > 2 && `${landmark.line} ${island.name}`.toLowerCase().includes(wanted)) return 1;
    return 0;
  };
  const found = islands
    .filter((island) => !island.past)
    .flatMap((island) => island.landmarks.map((landmark) => ({ landmark, score: score(landmark, island) })))
    .filter((f) => f.score > 0)
    .sort((a, b) => b.score - a.score);

  // When it's a topic, a line that happens to have the same word in it is only noise.
  const isTopic = found[0]?.score === 3;
  return found.filter((f) => !isTopic || f.score > 1).map((f) => f.landmark);
}
