// Saves lessons and research from /write as files in this repo, which makes the site rebuild.
// Needs two settings in Vercel: WRITE_PASSWORD (16+ characters) and GITHUB_WRITE_TOKEN, a fine-grained
// token for this one repo with "Contents: read and write" and nothing else.
import type { APIRoute } from 'astro';
import { createHash, timingSafeEqual } from 'node:crypto';
import { parse, stringify } from 'yaml';

export const prerender = false;
const REPO = 'velaroxsolutions/thevindu-site', BRANCH = process.env.WRITE_BRANCH || 'main';
const DIRS = ['lessons', 'research'] as const;
const send = (o: object, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const same = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const gh = (path: string, token: string, init: RequestInit = {}) => fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'thevindu-site' } });
const slugOf = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

export const POST: APIRoute = async ({ request, url }) => {
  const password = process.env.WRITE_PASSWORD, token = process.env.GITHUB_WRITE_TOKEN;
  if (!password || password.length < 16 || !token) return send({ error: 'Not set up yet. Add WRITE_PASSWORD (16 or more characters) and GITHUB_WRITE_TOKEN in Vercel.' }, 501);
  const origin = request.headers.get('origin'); if (origin && new URL(origin).host !== url.host) return send({ error: 'Not from this site.' }, 403);
  const raw = await request.text(); if (raw.length > 80_000) return send({ error: 'That’s too long.' }, 413);
  let d: any; try { d = JSON.parse(raw); } catch { return send({ error: 'That didn’t arrive properly. Try again.' }, 400); }
  if (typeof d?.password !== 'string' || !same(d.password, password)) { await new Promise((r) => setTimeout(r, 1200)); return send({ error: 'Wrong password.' }, 403); }

  if (d.action === 'list') {
    const all = await Promise.all(DIRS.map(async (type) => {
      const r = await gh(`src/content/${type}?ref=${BRANCH}`, token); if (!r.ok) return [];
      const files = ((await r.json()) as { name: string; path: string }[]).filter((x) => x.name.endsWith('.md'));
      return Promise.all(files.map(async (x) => {
        const j = (await (await gh(`${x.path}?ref=${BRANCH}`, token)).json()) as { content: string }, t = Buffer.from(j.content, 'base64').toString('utf8'), m = t.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/), h = m ? parse(m[1]) : {};
        return { ...h, type, slug: x.name.replace(/\.md$/, ''), date: h.date instanceof Date ? h.date.toISOString().slice(0, 10) : String(h.date ?? ''), body: (m?.[2] ?? t).trim() };
      }));
    }));
    return send({ posts: all.flat().sort((a, b) => b.date.localeCompare(a.date)) });
  }

  if (d.action === 'save') {
    const type = DIRS.find((x) => x === d.type), title = String(d.title ?? '').trim().slice(0, 120), body = String(d.body ?? '').replace(/\r/g, '').trim();
    if (!type || !title || !body) return send({ error: 'It needs a title and some words.' }, 400);
    const editing = typeof d.slug === 'string' && /^[a-z0-9-]{1,80}$/.test(d.slug), slug = editing ? d.slug : slugOf(title); if (!slug) return send({ error: 'The title needs a few letters.' }, 400);
    const path = `src/content/${type}/${slug}.md`, found = await gh(`${path}?ref=${BRANCH}`, token);
    if (!found.ok && found.status !== 404) return send({ error: 'GitHub didn’t accept the token. Check GITHUB_WRITE_TOKEN.' }, 502);
    if (found.ok && !editing) return send({ error: 'There’s already one with that title. Change the title, or use “Edit an old one”.' }, 409);
    const date = editing && /^\d{4}-\d\d-\d\d$/.test(d.date) ? d.date : new Date().toLocaleDateString('en-CA', { timeZone: 'America/Edmonton' });
    const tags = (Array.isArray(d.tags) ? d.tags : []).map((t: unknown) => String(t).trim().slice(0, 30)).filter(Boolean).slice(0, 8), short = String(d.short ?? '').trim().slice(0, 30);
    const head = stringify({ title, ...(short && { short }), date, tags, ...(d.draft === true && { draft: true }) }, { lineWidth: 0 });
    const r = await gh(path, token, { method: 'PUT', body: JSON.stringify({ message: `${found.ok ? 'Update' : 'Add'} ${type === 'lessons' ? 'lesson' : 'research'}: ${title}`, branch: BRANCH, content: Buffer.from(`---\n${head}---\n\n${body}\n`).toString('base64'), ...(found.ok && { sha: ((await found.json()) as { sha: string }).sha }) }) });
    return r.ok ? send({ slug }) : send({ error: 'GitHub didn’t save it. Try again in a minute.' }, 502);
  }
  return send({ error: 'Nothing to do.' }, 400);
};
