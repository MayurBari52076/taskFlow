import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  THEMES, DEFAULT_DARK_THEME, DEFAULT_LIGHT_THEME, themeMode, isValidTheme,
} from '../appearance/themes.js';
import { ensureFont, FONT_DEFAULTS, isValidFont } from '../appearance/fonts.js';

const STORAGE_KEY = 'tf-appearance';
const LEGACY_KEY = 'theme'; // old light/dark toggle - migrated once

export const SCALES = [90, 100, 115, 130];

const BASE_DEFAULTS = {
  heading: FONT_DEFAULTS.heading,
  body: FONT_DEFAULTS.body,
  mono: FONT_DEFAULTS.mono,
  density: 'comfortable',
  reduceMotion: false,
  scale: 100,
};

// Mirrors the inline pre-paint script in index.html (keep the two in sync).
function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function resolveInitialTheme(stored) {
  if (stored && isValidTheme(stored.theme)) return stored.theme;
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy === 'light') return DEFAULT_LIGHT_THEME;
    if (legacy === 'dark') return DEFAULT_DARK_THEME;
  } catch { /* ignore */ }
  const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
  return prefersLight ? DEFAULT_LIGHT_THEME : DEFAULT_DARK_THEME;
}

function initialState() {
  const stored = readStored() || {};
  return {
    theme: resolveInitialTheme(stored),
    heading: isValidFont('heading', stored.heading) ? stored.heading : BASE_DEFAULTS.heading,
    body: isValidFont('body', stored.body) ? stored.body : BASE_DEFAULTS.body,
    mono: isValidFont('mono', stored.mono) ? stored.mono : BASE_DEFAULTS.mono,
    density: stored.density === 'compact' ? 'compact' : 'comfortable',
    reduceMotion: !!stored.reduceMotion,
    scale: SCALES.includes(stored.scale) ? stored.scale : 100,
  };
}

// Writes the state onto <html> so CSS variables switch instantly.
function applyToDom(s) {
  const el = document.documentElement;
  el.setAttribute('data-theme', s.theme);
  el.setAttribute('data-hfont', s.heading);
  el.setAttribute('data-bfont', s.body);
  el.setAttribute('data-mfont', s.mono);
  el.setAttribute('data-density', s.density);
  el.setAttribute('data-motion', s.reduceMotion ? 'reduce' : 'full');
  el.setAttribute('data-scale', String(s.scale));
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [state, setState] = useState(initialState);

  // Make sure the DOM matches state on mount (the index.html script normally did it already).
  useEffect(() => {
    applyToDom(state);
    ensureFont('heading', state.heading);
    ensureFont('body', state.body);
    ensureFont('mono', state.mono);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply to the DOM synchronously (not in an effect) so anything that reads CSS variables
  // during the same render - e.g. Chart.js colours - sees the new values immediately.
  const update = useCallback((patch) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      applyToDom(next);
      ensureFont('heading', next.heading);
      ensureFont('body', next.body);
      ensureFont('mono', next.mono);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    // "Defaults" = system-preference theme + default fonts/density/scale/motion.
    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
    const next = { ...BASE_DEFAULTS, theme: prefersLight ? DEFAULT_LIGHT_THEME : DEFAULT_DARK_THEME };
    applyToDom(next);
    ensureFont('heading', next.heading);
    ensureFont('body', next.body);
    ensureFont('mono', next.mono);
    setState(next);
  }, []);

  const setTheme = useCallback((theme) => { if (isValidTheme(theme)) update({ theme }); }, [update]);

  // Backwards-compatible light/dark toggle (the old Settings switch used this).
  const toggleTheme = useCallback(() => {
    update({ theme: themeMode(state.theme) === 'dark' ? DEFAULT_LIGHT_THEME : DEFAULT_DARK_THEME });
  }, [state.theme, update]);

  const value = useMemo(
    () => ({ ...state, mode: themeMode(state.theme), themes: THEMES, setTheme, toggleTheme, update, reset }),
    [state, setTheme, toggleTheme, update, reset]
  );

  return (
    <ThemeContext.Provider value={value}>
      <MotionConfig reducedMotion={state.reduceMotion ? 'always' : 'user'}>{children}</MotionConfig>
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
