/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // ── Accent-driven monochrome ───────────────────────────────
        // The whole theme is one black + one accent. The accent is a CSS
        // variable so server owners can recolor everything from
        // Config.Theme.AccentColor. Because EVERY existing component uses
        // text-white / bg-white / border-white/[x], aliasing `white` to the
        // accent var recolors the entire UI in one stroke.
        white: 'rgb(var(--nexdev-accent-rgb, 255 255 255) / <alpha-value>)',
        // Readable foreground that sits ON an accent fill (primary buttons,
        // active pills, badges). Black for light accents, white for dark —
        // computed at runtime from the accent's luminance.
        'accent-fg': 'rgb(var(--nexdev-accent-fg, 9 9 11) / <alpha-value>)',
        accent: 'rgb(var(--nexdev-accent-rgb, 255 255 255) / <alpha-value>)',
        ox: {
          bg: '#141517',
          surface: '#1a1b1e',
          card: '#25262b',
          elevated: '#2c2e33',
          hover: '#2c2e33',
          active: '#373a40',
          // Borders / brights track the accent (a faint wash of it).
          border: '#2c2e33',
          'border-light': '#373a40',
          'border-bright': '#5c5f66',
          dim: '#5c5f66',
          muted: '#909296',
          subtle: '#c1c2c5',
          text: '#c1c2c5',
          bright: 'rgb(var(--nexdev-accent-rgb, 255 255 255) / <alpha-value>)',
          accent: 'rgb(var(--nexdev-accent-rgb, 255 255 255) / <alpha-value>)',
          'accent-dim': '#25262b',
          'accent-glow': '#373a40',
          danger: '#f87171',
          'danger-dim': '#2b1d1f',
          'danger-glow': '#6e3a3e',
          success: '#4ade80',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        ox: '8px',
        'ox-lg': '12px',
        'ox-sm': '6px',
        nexdev: '8px',
        'nexdev-lg': '12px',
        'nexdev-sm': '6px',
      },
      boxShadow: {
        panel:        '0 20px 60px rgba(0,0,0,0.65)',
        modal:        '0 20px 60px rgba(0,0,0,0.65)',
        card:         '0 1px 0 rgba(255,255,255,0.03), inset 0 1px 0 rgba(255,255,255,0.025)',
        'card-hover': '0 14px 30px -16px rgba(0,0,0,0.70), 0 0 0 1px rgb(var(--nexdev-accent-rgb,255 255 255) / 0.16), inset 0 1px 0 rgba(255,255,255,0.05)',
        'glow-accent':'0 0 28px -2px rgb(var(--nexdev-accent-rgb,255 255 255) / 0.30), 0 0 0 1px rgb(var(--nexdev-accent-rgb,255 255 255) / 0.22)',
        // Tight glow for elements sitting near an overflow-hidden edge or
        // inside a small padded container — the full glow-accent halo gets
        // visibly cut off there.
        'glow-accent-sm':'0 0 12px -3px rgb(var(--nexdev-accent-rgb,255 255 255) / 0.50), 0 0 0 1px rgb(var(--nexdev-accent-rgb,255 255 255) / 0.25)',
        'glow-danger':'0 0 32px -2px rgba(248,113,113,0.35)',
        'inset-light':'inset 0 1px 0 rgba(255,255,255,0.05)',
      },
      backgroundImage: {
        'gradient-panel': 'linear-gradient(180deg, #1a1b1e, #1a1b1e)',
        'gradient-accent': 'linear-gradient(180deg, rgb(var(--nexdev-accent-rgb,255 255 255)), rgb(var(--nexdev-accent-rgb,255 255 255)))',
        'gradient-active': 'linear-gradient(180deg, #2c2e33, #2c2e33)',
        'gradient-card-hover': 'linear-gradient(180deg, #2c2e33, #2c2e33)',
      },
      animation: {
        'fade-in':    'fade-in 0.18s ease-out',
        'slide-up':   'slide-up 0.30s cubic-bezier(0.16,1,0.3,1)',
        'scale-in':   'scale-in 0.26s cubic-bezier(0.16,1,0.3,1)',
        'glow-pulse': 'glow-pulse 2.4s ease-in-out infinite',
        'float':      'float 3s ease-in-out infinite',
      },
      keyframes: {
        'fade-in':  { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.94)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.45' },
          '50%':      { opacity: '0.9' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-4px)' },
        },
      },
      transitionTimingFunction: {
        // exposed as `ease-out-expo`
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
