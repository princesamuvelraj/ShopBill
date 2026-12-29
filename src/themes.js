// id: [name, background, accent]; every other colour is worked out from these two
export const THEMES = {
  midnight: ['Midnight & Gold', '#0b1020', '#d4a84f'], black: ['Black & Gold', '#0d0d0d', '#d4af37'],
  emerald: ['Emerald', '#071a14', '#34d399'], purple: ['Royal Purple', '#140f2a', '#a78bfa'],
  coffee: ['Coffee Brown', '#1b120d', '#c8965a'], ocean: ['Ocean Blue', '#071826', '#38bdf8'],
  ruby: ['Ruby Red', '#1c0a0e', '#f43f5e'], rose: ['Rose Gold', '#1d1216', '#e8a598'],
  slate: ['Slate & Orange', '#111827', '#fb923c'], forest: ['Forest Lime', '#0e1a0c', '#a3e635'],
  teal: ['Dark Teal', '#061c1f', '#2dd4bf'], ivory: ['Ivory Light', '#faf7f0', '#0f766e'],
  snow: ['Snow Blue', '#f4f7fb', '#2563eb'], blush: ['Blush Light', '#fdf4f5', '#be185d'],
  mint: ['Mint Light', '#f1faf5', '#047857'], sand: ['Sand Light', '#f8f1e4', '#b45309'],
  custom: ['My own colours', '#101418', '#22c55e'],
};
const KEY = 'shopbill-theme';
const CUSTOM = 'shopbill-custom';
const HEX = /^#[0-9a-f]{6}$/i;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const bright = (h) => { const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

export function currentTheme() {
  const saved = localStorage.getItem(KEY);
  return Object.hasOwn(THEMES, saved) ? saved : 'midnight';
}
export function customColours() {
  const [bg, accent] = (localStorage.getItem(CUSTOM) || '').split(',');
  return HEX.test(bg) && HEX.test(accent) ? [bg, accent] : THEMES.custom.slice(1);
}
export function applyTheme(id = currentTheme(), custom) {
  if (custom) localStorage.setItem(CUSTOM, custom.join(','));
  localStorage.setItem(KEY, id);
  const [bg, accent] = id === 'custom' ? customColours() : THEMES[id].slice(1);
  const light = bright(bg) > 0.55;
  const lift = (t) => mix(bg, light ? '#000000' : '#ffffff', t);
  const vars = {
    brown: accent, 'brown-dark': mix(accent, light ? '#000000' : '#ffffff', 0.3), 'brown-light': mix(bg, accent, 0.18),
    cream: bg, glow: light ? '#ffffff' : mix(bg, accent, 0.14), card: light ? '#ffffff' : lift(0.07), panel: lift(0.04),
    line: lift(0.15), text: light ? '#1f2937' : '#eef1f8', muted: light ? '#5b6678' : '#a3adc2',
    side: light ? mix(accent, '#000000', 0.6) : mix(bg, '#000000', 0.4),
    'on-accent': bright(accent) > 0.55 ? '#14110a' : '#ffffff', 'ok-bg': light ? '#dcf5e4' : '#143524',
    green: light ? '#15803d' : '#5fd08a', red: light ? '#c62828' : '#ff7b7b',
  };
  const root = document.documentElement;
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(`--${k}`, v));
  root.style.colorScheme = light ? 'light' : 'dark';
}
