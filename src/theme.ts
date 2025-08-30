import { ThemeTokens } from './types';

export const defaultTheme: Required<ThemeTokens> = {
  colors: {
    primary: '#6a8eee',
    primaryText: '#ffffff',
    text: '#0f172a',
    muted: '#64748b',
    bg: '#ffffff',
    indicatorActive: '#6a8eee',
    indicatorInactive: '#cbd5e1',
    error: '#ef4444',
  },
  spacing: { xs: 6, sm: 8, md: 12, lg: 16 },
  radii: { sm: 8, md: 12, lg: 16 },
  typography: { title: 22, body: 16, button: 16 },
};
