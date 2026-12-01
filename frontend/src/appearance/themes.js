// Theme registry. Colours live ONLY in styles/variables.css ([data-theme='id'] blocks);
// this file just lists ids + labels so the picker can render live swatches by
// scoping data-theme on each swatch element.
export const THEMES = [
  { id: 'charcoal-lime', name: 'Charcoal Lime', mode: 'dark' },
  { id: 'paper', name: 'Paper', mode: 'light' },
  { id: 'midnight', name: 'Midnight', mode: 'dark' },
  { id: 'sunset', name: 'Sunset', mode: 'light' },
  { id: 'terminal', name: 'Terminal', mode: 'dark' },
  { id: 'high-contrast', name: 'High Contrast', mode: 'dark' },
];

export const DEFAULT_DARK_THEME = 'charcoal-lime';
export const DEFAULT_LIGHT_THEME = 'paper';

export const themeMode = (id) => THEMES.find((t) => t.id === id)?.mode || 'dark';
export const isValidTheme = (id) => THEMES.some((t) => t.id === id);
