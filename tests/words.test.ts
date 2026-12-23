// The text files pass their checks, and a mistake gives a message that helps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, checkPost } from '../src/check/read.ts';
import * as shapes from '../src/check/shapes.ts';
import * as words from '../src/check/words.ts';

for (const [name, read] of Object.entries(words)) {
  test(`${name}.yaml passes`, () => {
    assert.doesNotThrow(read);
  });
}

const landmark = (since: string) => `- id: now
  name: Now
  colour: "#6A4DFF"
  sign: hammer
  items:
    - { title: A, drawing: book, line: B, since: ${since} }`;

test('a year or a month is a fine date', () => {
  for (const since of ['2018', '2026-09']) assert.doesNotThrow(() => check('x', landmark(since), shapes.islands));
});

test('a wrong date says which file and line', () => {
  for (const since of ['2026-13', 'soon', '2026-9']) {
    assert.throws(() => check('islands.yaml', landmark(since), shapes.islands), /islands\.yaml, line 6: .*a date is a year or a month/);
  }
});

test('a missing name says what is missing', () => {
  assert.throws(() => check('threads.yaml', 'pairs: []', shapes.threads), /threads\.yaml, line 1: says/);
});

test('a misspelled name is caught', () => {
  assert.throws(() => check('threads.yaml', 'says: a\npairs: []\npars: []', shapes.threads), /pars/);
});

test('broken punctuation says which line', () => {
  assert.throws(() => check('home.yaml', 'a: 1\nb: "never closed', shapes.home), /home\.yaml, line 2/);
});

test('the résumé has no phone number and only a city', () => {
  const everything = JSON.stringify([words.resume(), words.site()]);
  assert.doesNotMatch(everything, /\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}/, 'a phone number');
  assert.doesNotMatch(everything, /\b[A-Z]\d[A-Z] ?\d[A-Z]\d\b/, 'a postal code');
});

test('a post with a day that does not exist is caught', () => {
  const post = (date: string) => `---\ntitle: A\ndate: ${date}\n---\n\nWords.`;
  assert.doesNotThrow(() => checkPost('a.md', post('2026-12-21')));
  for (const date of ['2026-12-41', '2026-02-30', 'soon']) {
    assert.throws(() => checkPost('a.md', post(date)), /a\.md, line 3: .*a real day/);
  }
});
