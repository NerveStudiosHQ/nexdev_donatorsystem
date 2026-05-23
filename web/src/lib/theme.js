// nex_donatorsystem :: src/lib/theme.js — NEX Development | wreckzy
//
// Writes admin theme settings to CSS custom properties on :root so the
// whole UI repaints live.  Mirror of the var set defined in index.css.

const COLOR_MAP = {
  accentColor:     '--nex-accent-rgb',
  bgColor:         '--nex-bg-rgb',
  textColor:       '--nex-text-rgb',
  errorColor:      '--nex-error-rgb',
  cardBorderColor: '--nex-card-border-rgb',
};

const DEFAULT_TRIPLES = {
  '--nex-accent-rgb':      '171 254 8',
  '--nex-bg-rgb':          '13 13 13',
  '--nex-text-rgb':        '255 255 255',
  '--nex-error-rgb':       '255 107 107',
  '--nex-card-border-rgb': '175 175 175',
};

const DEFAULT_OPACITY = '0.03';
const DEFAULT_RADIUS  = '10px';

export function hexToRgbTriple(hex) {
  if (typeof hex !== 'string') return null;
  let h = hex.trim().replace(/^#/, '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length === 8) h = h.substring(0, 6); // strip alpha
  if (h.length !== 6 || /[^0-9a-fA-F]/.test(h)) return null;
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
  return `${r} ${g} ${b}`;
}

export function applyTheme(settings) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement.style;

  // Colour fields → RGB-triple vars (with sane fallbacks if user blanks one out)
  Object.entries(COLOR_MAP).forEach(([key, cssVar]) => {
    const rgb = hexToRgbTriple(settings && settings[key]);
    root.setProperty(cssVar, rgb || DEFAULT_TRIPLES[cssVar]);
  });

  // Card surface opacity (0 - 0.3)
  const op = settings && settings.cardBgOpacity;
  root.setProperty('--nex-card-bg-opacity', op !== undefined && op !== null && op !== '' ? String(op) : DEFAULT_OPACITY);

  // Card corner radius
  const r = settings && settings.cardBorderRadius;
  root.setProperty('--nex-card-radius', r !== undefined && r !== null && r !== '' ? `${parseInt(r, 10) || 0}px` : DEFAULT_RADIUS);
}

export function resetTheme() {
  applyTheme({});
}
