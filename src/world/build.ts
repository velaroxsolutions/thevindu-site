// Turns the words and the posts into the World: islands, landmarks and threads, each in its place.
import type { Drawings, IslandWords, Project, Threads } from '../check/words.ts';
import { placeIslands } from './places.ts';
import type { Landmark, World } from './types.ts';

/** The parts of a post the World needs. */
export type PostFacts = {
  id: string;
  data: { title: string; short?: string; date: Date; drawing?: string; tags: string[] };
};

export type Facts = {
  islands: IslandWords[];
  threads: Threads;
  drawings: Drawings;
  projects: Project[];
  lessons: PostFacts[];
  research: PostFacts[];
  /** The month the French streak began. Without it, French only shows at Now. */
  french?: string;
};

/** Trees take turns, so a row of lessons looks like a forest. */
const FOREST = ['oak', 'pine', 'palm', 'pine', 'palm', 'oak'];

export function buildWorld(facts: Facts): World {
  const sources: Record<Exclude<IslandWords['from'], 'items'>, () => Landmark[]> = {
    lessons: () => facts.lessons.map((p, i) => fromPost(p, 'lessons', FOREST[i % FOREST.length])),
    research: () => facts.research.map((p) => fromPost(p, 'research', 'observatory')),
    projects: () => facts.projects.map(fromProject),
  };

  const words = [...facts.islands].sort((a, b) => Number(a.past) - Number(b.past));
  const past = words.filter((i) => i.past).length;
  const places = placeIslands(words.length - past, past);

  const islands = words.map(({ id, name, colour, sign, crane, past, until, from, items }, i) => ({
    id,
    name,
    colour,
    sign,
    crane,
    past,
    ...places[i],
    landmarks: from === 'items' ? items.map(({ live, ...item }) => ({ page: past ? '/cv' : `/#${id}`, until, ...(live && { since: facts[live] }), ...item })) : sources[from](),
  }));

  const world = { islands, threads: facts.threads };
  checkWorld(world, facts.drawings);
  return world;
}

const fromPost = (post: PostFacts, folder: string, drawing: string): Landmark => ({
  title: post.data.short ?? post.data.title,
  drawing: post.data.drawing ?? drawing,
  line: post.data.title,
  page: `/${folder}/${post.id}`,
  tags: [...post.data.tags, folder],
  since: post.data.date.toISOString().slice(0, 7),
  quiet: false,
});

const fromProject = (project: Project): Landmark => ({
  title: project.title,
  drawing: project.drawing,
  line: project.line,
  page: `/projects/${project.id}`,
  tags: [...project.tags, 'projects'],
  since: project.since,
  quiet: false,
});

/** Mistakes that only show once everything is put together. */
function checkWorld({ islands, threads }: World, drawings: Drawings) {
  const stop = (file: string, message: string): never => {
    throw new Error(`src/words/${file}: ${message}`);
  };

  const ids = islands.map((i) => i.id);
  const twice = ids.find((id, i) => ids.indexOf(id) !== i);
  if (twice) stop('islands.yaml', `two islands have the id "${twice}"`);

  const known = [...drawings.trees, ...drawings.flags];
  for (const island of islands) {
    if (!known.includes(island.sign)) stop('islands.yaml', `there is no drawing called "${island.sign}"`);
    for (const { title, drawing } of island.landmarks) {
      if (!known.includes(drawing)) stop('drawings.yaml', `"${title}" uses a drawing called "${drawing}", which isn't listed`);
    }
  }

  const titles = islands.filter((i) => !i.past).flatMap((i) => i.landmarks.map((l) => l.title));
  const same = titles.find((t, i) => titles.indexOf(t) !== i);
  if (same) stop('islands.yaml', `two landmarks are called "${same}". Threads need one name each`);
  for (const name of threads.pairs.flat()) {
    if (!titles.includes(name)) stop('threads.yaml', `a thread goes to "${name}", but no landmark has that name`);
  }
}
