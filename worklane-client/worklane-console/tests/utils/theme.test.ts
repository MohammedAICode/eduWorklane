import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  COLORS,
  FONT_SIZES,
  FONTS,
  THEME_MODES,
  THEME_STORAGE_KEY,
} from '../../src/constants/theme';
import { applyTheme, getInitialTheme, storeTheme } from '../../src/utils/theme';

const kebab = (key: string) => key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

describe('applyTheme', () => {
  it('writes the light colors, fonts and font sizes as CSS variables', () => {
    const root = document.createElement('div');
    applyTheme('light', root);
    expect(root.style.getPropertyValue('--wl-color-primary')).toBe(COLORS.light.primary);
    expect(root.style.getPropertyValue('--wl-color-background')).toBe(COLORS.light.background);
    expect(root.style.getPropertyValue('--wl-font-sans')).toBe(FONTS.sans);
    expect(root.style.getPropertyValue('--wl-font-size-2xl')).toBe(FONT_SIZES['2xl']);
    expect(root.dataset.theme).toBe('light');
  });

  it('switches every color when the mode changes', () => {
    const root = document.createElement('div');
    applyTheme('light', root);
    applyTheme('dark', root);
    expect(root.style.getPropertyValue('--wl-color-background')).toBe(COLORS.dark.background);
    expect(root.style.getPropertyValue('--wl-color-foreground')).toBe(COLORS.dark.foreground);
    expect(root.dataset.theme).toBe('dark');
    expect(root.style.colorScheme).toBe('dark');
  });

  it('defaults to the document root', () => {
    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});

describe('theme constants', () => {
  it('defines the same color keys in light and dark', () => {
    expect(Object.keys(COLORS.dark).sort()).toEqual(Object.keys(COLORS.light).sort());
  });

  it('uses Inter as the font family', () => {
    expect(FONTS.sans).toContain('Inter');
  });

  it('is mapped in index.css so Tailwind utilities use every constant', () => {
    const css = readFileSync('src/index.css', 'utf8');
    const names = [
      ...Object.keys(COLORS.light).map((key) => `--wl-color-${kebab(key)}`),
      ...Object.keys(FONTS).map((key) => `--wl-font-${kebab(key)}`),
      ...Object.keys(FONT_SIZES).map((key) => `--wl-font-size-${kebab(key)}`),
    ];
    for (const name of names) {
      expect(css, name).toContain(`var(${name})`);
    }
  });
});

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
};

describe.each(THEME_MODES)('%s palette contrast', (mode) => {
  const colors = COLORS[mode];

  it.each([
    ['foreground', 'background'],
    ['foreground', 'surface'],
    ['muted', 'background'],
    ['muted', 'surface'],
    ['primaryForeground', 'primary'],
    ['primaryForeground', 'primaryHover'],
    ['danger', 'dangerSoft'],
    ['logoGlyph', 'logoTile'],
    ['panelForeground', 'panel'],
    ['panelMuted', 'panel'],
    ['panelForeground', 'panelCard'],
    ['panelMuted', 'panelCard'],
  ] as const)('%s on %s is readable (4.5:1)', (foreground, background) => {
    expect(contrast(colors[foreground], colors[background])).toBeGreaterThanOrEqual(4.5);
  });
});

describe('getInitialTheme and storeTheme', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
  });

  it('uses the stored choice first', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(getInitialTheme()).toBe('dark');
  });

  it('ignores an invalid stored value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    expect(getInitialTheme()).toBe('light');
  });

  it('follows the system preference when nothing is stored', () => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes('dark'),
    })) as unknown as typeof window.matchMedia;
    expect(getInitialTheme()).toBe('dark');
  });

  it('falls back to light when matchMedia is unavailable', () => {
    expect(getInitialTheme()).toBe('light');
  });

  it('stores the chosen mode', () => {
    storeTheme('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});
