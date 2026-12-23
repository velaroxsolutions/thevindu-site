// Planet Thev. Each land is a section of the homepage, and everything standing on it is something real:
// a lesson is a tree, and everything else flies a flag with its own drawing. Add one and it appears.
// icon is the one thing that stands for the whole island on the front page.
// The drawings are in src/scripts/landmarks.ts.
import type { Entry } from '../lib/content';
import { PROJECTS, NEXT } from './projects';

export type Item = { title: string; page: string; icon: string; line: string; tags: string[]; since?: string; until?: string; quiet?: boolean };
export type Region = { id: string; name: string; at: string; color: string; lon: number; lat: number; r: number; seed: number; hollow?: boolean; crane?: boolean; past?: boolean; icon?: string; items: Item[] };
type Block = { title: string; line: string; link?: string; icon?: string; since?: string };

const ICON: Record<string, string> = { aperis: 'circles', cadence: 'calendar', motif: 'timeline', 'tic-tac-toe': 'tictactoe', athenyx: 'cards', reflct: 'journal', 'viral-video': 'video', 'flow-state': 'wave' };
const TAGS: Record<string, string[]> = { aperis: ['app', 'startup'], cadence: ['app', 'social media'], motif: ['app', 'video', 'free'], 'tic-tac-toe': ['AI', 'game'], athenyx: ['app', 'AI', 'school'], reflct: ['app', 'AI', 'journal'] };
const post = (dir: string, icons: string[]) => (e: Entry, i: number): Item => ({ title: e.data.short ?? e.data.title, page: `/${dir}/${e.id}`, icon: ICON[e.id] ?? icons[i % icons.length], line: e.data.title, since: e.data.date.toISOString().slice(0, 7), tags: [...e.data.tags, dir === 'lessons' ? 'lesson' : 'research'] });

export const world = (blocks: Block[], lessons: Entry[], research: Entry[], french?: string): Region[] => [
  { id: 'now', name: 'Now', icon: 'hammer', at: '#now', color: '#6A4DFF', lon: 1.5, lat: 0.05, r: 0.5, seed: 1.3, crane: true, items: blocks.map((b) => ({ title: b.title, page: b.link ?? '#now', icon: b.icon ?? 'tower', line: b.line, since: b.since, tags: ['now'] })) },
  { id: 'lessons', name: 'Lessons', icon: 'oak', at: '#lessons', color: '#FF7A3D', lon: 2.75, lat: 0.32, r: 0.5, seed: 4.1, items: lessons.map(post('lessons', ['oak', 'pine', 'palm', 'pine', 'palm', 'oak'])) },
  { id: 'projects', name: 'Projects', icon: 'browser', at: '#projects', color: '#2F7BFF', lon: 3.95, lat: -0.12, r: 0.52, seed: 2.7, items: PROJECTS.map((p) => ({ title: p.title, page: `/projects/${p.id}`, icon: ICON[p.id] ?? 'tower', line: p.line, since: p.since, tags: TAGS[p.id] ?? ['app'] })) },
  { id: 'research', name: 'Research', icon: 'observatory', at: '#research', color: '#0FA588', lon: 5.15, lat: 0.28, r: 0.44, seed: 5.9, items: research.map(post('research', ['observatory'])) },
  { id: 'about', name: 'About', icon: 'person', at: '#about', color: '#F0468A', lon: 0.2, lat: -0.22, r: 0.48, seed: 3.3, items: [
    { title: 'Photos', page: '/about#photos', icon: 'mountains', line: 'My nature photos, free to use.', tags: ['free', 'photography'] },
    { title: 'Chess', page: '/about#numbers', icon: 'rook', since: '2023-09', quiet: true, line: 'FIDE rated, 1456.', tags: ['chess', 'game'] },
    { title: 'French', page: '/about#numbers', icon: 'eiffel', since: french, line: 'Learning it on Duolingo.', tags: ['french', 'language'] },
    { title: 'Gym and basketball', page: '/about', icon: 'sport', line: 'Lifting and basketball.', tags: ['sport', 'gym'] },
    { title: 'UAlberta', page: '/about', icon: 'campus', since: '2023-09', line: 'Where I study computer engineering.', tags: ['school', 'engineering'] },
  ] },
  { id: 'next', name: 'Next', at: '/projects#next', color: '#8C8EA3', lon: 5.0, lat: -0.72, r: 0.26, seed: 7.2, hollow: true, items: NEXT.map((n) => ({ title: n.title, page: '/projects#next', icon: 'cube', line: `${n.line} Not built yet.`, tags: ['idea', 'app'] })) },
  // Growing up. This island only exists in the past: it is there on the time slider until university, and never on Now.
  // since is a year or a month. quiet leaves something out of the slider's caption.
  { id: 'early', name: 'Growing up', at: '/cv', color: '#C27A00', lon: 1.0, lat: 0.98, r: 0.44, seed: 2.2, past: true, items: [
    { title: 'Lyceum', icon: 'campus', since: '2018', quiet: true, line: 'Lyceum International School, Sri Lanka.' },
    { title: 'Chess champions', icon: 'rook', since: '2018', line: 'Inter-school team chess, Division B.' },
    { title: 'Swimming', icon: 'swim', since: '2018', quiet: true, line: 'I used to swim.' },
    { title: 'Chess runner-up', icon: 'medal', since: '2019', line: 'Inter-school team chess, Division A.' },
    { title: 'Sports captain', icon: 'trophy', since: '2022', line: 'Lyceum International School.' },
    { title: 'A/L awards', icon: 'cap', since: '2023', line: 'Academic Excellence Awards, Cambridge A/L.' },
  ].map((i) => ({ ...i, page: '/cv', until: '2023-10', tags: [] })) },
];
