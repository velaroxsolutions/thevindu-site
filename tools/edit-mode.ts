// Change words right on the page, on your own computer. Only `npm run dev` turns this on:
// it isn't part of the build, so the real site can't have it.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { IncomingMessage } from 'node:http';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { findWords, replaceWords, type File } from './replace.ts';

const FOLDERS = ['src/words', 'src/posts'];
const ADDRESS = '/_edit';

const files = (): File[] =>
  FOLDERS.filter(existsSync).flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .filter((name) => /\.(yaml|md)$/.test(name))
      .map((name) => join(folder, name).replaceAll(sep, '/'))
      .map((name) => ({ name, text: readFileSync(name, 'utf8') })),
  );

type Ask = { was: string; now: string; place?: number };

/** Changes the words in their file. When they're in several places, it asks which one. */
export function change({ was, now, place }: Ask) {
  const all = files(), places = findWords(was, all);
  if (!now.trim()) return { problem: 'Empty words can’t be saved here. Take the line out of the file instead.' };
  if (!places.length) return { problem: 'I can’t find these words in the text files. They may be put together by the code, or have a link or bold in them.' };
  if (places.length > 1 && place === undefined) return { choose: places.map(({ file, line }) => `${file}, line ${line}`) };

  const chosen = places[place ?? 0];
  const { text } = all.find((f) => f.name === chosen.file)!;
  writeFileSync(chosen.file, replaceWords(text, chosen, now));
  return { saved: `${chosen.file}, line ${chosen.line}` };
}

const read = async (request: IncomingMessage) => {
  let body = '';
  for await (const part of request) body += part;
  return JSON.parse(body) as Ask;
};

export const editMode = (): AstroIntegration => ({
  name: 'edit-mode',
  hooks: {
    'astro:config:setup'({ command, injectScript, updateConfig }) {
      if (command !== 'dev') return;
      injectScript('page', `import ${JSON.stringify(fileURLToPath(new URL('./edit-mode-page.ts', import.meta.url)))};`);
      updateConfig({
        vite: {
          plugins: [{
            name: 'edit-mode',
            configureServer(server) {
              // Show a change as soon as a text file is saved, also when it's saved by hand.
              server.watcher.on('change', (file) => {
                if (file.replaceAll(sep, '/').includes('/src/words/')) server.ws.send({ type: 'full-reload' });
              });
              server.middlewares.use(ADDRESS, async (request, response) => {
                // Only the page itself may ask. Another website open in the same browser may not.
                const { origin, host } = request.headers;
                const own = request.method === 'POST' && origin !== undefined && new URL(origin).host === host;
                response.statusCode = own ? 200 : 403;
                response.setHeader('Content-Type', 'application/json');
                response.end(JSON.stringify(own ? change(await read(request)) : { problem: 'Not allowed' }));
              });
            },
          }],
        },
      });
    },
  },
});
