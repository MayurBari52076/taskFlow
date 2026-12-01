// Font registry + lazy loaders. Fonts are self-hosted through Fontsource (bundled by
// Vite), never fetched from a third-party CDN. Only the fonts a user has selected are
// loaded at startup; the rest load on demand (when the Appearance panel previews them).
// CSS font-family stacks live in styles/variables.css ([data-hfont] / [data-bfont] /
// [data-mfont]); this file only maps ids -> loaders.

export const HEADING_FONTS = [
  { id: 'space-grotesk', name: 'Space Grotesk', note: 'Techy', load: () => import('@fontsource-variable/space-grotesk') },
  { id: 'syne', name: 'Syne', note: 'Wide', load: () => import('@fontsource-variable/syne') },
  { id: 'anton', name: 'Anton', note: 'Condensed', load: () => import('@fontsource/anton/latin-400.css') },
  { id: 'bricolage', name: 'Bricolage Grotesque', note: 'Quirky', load: () => import('@fontsource-variable/bricolage-grotesque') },
  { id: 'unbounded', name: 'Unbounded', note: 'Extra wide', load: () => import('@fontsource-variable/unbounded') },
  { id: 'archivo', name: 'Archivo', note: 'Classic', load: () => import('@fontsource-variable/archivo') },
];

export const BODY_FONTS = [
  { id: 'instrument-sans', name: 'Instrument Sans', note: 'Default', load: () => import('@fontsource-variable/instrument-sans') },
  { id: 'inter', name: 'Inter', note: 'Neutral', load: () => import('@fontsource-variable/inter') },
  { id: 'dm-sans', name: 'DM Sans', note: 'Geometric', load: () => import('@fontsource-variable/dm-sans') },
  { id: 'source-serif', name: 'Source Serif 4', note: 'Serif', load: () => import('@fontsource-variable/source-serif-4') },
];

export const MONO_FONTS = [
  { id: 'jetbrains-mono', name: 'JetBrains Mono', note: 'Default', load: () => import('@fontsource-variable/jetbrains-mono') },
  {
    id: 'space-mono',
    name: 'Space Mono',
    note: 'Quirky',
    load: () => Promise.all([import('@fontsource/space-mono/latin-400.css'), import('@fontsource/space-mono/latin-700.css')]),
  },
];

const REGISTRY = { heading: HEADING_FONTS, body: BODY_FONTS, mono: MONO_FONTS };
const inflight = new Map();

// Loads one font once (memoised). Never throws - a failed font just falls back to the
// system stack defined in the CSS variable.
export function ensureFont(kind, id) {
  const key = `${kind}:${id}`;
  if (inflight.has(key)) return inflight.get(key);
  const entry = REGISTRY[kind]?.find((f) => f.id === id);
  const p = entry ? Promise.resolve(entry.load()).catch(() => {}) : Promise.resolve();
  inflight.set(key, p);
  return p;
}

// Used when the Appearance panel opens so every option can preview in its own font.
export function preloadAllFonts() {
  Object.entries(REGISTRY).forEach(([kind, list]) => list.forEach((f) => ensureFont(kind, f.id)));
}

export const FONT_DEFAULTS = { heading: 'space-grotesk', body: 'instrument-sans', mono: 'jetbrains-mono' };
export const isValidFont = (kind, id) => !!REGISTRY[kind]?.some((f) => f.id === id);
