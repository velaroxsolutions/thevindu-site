// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { parse } from 'yaml';

const { address } = parse(readFileSync('src/words/site.yaml', 'utf8'));

export default defineConfig({
  site: address,
  integrations: [sitemap()],
  // Loads a page as soon as someone points at its link, so clicking feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
