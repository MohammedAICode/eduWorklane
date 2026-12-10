import { describe, expect, it } from 'vitest';
import { COLORS } from '../../src/constants/theme';

const channel = (value: number): number => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

const pairs: [string, string][] = [
  ['foreground', 'background'],
  ['foreground', 'surface'],
  ['muted', 'surface'],
  ['muted', 'background'],
  ['primaryForeground', 'primary'],
  ['danger', 'dangerSoft'],
  ['success', 'successSoft'],
  ['warning', 'warningSoft'],
  ['foreground', 'primarySoft'],
  ['logoGlyph', 'logoTile'],
  ['panelForeground', 'panelCard'],
  ['panelMuted', 'panelCard'],
  ['logoTile', 'panelCard'],
];

describe('theme contrast', () => {
  for (const mode of ['light', 'dark'] as const) {
    it.each(pairs)(`${mode}: %s on %s is at least 4.5:1`, (fg, bg) => {
      const set = COLORS[mode] as Record<string, string>;
      expect(contrast(set[fg]!, set[bg]!)).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('defines the same keys in both modes', () => {
    expect(Object.keys(COLORS.dark)).toEqual(Object.keys(COLORS.light));
  });
});
