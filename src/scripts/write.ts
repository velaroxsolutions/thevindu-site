// The writing page: a live preview, a draft kept in this browser, and one button to publish.
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const f = { type: $<HTMLSelectElement>('#w-type'), title: $<HTMLInputElement>('#w-title'), short: $<HTMLInputElement>('#w-short'), tags: $<HTMLInputElement>('#w-tags'), body: $<HTMLTextAreaElement>('#w-body'), draft: $<HTMLInputElement>('#w-draft'), pass: $<HTMLInputElement>('#w-pass') };
const said = $('#said'), KEY = 'thev-draft'; let slug = '', date = '';
const tags = () => f.tags.value.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>').replace(/\n/g, ' ');
const html = (s: string) => s.trim().split(/\n\s*\n/).map((b) => (/^## /.test(b) ? `<h2>${inline(b.slice(3))}</h2>` : /^- /.test(b) ? `<ul>${b.split(/\n(?=- )/).map((l) => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>` : /^\d+\. /.test(b) ? `<ol>${b.split(/\n(?=\d+\. )/).map((l) => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>` : `<p>${inline(b)}</p>`)).join('');
const data = () => ({ type: f.type.value, slug, date, title: f.title.value.trim(), short: f.short.value.trim(), tags: tags(), body: f.body.value.trim(), draft: f.draft.checked });
const show = () => { $('#p-title').textContent = f.title.value || 'Your title'; $('#p-tags').textContent = tags().map((t) => `#${t}`).join(' ') || 'Your hashtags'; $('#p-body').innerHTML = html(f.body.value) || '<p>It shows up here as you type.</p>'; };
const fill = (d: any) => { slug = d.slug ?? ''; date = d.date ?? ''; f.type.value = d.type ?? 'lessons'; f.title.value = d.title ?? ''; f.short.value = d.short ?? ''; f.tags.value = (d.tags ?? []).join(', '); f.body.value = d.body ?? ''; f.draft.checked = !!d.draft; show(); };
try { fill(JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* storage off */ }
$('#write').addEventListener('input', (e) => { if (e.target === f.pass) return; show(); try { localStorage.setItem(KEY, JSON.stringify(data())); } catch { /* storage off */ } });
document.querySelectorAll<HTMLButtonElement>('[data-f]').forEach((b) => b.addEventListener('click', () => {
  const t = f.body, a = t.selectionStart, z = t.selectionEnd, s = t.value.slice(a, z), k = b.dataset.f;
  const out = k === 'bold' ? `**${s || 'bold'}**` : k === 'link' ? `[${s || 'words'}](https://)` : k === 'head' ? `## ${s || 'Heading'}` : (s || 'First point').split('\n').map((l) => `- ${l}`).join('\n');
  t.setRangeText(out, a, z, 'end'); t.focus(); t.dispatchEvent(new Event('input', { bubbles: true }));
}));
const call = async (body: object) => {
  const r = await fetch('/api/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, password: f.pass.value }) }).catch(() => null);
  const j = await r?.json().catch(() => null); if (!r || !j) throw new Error('Publishing only works on the real site. Press “Copy it” to keep this.'); if (!r.ok) throw new Error(j.error); return j;
};
const busy = (b: HTMLButtonElement, on: boolean) => { b.disabled = on; };
$('#write').addEventListener('submit', async (e) => {
  e.preventDefault(); const b = $<HTMLButtonElement>('#write [type=submit]'); if (!f.pass.value) { said.textContent = 'Type your password first.'; f.pass.focus(); return; }
  busy(b, true); said.textContent = 'Saving…';
  try { const r = await call({ action: 'save', ...data() }); slug = r.slug; try { localStorage.removeItem(KEY); } catch { /* storage off */ } said.textContent = f.draft.checked ? 'Saved, and hidden.' : 'Published. It’s on the site in about a minute.'; } catch (x) { said.textContent = (x as Error).message; }
  busy(b, false);
});
let old: any[] = []; const pick = $('#pick'), sel = pick.querySelector('select')!;
$('#load').addEventListener('click', async () => {
  if (!f.pass.value) { said.textContent = 'Type your password first.'; f.pass.focus(); return; }
  said.textContent = 'Loading…';
  try { old = (await call({ action: 'list' })).posts; sel.replaceChildren(new Option('Choose one', ''), ...old.map((p, i) => new Option(`${p.title}${p.draft ? ' (hidden)' : ''}`, String(i)))); pick.hidden = false; said.textContent = ''; sel.focus(); } catch (x) { said.textContent = (x as Error).message; }
});
sel.addEventListener('change', () => { if (sel.value) fill(old[+sel.value]); });
$('#copy').addEventListener('click', async () => { const d = data(), t = `${d.type === 'lessons' ? 'Lesson' : 'Research'}: ${d.title}\nShort name: ${d.short}\nHashtags: ${d.tags.join(', ')}\n\n${d.body}`; try { await navigator.clipboard.writeText(t); said.textContent = 'Copied.'; } catch { f.body.select(); said.textContent = 'Couldn’t copy by itself. The text is selected, so copy it by hand.'; } });
export {};
