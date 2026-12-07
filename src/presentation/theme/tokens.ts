/** Design tokens from the team's UI design (A01 section 7.2, version 1.5). */
export const color = {
  background: '#000000',
  surface: '#0A0A0A',
  container: '#141414',
  containerHigh: '#1F1F1F',
  containerHighest: '#2A2A2A',
  onSurface: '#FFFFFF',
  onSurfaceVariant: '#A3A3A3',
  disabled: '#6B6B6B',
  inverse: '#000000',
  outline: '#737373', // 3.5:1 on the lightest surface (A01 section 7.2)
  outlineVariant: '#333333',
  primary: '#A78BFA',
  onPrimary: '#1E1048',
  primaryContainer: '#7C3AED',
  onPrimaryContainer: '#FFFFFF',
  error: '#FFB4AB',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',
  success: '#7DDC9A',
  warning: '#FFD27A',
  offline: '#2A2A2A',
} as const;

/** Spacing scale: 4, 8, 12, 16, 24, 32, 48 (A01 table 7.3). */
export const space = { text: 4, tight: 8, grid: 12, group: 16, margin: 16, area: 24, top: 32, empty: 48 } as const;
export const radius = { small: 8, medium: 12, large: 16, xl: 28, full: 999 } as const;

export const font = {
  regular: 'BeVietnamPro_400Regular',
  medium: 'BeVietnamPro_500Medium',
  semibold: 'BeVietnamPro_600SemiBold',
  bold: 'BeVietnamPro_700Bold',
};

type T = { fontFamily: string; fontSize: number; lineHeight: number };
const t = (fontFamily: string, fontSize: number, lineHeight: number): T => ({ fontFamily, fontSize, lineHeight });

export const type = {
  displaySmall: t(font.bold, 36, 44),
  headlineMedium: t(font.bold, 28, 36),
  headlineSmall: t(font.semibold, 24, 32),
  titleLarge: t(font.semibold, 22, 28),
  titleMedium: t(font.semibold, 16, 24),
  titleSmall: t(font.semibold, 14, 20),
  bodyLarge: t(font.regular, 16, 24),
  bodyMedium: t(font.regular, 14, 20),
  bodySmall: t(font.regular, 12, 16),
  labelLarge: t(font.medium, 14, 20),
  labelMedium: t(font.medium, 12, 16),
  labelSmall: t(font.medium, 11, 16),
};

/** Minimum touch target (NFR-ACC-01). */
export const TOUCH = 48;

/** Mood tint on dark surfaces: 24% of the accent over the container colour. */
export const tint = (hex: string, alpha = 0.24) => {
  const a = Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
};

/** Bottom padding for lists so the mini-player never covers the last row. */
export const MINI_PLAYER_SPACE = 88;
