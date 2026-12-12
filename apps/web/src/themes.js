export function register(defs, __r) {
  defs["apps/web/src/themes.js"] = function () {
// Theme schema (frozen): { id, name, version, colors:{token:'#rrggbb'}, showCoordinates, highlightStyle:'fill'|'dot'|'ring', pieceScale }
const TOKENS = ['lightSquare', 'darkSquare', 'boardBorder', 'coordinateText', 'selected', 'legalMove', 'legalCapture', 'specialMove', 'lastMove', 'check', 'threat', 'appBackground', 'panelBackground', 'pieceWhite', 'pieceBlack', 'pieceOutline'];
const THEME_VERSION = 1;
const hexRe = /^#[0-9a-fA-F]{6}$/;
const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (r) => '#' + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function luminance(hex) { const c = toRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function contrast(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
const mixHex = (a, b, t) => { const A = toRgb(a), B = toRgb(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
function hsl(h, s, l) { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return toHex([f(0) * 255, f(8) * 255, f(4) * 255]); }
/** Push a color toward black or white until it reaches `min` contrast against every reference color. */
function ensureContrast(color, refs, min) {
  const pass = (c) => refs.every((r) => contrast(c, r) >= min);
  if (pass(color)) return color;
  for (const target of ['#000000', '#ffffff']) for (let t = 0.05; t <= 1.001; t += 0.05) { const c = mixHex(color, target, t); if (pass(c)) return c; }
  return color;
}
function make(id, name, o) {
  const sq = [o.light, o.dark], hue = o.hues;
  const hl = (k, s, l) => ensureContrast(hsl(hue[k], s, l), sq, 3);
  return { id, name, version: THEME_VERSION, showCoordinates: true, highlightStyle: o.style || 'ring', pieceScale: 1, builtin: true, colors: {
    lightSquare: o.light, darkSquare: o.dark, boardBorder: o.border, coordinateText: ensureContrast(o.coord || '#ffffff', [o.border], 4.5),
    selected: hl('selected', 85, 45), legalMove: hl('legalMove', 80, 38), legalCapture: hl('legalCapture', 80, 40), specialMove: hl('specialMove', 70, 42), lastMove: hl('lastMove', 85, 45), check: hl('check', 90, 42), threat: hl('threat', 85, 40),
    appBackground: o.app, panelBackground: o.panel, pieceWhite: o.pw || '#ffffff', pieceBlack: o.pb || '#1c1c24', pieceOutline: o.outline || '#2a2a33' } };
}
const H = { selected: 215, legalMove: 140, legalCapture: 2, specialMove: 280, lastMove: 35, check: 340, threat: 45 };
const CB = { selected: 212, legalMove: 212, legalCapture: 28, specialMove: 28, lastMove: 212, check: 28, threat: 28 };
const PRESETS = [
  make('emerald', 'Emerald (green board)', { light: '#eeeed2', dark: '#769656', border: '#262522', app: '#3a3a3a', panel: '#2b2b2b', pw: '#fbfbf6', pb: '#33343a', outline: '#16161a', coord: '#d9d9d9', hues: H }),
  make('graphite', 'Graphite (grey board)', { light: '#dcdcdc', dark: '#8d8d8d', border: '#232323', app: '#3a3a3a', panel: '#2b2b2b', pw: '#ffffff', pb: '#2b2b30', outline: '#141416', coord: '#d9d9d9', hues: H }),
  make('classic', 'Classic', { light: '#ecdcb8', dark: '#b08a62', border: '#3b2f25', app: '#f3ede2', panel: '#fffaf0', hues: H }),
  make('slate', 'Slate', { light: '#dfe4ea', dark: '#7d8da1', border: '#2c3542', app: '#eef1f5', panel: '#ffffff', hues: H }),
  make('midnight', 'Midnight', { light: '#4a5578', dark: '#252d4a', border: '#0e1224', app: '#0b0f1e', panel: '#161c33', pw: '#f2f4ff', pb: '#10131f', outline: '#9aa7d6', hues: H }),
  make('sandstone', 'Sandstone', { light: '#f1e4c8', dark: '#c9a66b', border: '#5a4426', app: '#faf3e3', panel: '#fffdf6', hues: H }),
  make('ice', 'Ice', { light: '#e6f3fb', dark: '#8fb8d6', border: '#25465e', app: '#f2f9fd', panel: '#ffffff', hues: H }),
  make('hc-light', 'High-Contrast Light', { light: '#ffffff', dark: '#8c8c8c', border: '#000000', app: '#ffffff', panel: '#ffffff', pw: '#ffffff', pb: '#000000', outline: '#000000', coord: '#ffffff', hues: H }),
  make('hc-dark', 'High-Contrast Dark', { light: '#6e6e6e', dark: '#1a1a1a', border: '#000000', app: '#000000', panel: '#0d0d0d', pw: '#ffffff', pb: '#000000', outline: '#ffffff', hues: H }),
  make('colorblind', 'Color-blind safe', { light: '#f5efe3', dark: '#9ab3cf', border: '#1f2d3d', app: '#f7f4ee', panel: '#ffffff', hues: CB, style: 'ring', pw: '#fff4d6', pb: '#12263d', outline: '#1f2d3d' }),
];
function validateTheme(t) {
  const errs = []; if (!t || typeof t !== 'object') return ['not an object'];
  if (typeof t.id !== 'string' || !/^[\w-]{1,40}$/.test(t.id)) errs.push('id'); if (typeof t.name !== 'string' || !t.name || t.name.length > 40) errs.push('name');
  if (!t.colors || typeof t.colors !== 'object') errs.push('colors'); else for (const k of TOKENS) if (!hexRe.test(t.colors[k] || '')) errs.push('color:' + k);
  if (typeof t.showCoordinates !== 'boolean') errs.push('showCoordinates'); if (!['fill', 'dot', 'ring'].includes(t.highlightStyle)) errs.push('highlightStyle');
  if (!(t.pieceScale >= 0.6 && t.pieceScale <= 1.2)) errs.push('pieceScale'); return errs;
}
/** Contrast checks (Section 9.5): highlights vs squares >=3, pieces visible on squares >=3 (fill or outline), text >=4.5. */
function contrastReport(t) {
  const c = t.colors, out = [], sq = [['light', c.lightSquare], ['dark', c.darkSquare]];
  for (const k of ['selected', 'legalMove', 'legalCapture', 'specialMove', 'lastMove', 'check', 'threat']) for (const [n, s] of sq) out.push({ pair: `${k} on ${n} square`, ratio: contrast(c[k], s), min: 3 });
  for (const k of ['pieceWhite', 'pieceBlack']) for (const [n, s] of sq) out.push({ pair: `${k} on ${n} square`, ratio: Math.max(contrast(c[k], s), contrast(c.pieceOutline, s)), min: 3 });
  out.push({ pair: 'coordinates on border', ratio: contrast(c.coordinateText, c.boardBorder), min: 4.5 });
  return out.map((r) => ({ ...r, ok: r.ratio >= r.min }));
}
const failing = (t) => contrastReport(t).filter((r) => !r.ok);
function applyTheme(rootEl, t) {
  for (const k of TOKENS) rootEl.style.setProperty('--' + k, t.colors[k]); rootEl.style.setProperty('--pieceScale', String(t.pieceScale));
  rootEl.style.setProperty('--coordFont', Math.round(27 * (t.coordScale || 1)) + 'px');
  const dark = (hex) => luminance(hex) < 0.35; const set = (k, v) => rootEl.style.setProperty(k, v);
  set('--text', dark(t.colors.appBackground) ? '#ececec' : '#1b1b1f'); set('--muted', dark(t.colors.appBackground) ? '#a8a8a8' : '#555555');
  set('--panelText', dark(t.colors.panelBackground) ? '#ececec' : '#1b1b1f'); set('--panelMuted', dark(t.colors.panelBackground) ? '#a8a8a8' : '#555555');
  set('--accent', dark(t.colors.appBackground) ? '#81b64c' : '#2e7d32'); set('--accentText', dark(t.colors.appBackground) ? '#10200a' : '#ffffff');
}
function exportTheme(t) { const { builtin, ...rest } = t; return JSON.stringify(rest, null, 2); }
function importTheme(text) { let t; try { t = JSON.parse(text); } catch { throw new Error('Not valid JSON'); } const e = validateTheme(t); if (e.length) throw new Error('Invalid theme: ' + e.join(', ')); const { builtin, ...rest } = t; return { ...rest, id: 'custom-' + rest.id.replace(/^custom-/, '') }; }
function duplicateTheme(t, name) { return { ...JSON.parse(JSON.stringify(t)), id: 'custom-' + Math.random().toString(36).slice(2, 8), name: name || t.name + ' copy', builtin: false }; }

return Object.assign({}, { "luminance": luminance, "contrast": contrast, "hsl": hsl, "ensureContrast": ensureContrast, "validateTheme": validateTheme, "contrastReport": contrastReport, "applyTheme": applyTheme, "exportTheme": exportTheme, "importTheme": importTheme, "duplicateTheme": duplicateTheme, "TOKENS": TOKENS, "THEME_VERSION": THEME_VERSION, "mixHex": mixHex, "PRESETS": PRESETS, "failing": failing });
  };
}
