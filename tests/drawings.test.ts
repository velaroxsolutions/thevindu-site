// The drawings, and the list of their names in words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawings } from '../src/check/words.ts';
import { draw, isTree, names } from '../src/planet/drawings.ts';

test('drawings.yaml lists exactly the drawings that exist', () => {
  const { trees, flags } = drawings();
  assert.deepEqual([...trees, ...flags].sort(), [...names].sort());
  assert.deepEqual(names.filter(isTree).sort(), [...trees].sort());
});

for (const name of names) {
  test(`${name} fits its box`, () => {
    for (const [across, up] of draw(name)) {
      assert.ok(Math.abs(across) <= 1.25 && up >= -0.15 && up <= 2.25, `a point is at ${across}, ${up}`);
    }
    assert.ok(draw(name).length > 20, 'too few points to recognise');
  });
}
