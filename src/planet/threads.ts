// The arcs between landmarks that belong together. They show for one landmark at a time:
// the one someone points at, or the one with the most threads when nobody does.
import type { Island, World } from '../world/types.ts';
import { colourOf, dotScale, type Dot, type Scene } from './scene.ts';
import { apart, mix, type Vec } from './sphere.ts';
import type { Standing } from './standing.ts';

/** How far apart the dots of a thread are. */
const GAP = 0.022;

export function createThreads({ islands, threads }: World, standing: Standing) {
  const { landmarks } = standing;
  const find = (title: string) => landmarks.findIndex((l) => l.title === title && !islands[l.island].past);
  const all = threads.pairs
    .map(([a, b]) => ({ from: find(a), to: find(b), out: 0 }))
    .filter(({ from, to }) => from >= 0 && to >= 0); // one of them may be too old to be on the planet

  /** Everything a landmark is connected to. */
  const friends = (n: number) => all.filter((t) => t.from === n || t.to === n).map((t) => (t.from === n ? t.to : t.from));
  const notes = islands.map((island, i) => createNote(island, landmarks.some((l, n) => l.island === i && friends(n).length)));

  /** The landmark whose threads show, or -1. */
  let shown = -1, was = -1;
  const show = (n: number) => {
    shown = n;
    if (n < 0) return;
    const { island, title } = landmarks[n];
    notes[island]?.write(title, threads.says, friends(n).map((f) => ({
      title: landmarks[f].title,
      island: islands[landmarks[f].island],
      fly: () => standing.flyTo(f),
    })));
  };
  const mostConnected = (island: number) =>
    landmarks.reduce((best, l, n) => (l.island === island && friends(n).length > (best < 0 ? 0 : friends(best).length) ? n : best), -1);

  return {
    dots: all.flatMap((thread, i) => {
      const from = landmarks[thread.from], to = landmarks[thread.to];
      return arc(from.place, to.place).map(({ place, along }): Dot => {
        const colour = colourOf(islands[(along < 0.5 ? from : to).island].colour);
        return (spot, scene) => {
          if (thread.out < 0.02) return;
          const [x, y, z] = scene.turn(place);
          if (z < 0 && x * x + y * y < 1) return; // behind the planet

          // A bright spot travels along it.
          const away = Math.abs(((scene.time * 0.22 + i * 0.37) % 1.3) - along);
          const glow = scene.moving ? Math.max(0, 1 - away / 0.05) : 0;
          const { view } = scene;
          spot.x = view.x + x * view.radius;
          spot.y = view.y + y * view.radius;
          spot.size = (2.9 + glow * 3.6) * dotScale(scene);
          spot.alpha = thread.out * (0.7 + glow * 0.3);
          spot.strength = 1;
          [spot.tint[0], spot.tint[1], spot.tint[2]] = colour;
        };
      });
    }),
    update(scene: Scene, at: number) {
      if (at !== was) show(at < 0 ? -1 : mostConnected(at));
      was = at;
      if (standing.lit >= 0 && standing.lit !== shown && landmarks[standing.lit].island === at) show(standing.lit);
      for (const thread of all) {
        const on = at >= 0 && (thread.from === shown || thread.to === shown);
        thread.out = mix(thread.out, on ? 1 : 0, scene.ease(8));
      }
    },
  };
}

/** Places along the shortest way over the ground from a to b, lifted up in the middle. */
export function arc(a: Vec, b: Vec): { place: Vec; along: number }[] {
  const angle = apart(a, b), steps = Math.max(12, Math.round(angle / GAP));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const along = i / steps;
    const lift = 1 + Math.sin(Math.PI * along) * (0.05 + angle * 0.13);
    const ofA = (Math.sin((1 - along) * angle) / Math.sin(angle)) * lift;
    const ofB = (Math.sin(along * angle) / Math.sin(angle)) * lift;
    return { along, place: [a[0] * ofA + b[0] * ofB, a[1] * ofA + b[1] * ofB, a[2] * ofA + b[2] * ofB] };
  });
}

type Friend = { title: string; island: Island; fly: () => void };

/** The line at the bottom of a side screen: "Aperis connects to Posting more". */
function createNote(island: Island, needed: boolean) {
  const side = document.querySelector(`#${island.id} .side`);
  if (!side || !needed) return null;
  const note = document.createElement('p');
  note.className = 'thread-note';
  side.append(note);

  return {
    write(title: string, says: string, friends: Friend[]) {
      note.style.visibility = friends.length ? '' : 'hidden'; // it keeps its room, so nothing jumps
      if (!friends.length) return;
      const name = Object.assign(document.createElement('b'), { textContent: title });
      note.replaceChildren(name, ` ${says} `, ...friends.flatMap((friend) => {
        const link = Object.assign(document.createElement('a'), { textContent: friend.title, href: `#${friend.island.id}` });
        link.style.setProperty('--colour', friend.island.colour);
        link.addEventListener('click', (event) => {
          event.preventDefault();
          friend.fly();
        });
        return [link, ' '];
      }));
    },
  };
}
