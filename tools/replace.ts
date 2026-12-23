// Finds words in the text files and changes only those, leaving everything around them as it was.
import { isScalar, parseDocument, stringify, visit, type Scalar } from 'yaml';

export type File = { name: string; text: string };
export type Place = { file: string; line: number; start: number; end: number; style: 'yaml' | 'markdown' };

const lineOf = (text: string, at: number) => text.slice(0, at).split('\n').length;
/** A page shows one space where a file may have a line break. */
const plain = (words: string) => words.replace(/\s+/g, ' ').trim();

/** Every place in the files that says exactly these words. */
export function findWords(words: string, files: File[]): Place[] {
  const wanted = plain(words);
  if (!wanted) return [];
  return files.flatMap(({ name, text }) => (name.endsWith('.md') ? inPost(name, text, wanted) : inYaml(name, text, wanted, 0)));
}

function inYaml(file: string, text: string, wanted: string, shift: number): Place[] {
  const places: Place[] = [];
  visit(parseDocument(text), {
    Scalar(key, node: Scalar) {
      if (key === 'key' || !isScalar(node) || !node.range || plain(String(node.value)) !== wanted) return;
      const [start, end] = node.range;
      places.push({ file, line: lineOf(text, start) + shift, start, end, style: 'yaml' });
    },
  });
  return places;
}

function inPost(file: string, text: string, wanted: string): Place[] {
  const top = text.match(/^---\n([\s\S]*?)\n---\n/);
  const head = top ? inYaml(file, top[1], wanted, 1).map((p) => ({ ...p, start: p.start + 4, end: p.end + 4 })) : [];
  const from = top?.[0].length ?? 0;

  // Only paragraphs without bold or links. In the others, what you see isn't what's in the file.
  const body: Place[] = [];
  for (const match of text.slice(from).matchAll(/[^\n]+(?:\n[^\n]+)*/g)) {
    if (plain(match[0]) !== wanted) continue;
    const start = from + match.index;
    body.push({ file, line: lineOf(text, start), start, end: start + match[0].length, style: 'markdown' });
  }
  return [...head, ...body];
}

export function replaceWords(text: string, { start, end, style }: Place, words: string) {
  const clean = plain(words);
  // YAML needs quotes around some sentences, for example when they have ": " in them.
  const inList = /[{[][^\n]*$/.test(text.slice(0, start).split('\n').at(-1)!);
  const safe = stringify(clean, { lineWidth: 0 }).trim();
  const quoted = inList && /[,{}[\]]/.test(clean) && !/^["']/.test(safe) ? JSON.stringify(clean) : safe;
  return text.slice(0, start) + (style === 'markdown' ? clean : quoted) + text.slice(end);
}
