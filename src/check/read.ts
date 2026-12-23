// Reads one text file and checks it. When something is wrong, the build stops
// and says which file, which line and what to fix.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LineCounter, isCollection, isNode, parseDocument } from 'yaml';
import type { ZodType } from 'astro/zod';
import { post } from './shapes.ts';

const FOLDER = 'src/words';

/** Turns the text of a file into checked data. `file` is only used in the message. */
export function check<T>(file: string, text: string, shape: ZodType<T>): T {
  const lines = new LineCounter();
  const doc = parseDocument(text, { lineCounter: lines });
  const stop = (at: number, message: string): never => {
    throw new Error(`${file}, line ${lines.linePos(at).line}: ${message}`);
  };

  const typo = doc.errors[0];
  if (typo) stop(typo.pos[0], typo.message.split(' at line ')[0]);

  const result = shape.safeParse(doc.toJS());
  if (result.success) return result.data;

  const { path, message } = result.error.issues[0];
  return stop(place(doc, path as (string | number)[]), `${path.join(' > ') || 'the file'}: ${message}`);
}

/** Where in the text a problem is: the closest thing to it that exists. */
function place(doc: ReturnType<typeof parseDocument>, path: (string | number)[]): number {
  for (let length = path.length; length > 0; length--) {
    const node = doc.getIn(path.slice(0, length), true);
    if (isNode(node) && node.range) return node.range[0];
  }
  return isCollection(doc.contents) ? doc.contents.range![0] : 0;
}

export const read = <T>(name: string, shape: ZodType<T>): T =>
  check(`${FOLDER}/${name}`, readFileSync(join(FOLDER, name), 'utf8'), shape);

/** Checks the top of a post: the part between the two lines of dashes. */
export function checkPost(file: string, text: string) {
  const top = text.replaceAll('\r\n', '\n').match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (top === undefined) throw new Error(`${file}, line 1: a post starts with a title and a date between two lines of ---`);
  return check(file, `\n${top}`, post); // the empty line keeps the line numbers right
}
