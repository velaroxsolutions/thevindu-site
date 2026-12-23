// Edit mode changes the right words and nothing else, and it's never in the finished site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { findWords, replaceWords } from '../tools/replace.ts';

const yaml = `# A note that has to stay.
line: Still building.
items:
  - { title: French, line: Learning it. } # and this one
  - { title: Chess, line: "FIDE rated, 1456." }
`;
const post = `---\ntitle: My title\ntags: [a]\n---\n\nThe first\nparagraph.\n\nWith **bold** words.\n`;
const edit = (text: string, was: string, now: string, name = 'a.yaml') => {
  const places = findWords(was, [{ name, text }]);
  assert.equal(places.length, 1, was);
  return replaceWords(text, places[0], now);
};

test('it changes one sentence and leaves the rest alone', () => {
  assert.equal(edit(yaml, 'Still building.', 'Still going.'), yaml.replace('Still building.', 'Still going.'));
});

for (const now of ['One, two: three', '"Quoted" words', '# not a note', 'A {strange} [one]', 'yes', '2026']) {
  test(`${now} comes back the same after saving`, () => {
    assert.equal(parse(edit(yaml, 'Still building.', now)).line, now);
    assert.equal(parse(edit(yaml, 'Learning it.', now)).items[0].line, now);
    assert.equal(parse(edit(yaml, 'FIDE rated, 1456.', now)).items[1].line, now);
  });
}

test('it works in a post, for the title and for a paragraph', () => {
  assert.match(edit(post, 'My title', 'Mine: a title', 'a.md'), /^---\ntitle: "Mine: a title"\ntags/);
  assert.match(edit(post, 'The first paragraph.', 'New words.', 'a.md'), /---\n\nNew words\.\n\nWith \*\*bold/);
});

test('it says when words are in two places, or nowhere', () => {
  assert.equal(findWords('Aperis', [{ name: 'a.yaml', text: 'a: Aperis\nb: Aperis' }]).length, 2);
  assert.equal(findWords('With bold words.', [{ name: 'a.md', text: post }]).length, 0);
  assert.equal(findWords('title', [{ name: 'a.yaml', text: yaml }]).length, 0, 'the names before the colon are not words');
});

test('no part of edit mode is in the finished site', () => {
  for (const file of readdirSync('dist', { recursive: true, encoding: 'utf8' })) {
    if (!/\.(html|js|css)$/.test(file)) continue;
    assert.doesNotMatch(readFileSync(join('dist', file), 'utf8'), /edit-mode|_edit|Edit words|contenteditable|contentEditable/, file);
  }
});
