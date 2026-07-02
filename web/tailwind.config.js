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
        white: 'rgb(var(--nex-accent-rgb, 255 255 255) / <alpha-value>)',
        // Readable foreground that sits ON an accent fill (primary buttons,
        // active pills, badges). Black for light accents, white for dark —
        // computed at runtime from the accent's luminance.
        'accent-fg': 'rgb(var(--nex-accent-fg, 9 9 11) / <alpha-value>)',
        accent: 'rgb(var(--nex-accent-rgb, 255 255 255) / <alpha-value>)',
        ox: {
          bg: '#09090b',
          surface: '#0f0f11',
          card: '#141416',
          elevated: '#1a1a1d',
          hover: '#1f1f23',
          active: '#27272b',
          // Borders / brights track the accent (a faint wash of it).
          border: 'rgb(var(--nex-accent-rgb, 255 255 255) / 0.07)',
          'border-light': 'rgb(var(--nex-accent-rgb, 255 255 255) / 0.12)',
          'border-bright': 'rgb(var(--nex-accent-rgb, 255 255 255) / 0.18)',
          dim: '#85858f',
          muted: '#a9a9b3',
          subtle: '#cbcbd3',
          text: '#e4e4e7',
          bright: 'rgb(var(--nex-accent-rgb, 255 255 255) / <alpha-value>)',
          accent: 'rgb(var(--nex-accent-rgb, 255 255 255) / <alpha-value>)',
          'accent-dim': 'rgb(var(--nex-accent-rgb, 255 255 255) / 0.08)',
          'accent-glow': 'rgb(var(--nex-accent-rgb, 255 255 255) / 0.22)',
          danger: '#f87171',
          'danger-dim': 'rgba(248,113,113,0.14)',
          'danger-glow': 'rgba(248,113,113,0.30)',
          success: '#4ade80',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        // Legacy `ox` radii kept (used everywhere) + matching `nex` aliases.
        ox: '10px',
        'ox-lg': '14px',
        'ox-sm': '6px',
        nex: '10px',
        'nex-lg': '14px',
        'nex-sm': '6px',
      },
      boxShadow: {
        panel:        '0 40px 80px -20px rgba(0,0,0,0.90), 0 0 0 1px rgb(var(--nex-accent-rgb,255 255 255) / 0.07), inset 0 1px 0 rgb(var(--nex-accent-rgb,255 255 255) / 0.05)',
        modal:        '0 30px 60px -12px rgba(0,0,0,0.85), 0 0 0 1px rgb(var(--nex-accent-rgb,255 255 255) / 0.10), inset 0 1px 0 rgb(var(--nex-accent-rgb,255 255 255) / 0.05)',
        card:         '0 1px 0 rgba(255,255,255,0.03), inset 0 1px 0 rgba(255,255,255,0.025)',
        'card-hover': '0 14px 30px -16px rgba(0,0,0,0.70), 0 0 0 1px rgb(var(--nex-accent-rgb,255 255 255) / 0.16), inset 0 1px 0 rgba(255,255,255,0.05)',
        'glow-accent':'0 0 28px -2px rgb(var(--nex-accent-rgb,255 255 255) / 0.30), 0 0 0 1px rgb(var(--nex-accent-rgb,255 255 255) / 0.22)',
        // Tight glow for elements sitting near an overflow-hidden edge or
        // inside a small padded container — the full glow-accent halo gets
        // visibly cut off there.
        'glow-accent-sm':'0 0 12px -3px rgb(var(--nex-accent-rgb,255 255 255) / 0.50), 0 0 0 1px rgb(var(--nex-accent-rgb,255 255 255) / 0.25)',
        'glow-danger':'0 0 32px -2px rgba(248,113,113,0.35)',
        'inset-light':'inset 0 1px 0 rgba(255,255,255,0.05)',
      },
      backgroundImage: {
        'gradient-panel': 'linear-gradient(135deg, #14141a 0%, #0d0d10 100%)',
        'gradient-accent': 'linear-gradient(135deg, rgb(var(--nex-accent-rgb,255 255 255)) 0%, rgb(var(--nex-accent-rgb,255 255 255) / 0.82) 100%)',
        'gradient-active': 'linear-gradient(90deg, rgb(var(--nex-accent-rgb,255 255 255) / 0.10) 0%, rgb(var(--nex-accent-rgb,255 255 255) / 0.02) 100%)',
        'gradient-card-hover': 'linear-gradient(135deg, #1c1c22 0%, #15151a 100%)',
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
