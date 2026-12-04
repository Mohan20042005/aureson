/**
 * Visual theme. 'pastel' is the approved Fresh Pastel look (the default). 'bento' is the Apple Keynote-style alternative. 'sport' is the black and signal red look with condensed Anton headings.
 * Both use the same pages, copy and code; only the design tokens in src/index.css differ.
 *   - VITE_THEME=bento in the environment makes Bento the default for every visitor (set it in Netlify; no code change).
 *   - VITE_THEME=sport makes the black and red Sport look the default.
 *   - ?theme=pastel, ?theme=bento or ?theme=sport on any URL shows that look for that visit, for review.
 */
export type Theme = 'pastel' | 'bento' | 'sport';
const THEMES: Theme[] = ['pastel', 'bento', 'sport'];

export function defaultTheme(): Theme {
  const v = import.meta.env.VITE_THEME as string | undefined;
  return v === 'bento' || v === 'sport' ? v : 'pastel';
}

export function currentTheme(): Theme {
  try {
    const q = new URLSearchParams(window.location.search).get('theme') as Theme | null;
    if (q && THEMES.includes(q)) return q;
  } catch { /* no URL access: use the default */ }
  return defaultTheme();
}

export function applyTheme(t: Theme = currentTheme()): void {
  document.documentElement.dataset.theme = t;
}

applyTheme();
