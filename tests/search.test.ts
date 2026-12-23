import { test } from 'node:test';
import assert from 'node:assert/strict';
import { search } from '../src/planet/search.ts';
import type { Island } from '../src/world/types.ts';

const landmark = (title: string, line: string, tags: string[] = []) => ({ title, line, tags, drawing: 'book', page: '/', quiet: false });
const island = (name: string, past: boolean, landmarks: Island['landmarks']): Island =>
  ({ id: name, name, colour: '', sign: '', crane: false, past, lon: 0, lat: 0, size: 0.5, landmarks });
const islands = [
  island('Projects', false, [landmark('Cadence', 'A free scheduler', ['app']), landmark('Agent', 'Learned a game', ['AI'])]),
  island('Lessons', false, [landmark('Why I build', 'My first app taught me', ['goals'])]),
  island('Growing up', true, [landmark('Chess champions', 'School team', ['app'])]),
];
const titles = (words: string) => search(words, islands).map((l) => l.title);

test('a topic works with or without # and s', () => {
  for (const words of ['app', 'apps', '#apps', ' APP ']) assert.deepEqual(titles(words), ['Cadence'], words);
});
test('part of a name is enough', () => assert.deepEqual(titles('cad'), ['Cadence']));
test('a word in the line is found too', () => assert.deepEqual(titles('scheduler'), ['Cadence']));
test('the name of an island finds everything on it', () => assert.deepEqual(titles('projects'), ['Cadence', 'Agent']));
test('past islands are never found', () => assert.deepEqual(titles('chess'), []));
test('nothing typed finds nothing', () => assert.deepEqual(titles('  '), []));
