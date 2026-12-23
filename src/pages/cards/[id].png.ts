// A preview card for the front page, every post and every project. A new one gets its card by itself.
import type { APIRoute } from 'astro';
import { previewCard } from '../../components/preview-card.ts';
import { posts } from '../../check/posts.ts';
import { home, projects, site } from '../../check/words.ts';

export async function getStaticPaths() {
  const cards = [
    { id: 'home', title: home().headline, line: site().address.replace('https://', '') },
    ...(await posts('lessons')).map((p) => ({ id: p.id, title: p.data.title, line: 'Lesson' })),
    ...(await posts('research')).map((p) => ({ id: p.id, title: p.data.title, line: 'Research' })),
    ...projects().map((p) => ({ id: p.id, title: p.title, line: p.line })),
  ];
  return cards.map(({ id, ...props }) => ({ params: { id }, props }));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await previewCard(props.title, props.line)), { headers: { 'Content-Type': 'image/png' } });
