// Is motion on? It is, until someone pauses it with the button in the menu (Base.astro sets it before the page paints).
const root = document.documentElement;
export const still = {
  get matches() { return root.dataset.motion === 'off'; },
  addEventListener(_: 'change', f: () => void) { document.addEventListener('motion', f); },
};
