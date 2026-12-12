export function register(defs, __r) {
  defs["apps/web/src/settings-view.js"] = function () {
const E = __r("packages/engine/src/index.js");
const { t } = __r("apps/web/src/strings.js");
const { BoardView } = __r("apps/web/src/board.js");
const { PRESETS, TOKENS, contrastReport, duplicateTheme, exportTheme, importTheme, validateTheme } = __r("apps/web/src/themes.js");
const { download } = __r("apps/web/src/ui-lib.js");
function settingsView(ctx, { onExit }) {
  const { h, doc, win } = ctx, S = ctx.settings; const root = h('div', { class: 'settings' }); const content = h('div', { class: 'settings-body' });
  const all = () => [...PRESETS, ...S.customThemes]; const cur = () => all().find((x) => x.id === S.themeId) || PRESETS[0];
  const bv = new BoardView(doc, { onSquare: () => {} }); const st0 = E.newGame();
  const preview = () => { const sample = [{ sq: E.sqFromName('e4'), type: 'move' }, { sq: E.sqFromName('f5'), type: 'capture' }, { sq: E.sqFromName('g4'), type: 'strike' }, { sq: E.sqFromName('h4'), type: 'swap' }, { sq: E.sqFromName('i4'), type: 'load' }, { sq: E.sqFromName('j4'), type: 'unload' }, { sq: E.sqFromName('k4'), type: 'launch' }, { sq: E.sqFromName('c4'), type: 'castle' }];
    bv.render({ state: st0, flipped: false, coords: S.coords, style: ctx.theme().highlightStyle, sel: E.sqFromName('d4'), marks: sample, last: { from: E.sqFromName('e2'), to: E.sqFromName('e3') }, check: { king: E.sqFromName('g14') }, threat: new Set([E.sqFromName('b5')]), anim: false }); };
  function save() { ctx.saveSettings(); ctx.applyTheme(); preview(); draw(); }
  function draw() {
    while (content.firstChild) content.removeChild(content.firstChild);
    const t0 = cur();
    content.appendChild(h('section', {}, h('h2', { text: t('settings.preset') }), h('div', { class: 'swatches' }, all().map((p) => h('button', { class: 'swatch' + (p.id === S.themeId ? ' on' : ''), 'aria-pressed': p.id === S.themeId, text: p.name, style: { background: p.colors.lightSquare, color: p.colors.pieceOutline, 'border-color': p.colors.darkSquare }, on: { click: () => { S.themeId = p.id; save(); } } })))));
    content.appendChild(h('section', {}, h('h2', { text: t('settings.custom') }), h('div', { class: 'row' }, h('button', { text: t('settings.duplicate'), on: { click: () => { const d = duplicateTheme(t0); S.customThemes.push(d); S.themeId = d.id; save(); } } }),
      h('button', { class: 'secondary', text: t('settings.export'), on: { click: () => download(doc, win, t0.id + '.chessplus-theme.json', exportTheme(t0), 'application/json') } }),
      h('label', { class: 'file' }, t('settings.import'), h('input', { type: 'file', accept: 'application/json,.json', on: { change: (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((txt) => { try { const th = importTheme(txt); S.customThemes = S.customThemes.filter((x) => x.id !== th.id); S.customThemes.push(th); S.themeId = th.id; save(); } catch (err) { ctx.alert(String(err.message)); } }); } } }))),
      t0.builtin ? h('p', { class: 'hint', text: 'Built-in themes are read-only. Choose "' + t('settings.duplicate') + '" to edit colors.' }) : h('div', { class: 'tokens' }, TOKENS.map((k) => h('label', {}, h('span', { text: k }), h('input', { type: 'color', value: t0.colors[k], 'aria-label': k, on: { input: (e) => { t0.colors[k] = e.target.value; ctx.saveSettings(); ctx.applyTheme(); preview(); renderReport(); } } })))),
      !t0.builtin ? h('div', { class: 'row' }, h('input', { type: 'text', value: t0.name, maxlength: 40, 'aria-label': 'Theme name', on: { change: (e) => { t0.name = e.target.value.slice(0, 40) || t0.name; save(); } } }), h('button', { class: 'secondary', text: t('settings.reset'), on: { click: () => { const base = PRESETS.find((p) => p.id === (t0.baseId || 'emerald')) || PRESETS[0]; t0.colors = { ...base.colors }; save(); } } }), h('button', { class: 'secondary', text: 'Delete theme', on: { click: () => { S.customThemes = S.customThemes.filter((x) => x.id !== t0.id); S.themeId = 'emerald'; save(); } } })) : null,
      h('div', { class: 'previewbox' }, h('div', { class: 'board-wrap small' }, bv.svg)), reportEl = h('div', { class: 'report' })));
    const sel = (key, opts, label) => h('label', {}, h('span', { text: label }), h('select', { on: { change: (e) => { S[key] = e.target.value; save(); } } }, opts.map(([v, l]) => h('option', { value: v, selected: S[key] === v, text: l }))));
    const chk = (key, label) => h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: S[key], on: { change: (e) => { S[key] = e.target.checked; save(); } } }), h('span', { text: label }));
    content.appendChild(h('section', {}, h('h2', { text: 'Comfort and accessibility' }),
      sel('hintLevel', [['gentle', 'Gentle · highlight a piece'], ['destination', 'Helpful · show the destination'], ['full', 'Full · show the move and idea']], 'Hint detail'),
      h('label', {}, h('span', { text: 'Extra wait before the computer replies' }), h('input', { type: 'range', min: 0, max: 2000, step: 250, value: S.aiDelayMs, on: { input: (e) => { S.aiDelayMs = +e.target.value; delayValue.textContent = (S.aiDelayMs / 1000).toFixed(S.aiDelayMs % 1000 ? 2 : 0) + ' s'; ctx.saveSettings(); } } }), delayValue),
      h('label', {}, h('span', { text: 'Board label size' }), h('input', { type: 'range', min: 0.8, max: 1.4, step: 0.1, value: S.coordScale, on: { input: (e) => { S.coordScale = +e.target.value; coordValue.textContent = Math.round(S.coordScale * 100) + '%'; ctx.saveSettings(); ctx.applyTheme(); preview(); } } }), coordValue),
      h('button', { class: 'secondary', text: 'Use color-blind safe theme', on: { click: () => { S.themeId = 'colorblind'; S.style = 'default'; save(); } } }),
      h('p', { class: 'hint', text: 'The color-blind safe preset pairs distinct colors with ring-shaped move highlights.' })));
    content.appendChild(h('section', {}, h('h2', { text: t('menu.themes') }), sel('anim', [['off', t('settings.animOff')], ['fast', t('settings.animFast')], ['normal', t('settings.animNormal')], ['slow', 'Slow']], t('settings.anim')), sel('style', [['default', 'Theme default'], ['ring', 'Ring'], ['dot', 'Dot'], ['fill', 'Fill']], t('settings.highlight')),
      h('label', {}, h('span', { text: t('settings.pieceScale') }), h('input', { type: 'range', min: 0.7, max: 1.1, step: 0.05, value: S.pieceScale, on: { input: (e) => { S.pieceScale = +e.target.value; ctx.saveSettings(); ctx.applyTheme(); preview(); } } })),
      chk('sound', t('settings.sound')), h('label', {}, h('span', { text: t('settings.volume') }), h('input', { type: 'range', min: 0, max: 1, step: 0.1, value: S.volume, on: { input: (e) => { S.volume = +e.target.value; ctx.saveSettings(); } } })), chk('coords', t('game.coords')), chk('tips', t('settings.tips')), chk('confirmMove', t('game.confirmMove')), chk('autoFlip', t('game.autoFlip')), chk('passInterstitial', t('game.passDevice'))));
    renderReport(); preview();
  }
  let reportEl = null;
  const delayValue = h('output', { text: (S.aiDelayMs / 1000).toFixed(S.aiDelayMs % 1000 ? 2 : 0) + ' s' });
  const coordValue = h('output', { text: Math.round(S.coordScale * 100) + '%' });
  function renderReport() { if (!reportEl) return; while (reportEl.firstChild) reportEl.removeChild(reportEl.firstChild); const bad = contrastReport(cur()).filter((r) => !r.ok); reportEl.appendChild(h('h3', { text: t('settings.contrast') })); if (!bad.length) reportEl.appendChild(h('p', { class: 'ok', text: t('settings.contrastOk') })); else reportEl.appendChild(h('ul', {}, bad.map((r) => h('li', { class: 'warn', text: 'Warning: ' + r.pair + ' is ' + r.ratio.toFixed(2) + ':1 (needs ' + r.min + ':1)' })))); }
  root.appendChild(h('header', { class: 'bar' }, h('button', { class: 'secondary', text: t('menu.back'), on: { click: onExit } }), h('h1', { text: t('menu.themes') }))); root.appendChild(content); draw();
  return { el: root };
}

return Object.assign({}, { "settingsView": settingsView });
  };
}
