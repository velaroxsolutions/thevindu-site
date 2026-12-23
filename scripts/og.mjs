// Draws the link-preview cards into public/og. Run after adding an entry or project: npm run og
import { chromium } from 'playwright';
import { readdirSync, readFileSync, mkdirSync } from 'node:fs';
import { parse } from 'yaml';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const font = (f) => readFileSync(req.resolve(f)).toString('base64');
const U = font('@fontsource/unbounded/files/unbounded-latin-600-normal.woff2'), I = font('@fontsource/inter/files/inter-latin-400-normal.woff2');
const field = (f, k) => f.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].replace(/^(["'])(.*)\1$/, '$2');
const cards = [['home', parse(readFileSync('src/text/homepage.yaml', 'utf8')).hero.line, 'thevindu.velarox.app']];
for (const dir of ['lessons', 'research']) for (const f of readdirSync(`src/content/${dir}`)) { const t = readFileSync(`src/content/${dir}/${f}`, 'utf8'); cards.push([f.replace('.md', ''), field(t, 'title'), dir === 'lessons' ? 'Lesson' : 'Research']); }
for (const p of parse(readFileSync('src/text/projects.yaml', 'utf8')).projects) cards.push([p.id, p.title, p.line]);
mkdirSync('public/og', { recursive: true });
let dots = ''; const N = 900;
for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = Math.PI * (3 - Math.sqrt(5)) * i + 0.6, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z < 0) continue; dots += x < 0 ? `<circle cx="${x * 250}" cy="${y * 250}" r="4" fill="none" stroke="#8C8EA3" stroke-width="1.5"/>` : `<circle cx="${x * 250}" cy="${y * 250}" r="4.6" fill="#0C0D16"/>`; }
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const [id, title, sub] of cards) {
  await p.setContent(`<style>@font-face{font-family:U;src:url(data:font/woff2;base64,${U})}@font-face{font-family:I;src:url(data:font/woff2;base64,${I})}body{margin:0;width:1200px;height:630px;background:#F5F5F8;color:#0C0D16;position:relative;overflow:hidden}svg{position:absolute;right:-90px;top:65px}div{position:absolute;left:70px;top:70px;bottom:70px;width:650px;display:flex;flex-direction:column;justify-content:space-between}b{font:600 34px U}h1{font:600 ${title.length > 40 ? 50 : 60}px/1.14 U;letter-spacing:-.02em;margin:0;text-wrap:balance}p{font:30px/1.4 I;color:#585A6B;margin:0}</style><svg width="500" height="500" viewBox="-256 -256 512 512">${dots}</svg><div><b>thev</b><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `public/og/${id}.png` });
}
await b.close(); console.log(`${cards.length} cards`);
