import type { APIContext } from 'astro';
export const GET = (c: APIContext) => new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${new URL('sitemap-index.xml', c.site)}\n`);
