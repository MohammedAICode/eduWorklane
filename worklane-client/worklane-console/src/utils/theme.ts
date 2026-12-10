import {
  COLORS,
  DEFAULT_THEME,
  FONT_SIZES,
  FONTS,
  THEME_MODES,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from '../constants/theme';

const toKebab = (key: string): string => key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const setVariables = (root: HTMLElement, group: string, values: Record<string, string>): void => {
  for (const [key, value] of Object.entries(values)) {
    root.style.setProperty(`--wl-${group}-${toKebab(key)}`, value);
  }
};

export const applyTheme = (mode: ThemeMode, root: HTMLElement = document.documentElement): void => {
  setVariables(root, 'color', COLORS[mode]);
  setVariables(root, 'font', FONTS);
  setVariables(root, 'font-size', FONT_SIZES);
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
};

export const getInitialTheme = (): ThemeMode => {
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (THEME_MODES.includes(stored as ThemeMode)) return stored as ThemeMode;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : DEFAULT_THEME;
};

export const storeTheme = (mode: ThemeMode): void => {
  window.localStorage.setItem(THEME_STORAGE_KEY, mode);
};
