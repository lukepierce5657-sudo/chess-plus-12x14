export function register(defs, __r) {
  defs["apps/web/src/board.js"] = function () {
// SVG board renderer. Pure presentation: it is told what to draw and reports clicks; it never computes legality.
const { sqOf, sqName, fileOf, rankOf } = __r("packages/engine/src/index.js");
const { pieceGroup, NAMES } = __r("apps/web/src/pieces.js");
const NS = 'http://www.w3.org/2000/svg';
const CELL = 100, M = 36;
function svgEl(doc, tag, attrs = {}, kids = []) { const e = doc.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) e.setAttribute(k, String(v)); for (const k of kids) e.appendChild(k); return e; }
class BoardView {
  constructor(doc, { onSquare, onDrop, onArrow, label = 'a11y.board' } = {}) {
    this.doc = doc; this.onSquare = onSquare || (() => {}); this.onDrop = onDrop || (() => {}); this.onArrow = onArrow || null; this.flipped = false; this.pieceEls = new Map(); this.focusSq = sqOf(5, 0); this.sqEls = new Map();
    this.svg = svgEl(doc, 'svg', { viewBox: `0 0 ${12 * CELL + 2 * M} ${14 * CELL + 2 * M}`, class: 'board', role: 'grid', 'aria-label': label, preserveAspectRatio: 'xMidYMid meet' });
    this.svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: 12 * CELL + 2 * M, height: 14 * CELL + 2 * M, class: 'board-border', rx: 10 }));
    this.gSquares = svgEl(doc, 'g', { class: 'squares' }); this.gCoords = svgEl(doc, 'g', { class: 'coords', 'aria-hidden': 'true' });
    this.gMarks = svgEl(doc, 'g', { class: 'marks', 'pointer-events': 'none' }); this.gPieces = svgEl(doc, 'g', { class: 'pieces', 'pointer-events': 'none' }); this.gTop = svgEl(doc, 'g', { class: 'top', 'pointer-events': 'none' });
    for (const g of [this.gSquares, this.gCoords, this.gMarks, this.gPieces, this.gTop]) this.svg.appendChild(g);
    for (let r = 0; r < 14; r++) { const row = svgEl(doc, 'g', { role: 'row' }); for (let f = 0; f < 12; f++) {
      const sq = sqOf(f, r); const rect = svgEl(doc, 'rect', { width: CELL, height: CELL, class: (f + r) % 2 === 0 ? 'sq sd' : 'sq sl', 'data-sq': sqName(sq), role: 'gridcell', tabindex: -1 });
      rect.addEventListener('click', (e) => { if (e.button !== 0) return; this.focusSq = sq; this.onSquare(sq); });
      rect.addEventListener('keydown', (e) => this.key(e, sq)); rect.addEventListener('focus', () => { this.focusSq = sq; });
      this.sqEls.set(sq, rect); row.appendChild(rect); } this.gSquares.appendChild(row); }
    this.svg.addEventListener('pointerdown', (e) => this.down(e)); this.svg.addEventListener('pointermove', (e) => this.move(e)); this.svg.addEventListener('pointerup', (e) => this.up(e));
    if (this.onArrow) this.svg.addEventListener('contextmenu', (e) => e.preventDefault());
    this.drag = null; this.arrowDrag = null; this.last = null;
  }
  xy(sq, flipped = this.flipped) { const f = fileOf(sq), r = rankOf(sq); return [M + (flipped ? 11 - f : f) * CELL, M + (flipped ? r : 13 - r) * CELL]; }
  squareAt(e) { const rect = this.svg.getBoundingClientRect?.(); if (!rect || !rect.width) return null; const sx = (12 * CELL + 2 * M) / rect.width, x = (e.clientX - rect.left) * sx - M, y = (e.clientY - rect.top) * sx - M; const fi = Math.floor(x / CELL), ri = Math.floor(y / CELL); if (fi < 0 || fi > 11 || ri < 0 || ri > 13) return null; return sqOf(this.flipped ? 11 - fi : fi, this.flipped ? ri : 13 - ri); }
  down(e) {
    const sq = this.squareAt(e); if (sq === null) return;
    if (e.button === 2 && this.onArrow) { e.preventDefault(); this.arrowDrag = { sq, x: e.clientX, y: e.clientY }; return; }
    if (e.button !== 0) return;
    this.drag = { sq, x: e.clientX, y: e.clientY };
  }
  move(e) { if (this.arrowDrag) { this.arrowDrag.to = this.squareAt(e); } }
  up(e) {
    if (this.arrowDrag) {
      const d = this.arrowDrag; this.arrowDrag = null; const sq = this.squareAt(e);
      if (sq !== null && sq !== d.sq && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) this.onArrow(d.sq, sq);
      return;
    }
    const d = this.drag; this.drag = null; if (!d) return; const sq = this.squareAt(e); if (sq !== null && sq !== d.sq && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) { this.onDrop(d.sq, sq); }
  }
  key(e, sq) {
    const f = fileOf(sq), r = rankOf(sq); let nf = f, nr = r;
    const dx = this.flipped ? -1 : 1, dy = this.flipped ? -1 : 1;
    if (e.key === 'ArrowRight') nf += dx; else if (e.key === 'ArrowLeft') nf -= dx; else if (e.key === 'ArrowUp') nr += dy; else if (e.key === 'ArrowDown') nr -= dy;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault?.(); this.onSquare(sq); return; } else return;
    e.preventDefault?.(); nf = Math.max(0, Math.min(11, nf)); nr = Math.max(0, Math.min(13, nr)); this.focusSquare(sqOf(nf, nr));
  }
  focusSquare(sq) { this.focusSq = sq; for (const [s, el] of this.sqEls) el.setAttribute('tabindex', s === sq ? '0' : '-1'); this.sqEls.get(sq)?.focus?.(); }
  /** v: { state, flipped, coords, style, sel, marks:[{sq,type}], last:{from,to,launch}, check:{king,from}, ghost, threat:Set, anim } */
  render(v) {
    const doc = this.doc, st = v.state; this.flipped = !!v.flipped; this.svg.setAttribute('class', 'board' + (v.anim === false ? ' noanim' : '') + ' hl-' + (v.style || 'ring'));
    // squares
    for (const [sq, el] of this.sqEls) { const [x, y] = this.xy(sq); el.setAttribute('x', x); el.setAttribute('y', y); const id = st.board[sq]; const p = id >= 0 ? st.pieces[id] : null;
      el.setAttribute('aria-label', sqName(sq) + ', ' + (p ? (p.side === 'w' ? 'White ' : 'Black ') + NAMES[p.type] : 'empty')); el.setAttribute('tabindex', sq === this.focusSq ? '0' : '-1'); el.setAttribute('aria-selected', v.sel === sq ? 'true' : 'false'); }
    // coordinates
    this.gCoords.replaceChildren?.(); while (this.gCoords.firstChild) this.gCoords.removeChild(this.gCoords.firstChild);
    if (v.coords) for (let i = 0; i < 12; i++) { const f = this.flipped ? 11 - i : i; this.gCoords.appendChild(txt(doc, String.fromCharCode(97 + f), M + i * CELL + CELL / 2, 14 * CELL + M + 26)); }
    if (v.coords) for (let i = 0; i < 14; i++) { const r = this.flipped ? i : 13 - i; this.gCoords.appendChild(txt(doc, String(r + 1), 18, M + i * CELL + CELL / 2 + 6)); }
    // marks
    while (this.gMarks.firstChild) this.gMarks.removeChild(this.gMarks.firstChild);
    const mark = (sq, cls, kids) => { const [x, y] = this.xy(sq); const g = svgEl(doc, 'g', { class: 'mk ' + cls, transform: `translate(${x} ${y})` }, kids); this.gMarks.appendChild(g); return g; };
    const full = (c) => svgEl(doc, 'rect', { width: CELL, height: CELL, class: c });
    if (v.last) for (const sq of [v.last.from, v.last.to, v.last.launch]) if (sq !== undefined && sq !== null) mark(sq, 'last', [svgEl(doc, 'rect', { x: 4, y: 4, width: CELL - 8, height: CELL - 8, class: 'last-rect', fill: 'none' }), full('last-fill')]);
    if (v.last && v.last.launch !== undefined && v.last.launch !== null) { const [x1, y1] = this.xy(v.last.to), [x2, y2] = this.xy(v.last.launch); this.gMarks.appendChild(svgEl(doc, 'path', { d: `M${x1 + 50} ${y1 + 50} Q${(x1 + x2) / 2 + 50} ${(y1 + y2) / 2 - 10} ${x2 + 50} ${y2 + 50}`, class: 'arc last-arc', fill: 'none' })); }
    if (v.threat) for (const sq of v.threat) mark(sq, 'threat', [svgEl(doc, 'path', { d: 'M8 8L40 8L8 40Z', class: 'threat-tri' })]);
    if (v.check) { mark(v.check.king, 'check', [svgEl(doc, 'rect', { x: 3, y: 3, width: CELL - 6, height: CELL - 6, class: 'check-rect', fill: 'none' }), full('check-fill')]); if (v.check.from !== undefined && v.check.from !== null) { const [x1, y1] = this.xy(v.check.from), [x2, y2] = this.xy(v.check.king); this.gMarks.appendChild(svgEl(doc, 'line', { x1: x1 + 50, y1: y1 + 50, x2: x2 + 50, y2: y2 + 50, class: 'check-line' })); } }
    if (v.sel !== null && v.sel !== undefined) mark(v.sel, 'sel', [svgEl(doc, 'rect', { x: 3, y: 3, width: CELL - 6, height: CELL - 6, class: 'sel-rect', fill: 'none' }), full('sel-fill')]);
    for (const m of v.marks || []) this.drawMark(mark, m, v);
    if (v.ghost) { const [x1, y1] = this.xy(v.ghost.from), [x2, y2] = this.xy(v.ghost.to); this.gMarks.appendChild(svgEl(doc, 'line', { x1: x1 + 50, y1: y1 + 50, x2: x2 + 50, y2: y2 + 50, class: 'ghost-line' })); }
    for (const arrow of v.arrows || []) {
      const [x1, y1] = this.xy(arrow.from), [x2, y2] = this.xy(arrow.to), sx = x1 + 50, sy = y1 + 50, ex = x2 + 50, ey = y2 + 50;
      const length = Math.hypot(ex - sx, ey - sy); if (!length) continue;
      const ux = (ex - sx) / length, uy = (ey - sy) / length, px = -uy, py = ux, tipX = ex - ux * 22, tipY = ey - uy * 22, baseX = ex - ux * 42, baseY = ey - uy * 42;
      this.gMarks.appendChild(svgEl(doc, 'line', { x1: sx + ux * 18, y1: sy + uy * 18, x2: baseX, y2: baseY, class: 'user-arrow-outline' }));
      this.gMarks.appendChild(svgEl(doc, 'line', { x1: sx + ux * 18, y1: sy + uy * 18, x2: baseX, y2: baseY, class: 'user-arrow-line' }));
      this.gMarks.appendChild(svgEl(doc, 'polygon', { points: `${tipX},${tipY} ${baseX + px * 15},${baseY + py * 15} ${baseX - px * 15},${baseY - py * 15}`, class: 'user-arrow-head' }));
    }
    // pieces
    const seen = new Set();
    for (const p of st.pieces) { if (p.dead || p.sq === null) continue; seen.add(p.id); const [x, y] = this.xy(p.sq); let g = this.pieceEls.get(p.id);
      if (!g || g.getAttribute('data-type') !== p.type) { if (g) this.gPieces.removeChild(g); g = svgEl(doc, 'g', { class: 'pc' }); g.setAttribute('data-type', p.type); g.appendChild(pieceGroup(doc, p.type, p.side)); this.gPieces.appendChild(g); this.pieceEls.set(p.id, g); }
      g.style.transform = `translate(${x}px, ${y}px)`; this.badges(g, p, st); }
    for (const [id, g] of this.pieceEls) if (!seen.has(id)) { this.gPieces.removeChild(g); this.pieceEls.delete(id); }
    // top layer (launch preview)
    while (this.gTop.firstChild) this.gTop.removeChild(this.gTop.firstChild);
    if (v.badge) { const [bx, by] = this.xy(v.badge.sq); const bg = svgEl(doc, 'g', { transform: `translate(${bx + 80} ${by + 20})`, class: 'rbadge-board' }); bg.appendChild(svgEl(doc, 'circle', { cx: 0, cy: 0, r: 22, fill: v.badge.color, stroke: '#fff', 'stroke-width': 4 })); const bt = svgEl(doc, 'text', { x: 0, y: 9, 'text-anchor': 'middle', fill: '#fff', 'font-size': v.badge.sym.length > 1 ? 24 : 30, 'font-weight': 900, 'font-family': 'Arial, sans-serif' }); bt.textContent = v.badge.sym; bg.appendChild(bt); this.gTop.appendChild(bg); }
  }
  badges(g, p, st) {
    const doc = this.doc; const old = g.querySelector ? g.querySelector('.badge') : null; if (old) g.removeChild(old);
    let b = null; const sc = svgEl(doc, 'g', { class: 'badge' });
    if (p.type === 'H' && !p.swapUsed) { sc.appendChild(svgEl(doc, 'circle', { cx: 80, cy: 20, r: 11, class: 'pip' })); b = sc; }
    if (p.type === 'J' && p.cargo !== null) { const c = st.pieces[p.cargo]; const mini = svgEl(doc, 'g', { transform: 'translate(52 4) scale(0.4)' }); sc.appendChild(svgEl(doc, 'circle', { cx: 72, cy: 24, r: 22, class: 'cargo-bg' })); mini.appendChild(pieceGroup(doc, c.type, c.side)); sc.appendChild(mini); b = sc; }
    if (p.type === 'W' && (st.ply - p.lastMovedPly === 2 && p.side === st.sideToMove)) { sc.appendChild(svgEl(doc, 'rect', { x: 66, y: 62, width: 22, height: 18, rx: 3, class: 'lock-body' })); sc.appendChild(svgEl(doc, 'path', { d: 'M71 62V55a6 6 0 0 1 12 0V62', class: 'lock-arc', fill: 'none' })); b = sc; }
    if (b) g.appendChild(b);
  }
  drawMark(mark, m, v) {
    const doc = this.doc, c = CELL / 2; const t = m.type;
    if (t === 'move') mark(m.sq, 'mv', v.style === 'fill' ? [svgEl(doc, 'rect', { width: CELL, height: CELL, class: 'mv-fill' })] : v.style === 'ring' ? [svgEl(doc, 'circle', { cx: c, cy: c, r: 24, class: 'mv-ring', fill: 'none' })] : [svgEl(doc, 'circle', { cx: c, cy: c, r: 19, class: 'mv-dot' })]);
    else if (t === 'capture') mark(m.sq, 'cap', [svgEl(doc, 'circle', { cx: c, cy: c, r: 44, class: 'cap-ring', fill: 'none' }), ...(v.style === 'fill' ? [svgEl(doc, 'rect', { width: CELL, height: CELL, class: 'cap-fill' })] : [])]);
    else if (t === 'strike') mark(m.sq, 'strike', [svgEl(doc, 'circle', { cx: c, cy: c, r: 30, class: 'sp-line', fill: 'none' }), svgEl(doc, 'path', { d: 'M50 8V92M8 50H92', class: 'sp-line' })]);
    else if (t === 'swap') mark(m.sq, 'swap', [svgEl(doc, 'path', { d: 'M18 40H82M82 40L68 26M82 40L68 54M82 62H18M18 62L32 48M18 62L32 76', class: 'sp-line', fill: 'none' })]);
    else if (t === 'load') mark(m.sq, 'load', [svgEl(doc, 'rect', { x: 26, y: 40, width: 48, height: 34, class: 'sp-line', fill: 'none' }), svgEl(doc, 'path', { d: 'M22 40L50 24L78 40M50 24V40', class: 'sp-line', fill: 'none' })]);
    else if (t === 'unload') mark(m.sq, 'unload', [svgEl(doc, 'rect', { x: 14, y: 14, width: 72, height: 72, class: 'sp-line dashed', fill: 'none' }), svgEl(doc, 'path', { d: 'M50 26V68M36 56L50 70L64 56', class: 'sp-line', fill: 'none' })]);
    else if (t === 'castle') mark(m.sq, 'castle', [svgEl(doc, 'circle', { cx: c, cy: c, r: 20, class: 'sp-line dashed', fill: 'none' }), svgEl(doc, 'path', { d: 'M38 58V42H44V48H48V42H52V48H56V42H62V58Z', class: 'sp-line', fill: 'none' })]);
    else if (t === 'launch') mark(m.sq, 'launch', [svgEl(doc, 'path', { d: 'M50 12L88 50L50 88L12 50Z', class: 'sp-line', fill: 'none' }), svgEl(doc, 'path', { d: 'M30 62Q50 24 70 62M64 52L72 64L58 64', class: 'sp-line', fill: 'none' })]);
    else if (t === 'ghost') mark(m.sq, 'ghost', [svgEl(doc, 'rect', { x: 8, y: 8, width: 84, height: 84, class: 'sp-line dashed', fill: 'none' })]);
  }
}
const txt = (doc, s, x, y) => { const t = svgEl(doc, 'text', { x, y, 'text-anchor': 'middle', class: 'coord' }); t.textContent = s; return t; };

return Object.assign({}, { "svgEl": svgEl, "BoardView": BoardView });
  };
}
