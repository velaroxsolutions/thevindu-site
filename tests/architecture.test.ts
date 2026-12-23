// Keeps the code matching the code map. The rules are read from the table in docs/architecture.md,
// so changing a rule means changing that table.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize, sep } from 'node:path';

const files = readdirSync('src', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => join(f.parentPath, f.name));

/** The part a file belongs to: src/planet/camera.ts is in "planet". A file straight in src/ has none. */
const partOf = (file: string) => {
  const [, part, rest] = file.split(sep);
  return rest ? part : undefined;
};

// Reads rows like: | `src/planet/` | Draws the World | No words typed in | `world` |
const rules = new Map<string, string[]>();
for (const line of readFileSync('docs/architecture.md', 'utf8').split('\n')) {
  const row = line.match(/^\| `src\/(\w+)\/` \|.*\|([^|]+)\|$/);
  if (row) rules.set(row[1], [...row[2].matchAll(/`(\w+)`/g)].map((m) => m[1]));
}

test('the code map lists its folders', () => {
  assert.ok(rules.size > 0, 'no folders found in the table in docs/architecture.md');
});

test('every folder in src is on the code map', () => {
  for (const file of files) {
    const part = partOf(file);
    if (part) assert.ok(rules.has(part), `src/${part}/ is not in docs/architecture.md`);
  }
});

test('each part only uses the parts it is allowed to', () => {
  for (const file of files.filter((f) => /\.(ts|astro)$/.test(f))) {
    const part = partOf(file);
    if (!part) continue;
    const code = readFileSync(file, 'utf8');
    for (const [, path] of code.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
      const used = partOf(normalize(join(dirname(file), path)));
      if (!used || used === part) continue;
      assert.ok(rules.get(part)?.includes(used), `${file} uses ${used}, but ${part} may not`);
    }
  }
});

test('colours are only named in tokens.css and in words', () => {
  for (const file of files.filter((f) => /\.(ts|astro|css)$/.test(f))) {
    if (file === join('src', 'styles', 'tokens.css') || partOf(file) === 'words') continue;
    const colour = readFileSync(file, 'utf8').match(/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|\b(?:rgb|hsl|oklch)a?\(/i);
    assert.equal(colour, null, `${file} names a colour: ${colour?.[0]}`);
  }
});

test('every link between the docs works', () => {
  for (const doc of ['README.md', ...readdirSync('docs').map((f) => join('docs', f))]) {
    for (const [, path] of readFileSync(doc, 'utf8').matchAll(/\]\((?!https?:|#)([^)#]+)/g)) {
      assert.ok(existsSync(join(dirname(doc), path)), `${doc} links to ${path}, which does not exist`);
    }
  }
});
