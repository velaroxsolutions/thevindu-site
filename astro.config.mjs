// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { SITE } from './src/data/site.ts';

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'ignore',
  // Pages are static; only the files in src/pages/api run as functions (they opt out of prerendering).
  adapter: vercel(),
  integrations: [mdx(), sitemap({ filter: (p) => !p.includes('/api/') && !p.includes('/write') })],
  // Old URLs from earlier versions of the site.
  redirects: {
    '/index.html': '/', '/work': '/projects', '/work.html': '/projects', '/work-aperis.html': '/projects/aperis', '/work/[slug]': '/projects/[slug]',
    '/library': '/lessons', '/library.html': '/lessons', '/library/research': '/research', '/library/books': '/research', '/library/courses': '/research', '/library/templates': '/lessons',
    '/library-books.html': '/research', '/library-courses.html': '/research', '/library-templates.html': '/lessons',
    '/log': '/#now', '/lessons/getting-rich': '/lessons/money-goal', '/photos': '/about#photos', '/notes': '/lessons', '/notes/the-contrastive-gap': '/lessons', '/about.html': '/about', '/cv.html': '/cv',
  },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
