export function register(defs, __r) {
  defs["packages/engine/src/state.js"] = function () {
const { FILES, RANKS, freshBoard, sqOf, sqName, sqFromName, fileOf, rankOf, opp, EMPTY } = __r("packages/engine/src/board.js");
const { FORMATION, TYPE_INDEX, PIECES } = __r("packages/engine/src/registry.js");

function newPiece(id, type, side, sq) {
  return { id, type, side, sq, swapUsed: false, cargo: null, lastMovedPly: -10, dead: false };
}
function newGame(config = {}) {
  const formation = config.formation || FORMATION;
  const st = { pieces: [], board: freshBoard(), sideToMove: 'w', ply: 0,
    castling: { wA: true, wL: true, bA: true, bL: true }, ep: null, halfmoveClock: 0, hash: '', history: [], kingId: { w: -1, b: -1 }, last: null };
  for (const side of ['w', 'b']) {
    formation.ranks.forEach((row, i) => {
      const r = side === 'w' ? i : RANKS - 1 - i;
      row.forEach((ch, f) => {
        if (ch === '.') return;
        const p = newPiece(st.pieces.length, ch, side, sqOf(f, r));
        st.pieces.push(p); st.board[p.sq] = p.id;
        if (ch === 'K') st.kingId[side] = p.id;
      });
    });
  }
  finalize(st);
  return st;
}
function clone(st) {
  return { ...st, pieces: st.pieces.map((p) => ({ ...p })), board: st.board.slice(), castling: { ...st.castling },
    ep: st.ep ? { ...st.ep, passed: st.ep.passed.slice() } : null, kingId: { ...st.kingId }, history: st.history.slice() };
}
const mix = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ b; h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35); return (h ^ (h >>> 13)) | 0; };
const lockState = (st, p) => { const d = st.ply - p.lastMovedPly; return d === 1 || d === 2 ? d : 0; };
/** Order-independent position hash (two 32-bit lanes, hex). Covers everything in R14. */
let LA = 0, LB = 0;
function lanes(st) {
  let a = 0, b = 0;
  const add = (f) => { a = (a + mix(f, 17)) | 0; b = (b + mix(f, 91)) | 0; };
  for (const p of st.pieces) {
    if (p.dead) continue;
    const t = TYPE_INDEX[p.type] * 2 + (p.side === 'w' ? 0 : 1);
    if (p.sq !== null) {
      let f = t * 8192 + p.sq;
      if (p.type === 'H' && p.swapUsed) f += 4000000;
      if (p.type === 'W') f += lockState(st, p) * 20000000;
      add(f);
    } else if (p.type === 'H' && p.swapUsed) add(t * 8192 + 9000000);
  }
  for (const p of st.pieces) {
    if (p.dead || p.type !== 'J' || p.cargo === null) continue;
    const c = st.pieces[p.cargo];
    add(((TYPE_INDEX[c.type] * 2 + (c.side === 'w' ? 0 : 1)) * 8192 + p.sq) * 3 + 50000000 + (c.swapUsed ? 1 : 0));
  }
  add(st.sideToMove === 'w' ? 1 : 2);
  add(100 + (st.castling.wA ? 1 : 0) + (st.castling.wL ? 2 : 0) + (st.castling.bA ? 4 : 0) + (st.castling.bL ? 8 : 0));
  if (st.ep) for (const s of st.ep.passed) add(300000000 + s);
  LA = a >>> 0; LB = b >>> 0;
}
function computeHash(st) { lanes(st); return LA.toString(16).padStart(8, '0') + LB.toString(16).padStart(8, '0'); }
/** 53-bit numeric form of computeHash (fast TT/repetition keys). */
function hashNum(st) { lanes(st); return LA * 2097152 + (LB & 0x1fffff); }
const hashNumFromString = (h) => parseInt(h.slice(0, 8), 16) * 2097152 + (parseInt(h.slice(8), 16) & 0x1fffff);
function finalize(st) { st.hash = computeHash(st); st.history.push(st.hash); return st; }
function sanitizeCastling(st) {
  for (const side of ['w', 'b']) {
    const r0 = side === 'w' ? 0 : RANKS - 1;
    const k = st.kingId[side] >= 0 ? st.pieces[st.kingId[side]] : null;
    const kOk = k && !k.dead && k.sq === sqOf(6, r0);
    for (const wing of ['A', 'L']) {
      const key = side + wing;
      if (!st.castling[key]) continue;
      const id = st.board[sqOf(wing === 'A' ? 0 : FILES - 1, r0)];
      const rk = id >= 0 ? st.pieces[id] : null;
      if (!(kOk && rk && rk.type === 'R' && rk.side === side)) st.castling[key] = false;
    }
  }
}

// ---------- Serialization (Chess+ FEN) ----------
function serialize(st) {
  const rows = [];
  for (let r = RANKS - 1; r >= 0; r--) {
    let row = '', run = 0;
    for (let f = 0; f < FILES; f++) {
      const id = st.board[sqOf(f, r)];
      if (id < 0) { run++; continue; }
      if (run) { row += run; run = 0; }
      row += pch(st.pieces[id]);
      const p = st.pieces[id];
      if (p.type === 'J' && p.cargo !== null) row += '(' + pch(st.pieces[p.cargo]) + ')';
    }
    if (run) row += run;
    rows.push(row);
  }
  const c = st.castling;
  const cs = (c.wA ? 'A' : '') + (c.bA ? 'a' : '') + (c.wL ? 'L' : '') + (c.bL ? 'l' : '') || '-';
  const ep = st.ep ? st.ep.passed.map(sqName).join(',') + ':' + sqName(st.pieces[st.ep.pawnId].sq) : '-';
  const locks = st.pieces.filter((p) => !p.dead && p.type === 'W' && p.sq !== null && lockState(st, p) > 0)
    .map((p) => sqName(p.sq) + '@' + p.lastMovedPly);
  return [rows.join('/'), st.sideToMove, cs, ep, st.halfmoveClock, Math.floor(st.ply / 2) + 1, locks.length ? locks.join(',') : '-'].join(' ');
}
const pch = (p) => { const ch = p.side === 'w' ? p.type : p.type.toLowerCase(); return ch + (p.type === 'H' && p.swapUsed ? "'" : ''); };

function deserialize(text) {
  const f = String(text).trim().split(/\s+/);
  if (f.length < 6) throw new Error('bad position text');
  const st = { pieces: [], board: freshBoard(), sideToMove: f[1] === 'b' ? 'b' : 'w', ply: 0,
    castling: { wA: false, wL: false, bA: false, bL: false }, ep: null, halfmoveClock: parseInt(f[4], 10) || 0,
    hash: '', history: [], kingId: { w: -1, b: -1 }, last: null };
  st.ply = (Math.max(1, parseInt(f[5], 10) || 1) - 1) * 2 + (st.sideToMove === 'b' ? 1 : 0);
  const rows = f[0].split('/');
  if (rows.length !== RANKS) throw new Error('need 14 ranks');
  const parsePiece = (str, i) => {
    const ch = str[i]; const type = ch.toUpperCase();
    if (!PIECES[type]) throw new Error('bad piece ' + ch);
    let n = i + 1, used = false;
    if (str[n] === "'") { used = true; n++; }
    return { type, side: ch === type ? 'w' : 'b', used, next: n };
  };
  rows.forEach((row, ri) => {
    const r = RANKS - 1 - ri; let file = 0, i = 0;
    while (i < row.length) {
      if (/\d/.test(row[i])) { let j = i; while (/\d/.test(row[j] || '')) j++; file += parseInt(row.slice(i, j), 10); i = j; continue; }
      const pp = parsePiece(row, i); i = pp.next;
      if (file >= FILES) throw new Error('rank too long');
      const p = newPiece(st.pieces.length, pp.type, pp.side, sqOf(file, r));
      p.swapUsed = pp.used; st.pieces.push(p); st.board[p.sq] = p.id; file++;
      if (pp.type === 'K') st.kingId[pp.side] = p.id;
      if (pp.type === 'J' && row[i] === '(') {
        const cp = parsePiece(row, i + 1); i = cp.next + 1;
        const c = newPiece(st.pieces.length, cp.type, cp.side, null); c.swapUsed = cp.used; st.pieces.push(c); p.cargo = c.id;
      }
    }
    if (file !== FILES) throw new Error('rank ' + (r + 1) + ' has ' + file + ' files');
  });
  for (const ch of f[2] === '-' ? '' : f[2]) { const k = { A: 'wA', a: 'bA', L: 'wL', l: 'bL' }[ch]; if (k) st.castling[k] = true; }
  sanitizeCastling(st);
  if (f[3] && f[3] !== '-') {
    const [ps, pawn] = f[3].split(':'); const ps2 = ps.split(',').map(sqFromName); const psq = sqFromName(pawn);
    const id = st.board[psq];
    if (id >= 0 && ps2.every((s) => s >= 0)) st.ep = { pawnId: id, passed: ps2, expiresPly: st.ply };
  }
  if (f[6] && f[6] !== '-') for (const e of f[6].split(',')) {
    const [s, pl] = e.split('@'); const id = st.board[sqFromName(s)]; if (id >= 0) st.pieces[id].lastMovedPly = parseInt(pl, 10);
  }
  finalize(st);
  return st;
}


return Object.assign({}, { "opp": opp, "EMPTY": EMPTY, "fileOf": fileOf, "rankOf": rankOf, "newPiece": newPiece, "newGame": newGame, "clone": clone, "computeHash": computeHash, "hashNum": hashNum, "finalize": finalize, "sanitizeCastling": sanitizeCastling, "serialize": serialize, "deserialize": deserialize, "hashNumFromString": hashNumFromString });
  };
}
