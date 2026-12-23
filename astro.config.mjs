// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { parse } from 'yaml';
import { editMode } from './tools/edit-mode.ts';

const { address } = parse(readFileSync('src/words/site.yaml', 'utf8'));

export default defineConfig({
  site: address,
  integrations: [sitemap(), editMode()],
  devToolbar: { enabled: false },
  // Loads a page as soon as someone points at its link, so clicking feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
