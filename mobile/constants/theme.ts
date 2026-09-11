export const LIGHT_COLORS = {
  primary: '#16a34a',
  primaryDark: '#15803d',
  primaryLight: '#86efac',
  background: '#f8faf9',
  surface: '#ffffff',
  text: '#0f172a',
  textSecondary: '#64748b',
  border: '#e2e8f0',
  success: '#16a34a',
  warning: '#f59e0b',
  error: '#dc2626',
};

export const DARK_COLORS = {
  primary: '#22c55e',
  primaryDark: '#16a34a',
  primaryLight: '#4ade80',
  background: '#0f172a',
  surface: '#1e293b',
  text: '#f1f5f9',
  textSecondary: '#94a3b8',
  border: '#334155',
  success: '#22c55e',
  warning: '#fbbf24',
  error: '#f87171',
};

export type ThemeColors = typeof LIGHT_COLORS;

// Backwards-compatible default export (light palette). Prefer `useTheme().colors`
// inside components so styling reacts to the active color scheme.
export const colors = LIGHT_COLORS;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, full: 999 };

export const SPORT_ICONS: Record<string, string> = {
  Football: '⚽',
  Basketball: '🏀',
  Tennis: '🎾',
  Padel: '🎾',
  Running: '🏃',
  Swimming: '🏊',
  Cycling: '🚴',
  Volleyball: '🏐',
  Gym: '🏋️',
  Yoga: '🧘',
  'Martial Arts': '🥋',
  Other: '🏅',
};

export const SPORTS = Object.keys(SPORT_ICONS);
