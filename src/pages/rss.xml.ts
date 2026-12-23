// The feed: every lesson and research post, for people who follow sites with a reader.
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { opening } from '../components/words.ts';
import { posts, type Kind } from '../check/posts.ts';
import { site } from '../check/words.ts';

export const GET: APIRoute = async (context) => {
  const kinds: Kind[] = ['lessons', 'research'];
  const all = await Promise.all(kinds.map(async (kind) => (await posts(kind)).map((post) => ({ kind, post }))));
  return rss({
    title: site().name,
    description: site().description,
    site: context.site!,
    trailingSlash: false,
    items: all
      .flat()
      .sort((a, b) => +b.post.data.date - +a.post.data.date)
      .map(({ kind, post }) => ({
        title: post.data.title,
        description: opening(post.body, 220),
        pubDate: post.data.date,
        link: `/${kind}/${post.id}`,
      })),
  });
};
