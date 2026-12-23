// The "Edit words" button. This runs in the browser, only while you work on the site yourself.
type Answer = { saved?: string; choose?: string[]; problem?: string };

const button = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Edit words' });
const note = document.createElement('div');
const box = document.createElement('div');
box.className = 'edit-mode';
box.append(button, note);
const style = Object.assign(document.createElement('style'), {
  textContent: `
    .edit-mode { position: fixed; z-index: 99; left: 50%; top: 76px; translate: -50% 0; display: grid; justify-items: center; gap: 8px; width: min(360px, 80vw); pointer-events: none; font: 0.9rem/1.45 var(--body); }
    .edit-mode button { pointer-events: auto; min-height: 40px; padding: 0 16px; border: 1px solid var(--ink); border-radius: 99px; background: var(--surface); color: var(--ink); font-weight: 600; }
    .edit-mode button[aria-pressed='true'] { background: var(--iris); border-color: var(--iris); color: var(--mist); }
    .edit-mode div:not(:empty) { display: grid; gap: 8px; padding: 12px 14px; background: var(--ink); color: var(--mist); }
    .edit-mode div button { color: var(--ink); }
    .editing [contenteditable] { outline: 1px dashed var(--iris); outline-offset: 3px; cursor: text; pointer-events: auto; }`,
});
document.head.append(style);
document.body.append(box);

/** Things that hold only words: no links, pictures or other parts inside. */
const wordy = () =>
  [...document.querySelectorAll<HTMLElement>('main :is(h1, h2, h3, p, b, span, li, dt, dd, em, output, a, button)')].filter(
    (e) => e.childElementCount === 0 && e.textContent?.trim() && !e.closest('.hands, .edit-mode, .board'),
  );
const say = (...parts: (string | Node)[]) => note.replaceChildren(...parts);

let on = false;
const toggle = () => {
  on = !on;
  button.setAttribute('aria-pressed', String(on));
  button.textContent = on ? 'Done editing' : 'Edit words';
  document.documentElement.classList.toggle('editing', on);
  for (const element of wordy()) {
    if (on) element.contentEditable = 'plaintext-only';
    else element.removeAttribute('contenteditable');
  }
  say(...(on ? ['Click any words and type. They save when you click away. Escape undoes.'] : []));
};
button.addEventListener('click', toggle);

let was = '';
document.addEventListener('focusin', ({ target }) => {
  if (on && target instanceof HTMLElement && target.isContentEditable) was = target.textContent!;
});
document.addEventListener('focusout', ({ target }) => {
  if (!on || !(target instanceof HTMLElement) || !target.isContentEditable) return;
  if (target.textContent !== was) save(target, was, target.textContent!);
});
document.addEventListener('keydown', (event) => {
  const { target, key } = event;
  if (!on || !(target instanceof HTMLElement) || !target.isContentEditable) return;
  event.stopPropagation(); // typing / shouldn't open the search
  if (key === 'Escape') target.textContent = was;
  if (key === 'Escape' || key === 'Enter') {
    event.preventDefault();
    target.blur();
  }
}, true);
// While editing, a click on a link picks its words instead of following it.
document.addEventListener('click', (event) => {
  if (on && !(event.target as Element).closest('.edit-mode') && (event.target as Element).closest('main')) event.preventDefault();
}, true);

async function save(element: HTMLElement, was: string, now: string, place?: number) {
  const request = await fetch('/_edit', { method: 'POST', body: JSON.stringify({ was, now, place }) });
  const { saved, choose, problem }: Answer = await request.json();
  if (saved) return say(`Saved in ${saved}`);
  if (problem) {
    element.textContent = was;
    return say(problem);
  }
  say('These words are in more than one place. Which one?', ...choose!.map((name, i) => {
    const pick = Object.assign(document.createElement('button'), { type: 'button', textContent: name });
    pick.addEventListener('click', () => save(element, was, now, i));
    return pick;
  }));
}
