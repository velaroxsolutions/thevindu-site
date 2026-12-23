import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { PAGES } from '../lib/text';
import { lessons, research, blurb } from '../lib/content';
export const GET = async (c: APIContext) => rss({
  title: 'thev', description: PAGES.description, site: c.site!,
  items: [...(await lessons()).map((e) => ({ e, dir: 'lessons' })), ...(await research()).map((e) => ({ e, dir: 'research' }))].sort((a, b) => +b.e.data.date - +a.e.data.date)
    .map(({ e, dir }) => ({ title: e.data.title, description: blurb(e.body, 220), pubDate: e.data.date, link: `/${dir}/${e.id}` })),
});
