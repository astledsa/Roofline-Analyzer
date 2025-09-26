import type { Config } from 'tailwindcss'

const config: Config = {
  theme: {
    extend: {
      colors: {
        background: '#0f172a',
        foreground: '#f8fafc',
        surface: '#13213a',
        accent: {
          DEFAULT: '#2563eb',
          foreground: '#ffffff',
        },
        muted: {
          DEFAULT: 'rgba(148, 163, 184, 0.14)',
          foreground: '#94a3b8',
        },
      },
      boxShadow: {
        focus: '0 0 0 4px rgba(37, 99, 235, 0.35)',
      },
    },
    borderRadius: {
      none: '0',
      sm: '0.125rem',
      DEFAULT: '0.25rem',
      md: '0.25rem',
      lg: '0.3rem',
      xl: '0.4rem',
      full: '0.75rem',
    },
  },
}

export default config
