export type ThemeMode = 'light' | 'dark';

export const THEME_MODES: ThemeMode[] = ['light', 'dark'];
export const DEFAULT_THEME: ThemeMode = 'light';
export const THEME_STORAGE_KEY = 'wl-theme';

export const COLORS = {
  light: {
    primary: '#FF9B51',
    primaryHover: '#F28A3D',
    primaryForeground: '#25343F',
    primarySoft: '#FFE8D6',
    background: '#EAEFEF',
    surface: '#FFFFFF',
    border: '#BFC9D1',
    foreground: '#25343F',
    muted: '#5B6B78',
    danger: '#C62828',
    dangerSoft: '#FDECEC',
    success: '#176B3A',
    successSoft: '#E3F5EA',
    warning: '#8A5300',
    warningSoft: '#FFF1D6',
    scrim: '#25343F99',
    logoTile: '#7BE0C3',
    logoGlyph: '#25343F',
    panel: '#25343F',
    panelForeground: '#EAEFEF',
    panelMuted: '#BFC9D1',
    panelCard: '#2F4250',
    panelBorder: '#3F5565',
    panelGlow: '#FF9B5133',
  },
  dark: {
    primary: '#FF9B51',
    primaryHover: '#FFAD70',
    primaryForeground: '#25343F',
    primarySoft: '#3A3F43',
    background: '#1A262E',
    surface: '#25343F',
    border: '#3A4D5B',
    foreground: '#EAEFEF',
    muted: '#BFC9D1',
    danger: '#F87171',
    dangerSoft: '#3B2326',
    success: '#4ADE80',
    successSoft: '#1F3B2B',
    warning: '#FBBF24',
    warningSoft: '#3D3217',
    scrim: '#00000099',
    logoTile: '#7BE0C3',
    logoGlyph: '#25343F',
    panel: '#101B22',
    panelForeground: '#EAEFEF',
    panelMuted: '#BFC9D1',
    panelCard: '#1A2830',
    panelBorder: '#2A3B47',
    panelGlow: '#FF9B5126',
  },
} as const;

export const FONTS = {
  sans: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, sans-serif",
} as const;

export const FONT_SIZES = {
  xs: '0.75rem',
  sm: '0.875rem',
  base: '1rem',
  lg: '1.125rem',
  xl: '1.25rem',
  '2xl': '1.5rem',
  '3xl': '1.875rem',
} as const;
