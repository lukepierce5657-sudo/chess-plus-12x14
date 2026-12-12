export function register(defs, __r) {
  defs["apps/web/src/ui-lib.js"] = function () {
const { PRESETS, applyTheme, validateTheme } = __r("apps/web/src/themes.js");
function makeH(doc) {
  return function h(tag, props = {}, ...kids) {
    const e = doc.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
      else if (k === 'on') for (const [ev, fn] of Object.entries(v)) e.addEventListener(ev, fn);
      else if (k === 'style') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
      else e.setAttribute(k, v === true ? '' : String(v));
    }
    for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) e.appendChild(typeof kid === 'string' ? doc.createTextNode(kid) : kid);
    return e;
  };
}
class Store {
  constructor(ls) { this.ls = ls; this.mem = new Map(); }
  get(k, d = null) { try { const v = this.ls ? this.ls.getItem(k) : this.mem.get(k); return v === null || v === undefined ? d : JSON.parse(v); } catch { return d; } }
  set(k, v) { try { const s = JSON.stringify(v); if (this.ls) this.ls.setItem(k, s); else this.mem.set(k, s); } catch {} }
  del(k) { try { if (this.ls) this.ls.removeItem(k); else this.mem.delete(k); } catch {} }
}
const DEFAULT_SETTINGS = { themeId: 'emerald', customThemes: [], anim: 'normal', sound: true, volume: 0.5, tips: true, coords: true, confirmMove: false, autoFlip: false, passInterstitial: false, style: 'default', pieceScale: 1, hintLevel: 'destination', aiDelayMs: 0, coordScale: 1, seenTips: {} };
function loadSettings(store) {
  const s = { ...DEFAULT_SETTINGS, ...(store.get('cp.settings', {}) || {}) };
  s.customThemes = (s.customThemes || []).filter((t) => validateTheme(t).length === 0);
  if (!['gentle', 'destination', 'full'].includes(s.hintLevel)) s.hintLevel = DEFAULT_SETTINGS.hintLevel;
  s.aiDelayMs = Number.isFinite(+s.aiDelayMs) ? Math.max(0, Math.min(2000, +s.aiDelayMs)) : DEFAULT_SETTINGS.aiDelayMs;
  s.coordScale = Number.isFinite(+s.coordScale) ? Math.max(0.8, Math.min(1.4, +s.coordScale)) : DEFAULT_SETTINGS.coordScale;
  return s;
}
const saveSettings = (store, s) => store.set('cp.settings', s);
function currentTheme(s) { const t = [...PRESETS, ...s.customThemes].find((x) => x.id === s.themeId) || PRESETS[0]; return { ...t, pieceScale: s.pieceScale ?? t.pieceScale, highlightStyle: s.style && s.style !== 'default' ? s.style : t.highlightStyle, showCoordinates: s.coords, coordScale: s.coordScale }; }
function applyAll(rootEl, s) { const t = currentTheme(s); applyTheme(rootEl, t); rootEl.style.setProperty('--coordFont', Math.round(27 * (s.coordScale || 1)) + 'px'); rootEl.setAttribute('data-anim', s.anim); return t; }
/** Original, short synthesized effects (no audio files). */
class Sound {
  constructor(win, settings) { this.win = win; this.s = settings; this.ctx = null; }
  play(kind) {
    if (!this.s.sound || !this.win) return; const AC = this.win.AudioContext || this.win.webkitAudioContext; if (!AC) return;
    try { this.ctx = this.ctx || new AC(); const c = this.ctx, now = c.currentTime;
      const notes = { move: [[330, 0.05]], capture: [[220, 0.05], [165, 0.08]], special: [[392, 0.05], [523, 0.07]], check: [[440, 0.06], [440, 0.06]], end: [[392, 0.12], [330, 0.12], [262, 0.2]], error: [[150, 0.1]] }[kind] || [[300, 0.05]];
      let tt = now; for (const [f, d] of notes) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.15 * this.s.volume), tt + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, tt + d); o.connect(g); g.connect(c.destination); o.start(tt); o.stop(tt + d + 0.02); tt += d; } } catch {}
  }
}
function download(doc, win, name, text, type = 'text/plain') { try { const url = win.URL.createObjectURL(new win.Blob([text], { type })); const a = doc.createElement('a'); a.href = url; a.download = name; doc.body.appendChild(a); a.click(); doc.body.removeChild(a); setTimeout(() => win.URL.revokeObjectURL(url), 1000); } catch {} }

return Object.assign({}, { "makeH": makeH, "Store": Store, "loadSettings": loadSettings, "currentTheme": currentTheme, "applyAll": applyAll, "Sound": Sound, "download": download, "DEFAULT_SETTINGS": DEFAULT_SETTINGS, "saveSettings": saveSettings });
  };
}
