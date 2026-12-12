(function () {
'use strict';
const __defs = {}, __cache = {};
function __r(id) { if (id in __cache) return __cache[id]; const f = __defs[id]; if (!f) throw new Error('missing module ' + id); const v = f(); __cache[id] = v; return v; }
__defs["packages/engine/src/board.js"] = function () {
// Board geometry: 12 files (a-l) x 14 ranks, padded mailbox (stride 16, 2 border columns, 4 border rows).
const FILES = 12, RANKS = 14, STRIDE = 16, BORDER_ROWS = 4, BORDER_COLS = 2;
const BOARD_SIZE = STRIDE * (RANKS + 2 * BORDER_ROWS);
const EMPTY = -1, SENTINEL = -2;
const sqOf = (f, r) => (r + BORDER_ROWS) * STRIDE + f + BORDER_COLS;
const fileOf = (s) => (s & 15) - BORDER_COLS;
const rankOf = (s) => (s >> 4) - BORDER_ROWS;
const sqName = (s) => String.fromCharCode(97 + fileOf(s)) + (rankOf(s) + 1);
function sqFromName(n) {
  if (typeof n !== 'string' || !/^[a-l]([1-9]|1[0-4])$/.test(n)) return -1;
  return sqOf(n.charCodeAt(0) - 97, parseInt(n.slice(1), 10) - 1);
}
const N = 16, S = -16, E = 1, W = -1, NE = 17, NW = 15, SE = -15, SW = -17;
const ORTH = [N, S, E, W], DIAG = [NE, NW, SE, SW], ALL8 = [N, S, E, W, NE, NW, SE, SW];
const KNIGHT = [33, 31, -31, -33, 18, 14, -14, -18];
const KNIGHT_LEG = { 33: 16, 31: 16, '-31': -16, '-33': -16, 18: 1, 14: -1, '-14': 1, '-18': -1 };
const adjacent = (a, b) => { const d = Math.abs(a - b); return d === 1 || d === 15 || d === 16 || d === 17; };
const startRank = (side) => (side === 'w' ? 2 : 11);   // zero-based: rank 3 / rank 12
const promoRank = (side) => (side === 'w' ? 13 : 0);   // rank 14 / rank 1
const fwdOf = (side) => (side === 'w' ? N : S);
const opp = (side) => (side === 'w' ? 'b' : 'w');
function freshBoard() {
  const b = new Int16Array(BOARD_SIZE).fill(SENTINEL);
  for (let r = 0; r < RANKS; r++) for (let f = 0; f < FILES; f++) b[sqOf(f, r)] = EMPTY;
  return b;
}

return Object.assign({}, { "sqFromName": sqFromName, "freshBoard": freshBoard, "FILES": FILES, "RANKS": RANKS, "STRIDE": STRIDE, "BORDER_ROWS": BORDER_ROWS, "BORDER_COLS": BORDER_COLS, "BOARD_SIZE": BOARD_SIZE, "EMPTY": EMPTY, "SENTINEL": SENTINEL, "sqOf": sqOf, "fileOf": fileOf, "rankOf": rankOf, "sqName": sqName, "N": N, "S": S, "E": E, "W": W, "NE": NE, "NW": NW, "SE": SE, "SW": SW, "ORTH": ORTH, "DIAG": DIAG, "ALL8": ALL8, "KNIGHT": KNIGHT, "KNIGHT_LEG": KNIGHT_LEG, "adjacent": adjacent, "startRank": startRank, "promoRank": promoRank, "fwdOf": fwdOf, "opp": opp });
};
__defs["packages/engine/src/registry.js"] = function () {
// Single piece registry: engine, AI, UI and guide all read this.
const PROMO_TYPES = ['Q', 'R', 'B', 'N', 'A', 'L', 'S'];
const mk = (id, name, count, value, carry, catapult, swap, promo, moves, extra = {}) =>
  ({ id, letter: id, name, count, value, carry, catapult, swap, promo, moves, ...extra });
const PIECES = {
  K: mk('K', 'King', 1, 0, false, false, false, false, ['step8']),
  Q: mk('Q', 'Queen', 1, 950, true, true, true, true, ['slide8']),
  R: mk('R', 'Rook', 2, 500, true, true, true, true, ['slideOrth']),
  B: mk('B', 'Bishop', 2, 330, true, true, true, true, ['slideDiag']),
  N: mk('N', 'Knight', 2, 320, true, true, true, true, ['jumpKnight']),
  P: mk('P', 'Pawn', 12, 100, true, true, true, false, ['pawn']),
  W: mk('W', 'Brick Wall', 2, 0, false, false, true, false, ['slideOrthNoCapture']),
  H: mk('H', 'Pope', 2, 400, true, true, true, false, ['slideDiag', 'miracleSwap']),
  A: mk('A', 'Assassin', 2, 360, true, true, true, true, ['step8', 'pawnLeap']),
  J: mk('J', 'Juggernaut', 2, 520, false, true, true, false, ['slideOrthIfEmpty', 'step8IfLoaded', 'load', 'unload']),
  L: mk('L', 'Ballista', 2, 450, true, true, true, true, ['stepOrth', 'strike3']),
  S: mk('S', 'Scout', 2, 300, true, true, true, true, ['diag1or2Leap']),
  V: mk('V', 'Vanguard Knight', 2, 340, true, true, true, false, ['jumpKnight', 'forwardStep']),
};
const TYPE_ORDER = ['K', 'Q', 'R', 'B', 'N', 'P', 'W', 'H', 'A', 'J', 'L', 'S', 'V'];
const TYPE_INDEX = Object.fromEntries(TYPE_ORDER.map((t, i) => [t, i + 1]));
const FORMATION = {
  // file a..l. '.' = empty. Rank 1, 2, 3 for White; Black mirrors vertically.
  ranks: [
    ['R', 'N', 'B', 'H', 'L', 'Q', 'K', 'L', 'H', 'B', 'N', 'R'],
    ['W', 'V', 'S', 'A', 'J', '.', '.', 'J', 'A', 'S', 'V', 'W'],
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ],
};

return Object.assign({}, { "PROMO_TYPES": PROMO_TYPES, "PIECES": PIECES, "TYPE_ORDER": TYPE_ORDER, "TYPE_INDEX": TYPE_INDEX, "FORMATION": FORMATION });
};
__defs["packages/engine/src/state.js"] = function () {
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
__defs["packages/engine/src/movegen.js"] = function () {
const { ORTH, DIAG, ALL8, KNIGHT, KNIGHT_LEG, adjacent, startRank, promoRank, fwdOf, opp, rankOf } = __r("packages/engine/src/board.js");
const { PIECES, PROMO_TYPES } = __r("packages/engine/src/registry.js");

const pieceAt = (st, s) => { const id = st.board[s]; return id >= 0 ? st.pieces[id] : null; };
const kingSq = (st, side) => { const id = st.kingId[side]; return id >= 0 && !st.pieces[id].dead ? st.pieces[id].sq : -1; };
const isLocked = (st, p) => { const d = st.ply - p.lastMovedPly; return p.type === 'W' && d === 2 && p.side === st.sideToMove; };

// tryDest: returns 0 off-board, 1 empty (continue sliding), 2 occupied.
// mode: 'any' (move or capture), 'move' (non-capturing), 'cap' (capture only)
const it = (from, to, dir, cap, load, loadBy, ep, adv) => ({ from, to, dir, cap, load, loadBy, ep, adv });
function tryDest(st, p, to, dir, mode, out) {
  const id = st.board[to];
  if (id === -2) return 0;
  if (id === -1) { if (mode !== 'cap') out.push(it(p.sq, to, dir, false, -1, -1, false, 0)); return 1; }
  const q = st.pieces[id];
  if (q.side !== p.side) { if (q.type !== 'W' && mode !== 'move') out.push(it(p.sq, to, dir, true, -1, -1, false, 0)); return 2; }
  if (mode !== 'cap' && q.type === 'J' && q.cargo === null && PIECES[p.type].carry && !p.noLoad) out.push(it(p.sq, to, dir, false, q.id, -1, false, 0));
  return 2;
}
function slide(st, p, dirs, mode, out) {
  for (const d of dirs) { let s = p.sq + d; while (tryDest(st, p, s, d, mode, out) === 1) s += d; }
}

/** Base (single-piece) moves incl. loads-by-piece. No launches, no promotion expansion. */
function genBase(st, p, out) {
  const from = p.sq;
  switch (p.type) {
    case 'K': for (const d of ALL8) tryDest(st, p, from + d, d, 'any', out); break;
    case 'Q': slide(st, p, ALL8, 'any', out); break;
    case 'R': slide(st, p, ORTH, 'any', out); break;
    case 'B': case 'H': slide(st, p, DIAG, 'any', out); break;
    case 'N': case 'V':
      for (const o of KNIGHT) tryDest(st, p, from + o, KNIGHT_LEG[o], 'any', out);
      if (p.type === 'V') tryDest(st, p, from + fwdOf(p.side), fwdOf(p.side), 'move', out);
      break;
    case 'W': slide(st, p, ORTH, 'move', out); break;
    case 'A':
      for (const d of ALL8) {
        tryDest(st, p, from + d, d, 'any', out);
        const m = pieceAt(st, from + d);
        if (m && m.type === 'P') tryDest(st, p, from + 2 * d, d, 'any', out);
      }
      break;
    case 'L': for (const d of ORTH) tryDest(st, p, from + d, d, 'any', out); break;
    case 'S':
      for (const d of DIAG) { tryDest(st, p, from + d, d, 'any', out); tryDest(st, p, from + 2 * d, d, 'any', out); }
      break;
    case 'J':
      if (p.cargo !== null) { p.noLoad = true; for (const d of ALL8) tryDest(st, p, from + d, d, 'any', out); p.noLoad = false; }
      else for (const d of ORTH) {
        let s = from + d;
        for (;;) {
          const r = st.board[s];
          if (r === -2) break;
          if (r === -1) { out.push(it(from, s, d, false, -1, -1, false, 0)); s += d; continue; }
          const q = st.pieces[r];
          if (q.side !== p.side) { if (q.type !== 'W') out.push(it(from, s, d, true, -1, -1, false, 0)); }
          else if (PIECES[q.type].carry) out.push(it(from, s, d, false, -1, q.id, false, 0));
          break;
        }
      }
      break;
    case 'P': {
      const f = fwdOf(p.side);
      const maxStep = rankOf(from) === startRank(p.side) ? 3 : 1;
      for (let k = 1; k <= maxStep; k++) {
        const s = from + f * k, id = st.board[s];
        if (id === -2) break;
        if (id === -1) { out.push(it(from, s, f, false, -1, -1, false, k)); continue; }
        const q = st.pieces[id];
        if (q.side === p.side && q.type === 'J' && q.cargo === null) out.push(it(from, s, f, false, q.id, -1, false, 0));
        break;
      }
      for (const dx of [-1, 1]) {
        const s = from + f + dx, id = st.board[s];
        if (id >= 0) { const q = st.pieces[id]; if (q.side !== p.side && q.type !== 'W') out.push(it(from, s, f + dx, true, -1, -1, false, 0)); }
        else if (id === -1 && st.ep && p.side === st.sideToMove && st.pieces[st.ep.pawnId].side !== p.side && st.ep.passed.includes(s))
          out.push(it(from, s, f + dx, true, -1, -1, true, 0));
      }
      break;
    }
  }
}

function ballistas(st, side) { return st.pieces.filter((b) => b.type === 'L' && b.side === side && !b.dead && b.sq !== null); }

/** All pseudo-legal turns for st.sideToMove (before the own-king-safety filter). */
function genPseudo(st) {
  const side = st.sideToMove, out = [];
  const enemyK = kingSq(st, opp(side));
  const balls = ballistas(st, side);
  const pr = promoRank(side);
  for (const p of st.pieces) {
    if (p.dead || p.side !== side || p.sq === null) continue;
    const base = []; genBase(st, p, base);
    for (const b of base) {
      if (b.loadBy >= 0) { out.push({ kind: 'load', jug: p.id, passenger: b.loadBy, by: 'jug' }); continue; }
      if (b.load >= 0) { out.push({ kind: 'load', jug: b.load, passenger: p.id, by: 'piece' }); continue; }
      if (p.type === 'W') {
        if (isLocked(st, p)) continue;
        if (enemyK >= 0 && adjacent(enemyK, b.to)) continue;
      }
      pushTurn(out, p, b, null, pr);
      if (PIECES[p.type].catapult && balls.some((bl) => bl.id !== p.id && adjacent(bl.sq, b.to))) {
        const L = b.to + 2 * b.dir, id = st.board[L];
        if (id === -1 || (id >= 0 && st.pieces[id].side !== side && st.pieces[id].type !== 'W')) pushTurn(out, p, b, L, pr);
      }
    }
    if (p.type === 'L') for (const d of ALL8) {
      const t = p.sq + 3 * d, id = st.board[t];
      if (id < 0) continue;
      const q = st.pieces[id];
      if (q.side === side || q.type === 'W') continue;
      const m1 = pieceAt(st, p.sq + d), m2 = pieceAt(st, p.sq + 2 * d);
      if ((m1 && m1.type === 'W') || (m2 && m2.type === 'W')) continue;
      out.push({ kind: 'strike', from: p.sq, target: t });
    }
    if (p.type === 'H' && !p.swapUsed) for (const d of ALL8) {
      let s = p.sq + d;
      while (st.board[s] === -1) s += d;
      const id = st.board[s]; if (id < 0) continue;
      const q = st.pieces[id];
      if (q.side !== side || !PIECES[q.type].swap) continue;
      if (q.type === 'W' && (isLocked(st, q) || (enemyK >= 0 && adjacent(enemyK, p.sq)))) continue;
      if (q.type === 'P' && rankOf(p.sq) === pr) for (const t of PROMO_TYPES) out.push({ kind: 'swap', pope: p.id, target: q.id, promo: t });
      else out.push({ kind: 'swap', pope: p.id, target: q.id });
    }
    if (p.type === 'J' && p.cargo !== null) for (const d of ALL8) {
      const to = p.sq + d; if (st.board[to] !== -1) continue;
      const c = st.pieces[p.cargo];
      if (c.type === 'P' && rankOf(to) === pr) for (const t of PROMO_TYPES) out.push({ kind: 'unload', jug: p.id, to, promo: t });
      else out.push({ kind: 'unload', jug: p.id, to });
    }
  }
  genCastles(st, out);
  return out;
}
function pushTurn(out, p, b, launch, pr) {
  const m = { kind: 'move', from: b.from, to: b.to };
  if (b.ep) m.enPassant = true;
  if (launch !== null) m.launchTo = launch;
  const fin = launch !== null ? launch : b.to;
  if (p.type === 'P' && rankOf(fin) === pr) for (const t of PROMO_TYPES) out.push({ ...m, promo: t });
  else out.push(m);
}
function castleInfo(st, side, wing) {
  const r0 = side === 'w' ? 0 : 13, dir = wing === 'A' ? -1 : 1;
  const kid = st.kingId[side]; if (kid < 0) return { ok: false, reason: 'noKing', blockers: [] };
  const k = st.pieces[kid]; const ksq = k.sq;
  const rsq = ksq + dir * (wing === 'A' ? 6 : 5);
  if (!st.castling[side + wing]) return { ok: false, reason: 'rights', blockers: [] };
  const blockers = [];
  for (let s = ksq + dir; s !== rsq; s += dir) if (st.board[s] !== -1) blockers.push(s);
  if (blockers.length) return { ok: false, reason: 'blocked', blockers };
  const en = opp(side);
  if (isAttacked(st, en, ksq)) return { ok: false, reason: 'inCheck', blockers: [] };
  for (const s of [ksq + dir, ksq + 2 * dir]) if (isAttacked(st, en, s)) return { ok: false, reason: 'attacked', blockers: [], square: s };
  return { ok: true, king: ksq + 2 * dir, rook: ksq + dir };
}
function genCastles(st, out) {
  for (const wing of ['A', 'L']) if (castleInfo(st, st.sideToMove, wing).ok) out.push({ kind: 'castle', wing });
}

/** Is square t attacked by side `by` (as if an enemy piece stood on it)? Covers R9 incl. catapult threats. */
function isAttacked(st, by, t) {
  const P = st.pieces, B = st.board;
  const fwd = by === 'w' ? 16 : -16;
  for (const o of [-fwd - 1, -fwd + 1]) { const id = B[t + o]; if (id >= 0 && P[id].side === by && P[id].type === 'P') return true; }
  for (const o of KNIGHT) { const id = B[t + o]; if (id >= 0) { const q = P[id]; if (q.side === by && (q.type === 'N' || q.type === 'V')) return true; } }
  for (const d of ALL8) {
    const id = B[t + d];
    if (id >= 0) {
      const q = P[id];
      if (q.side === by) {
        if (q.type === 'K' || q.type === 'A' || (q.type === 'J' && q.cargo !== null)) return true;
        if (q.type === 'L' && ORTH.includes(d)) return true;
        if (q.type === 'S' && DIAG.includes(d)) return true;
      }
    }
    // slider along d
    let s = t + d, sid = B[s];
    while (sid === -1) { s += d; sid = B[s]; }
    if (sid >= 0) {
      const q = P[sid];
      if (q.side === by) {
        const orth = ORTH.includes(d);
        if (q.type === 'Q') return true;
        if (orth && (q.type === 'R' || (q.type === 'J' && q.cargo === null))) return true;
        if (!orth && (q.type === 'B' || q.type === 'H')) return true;
      }
    }
    // assassin leap: assassin at t-2d, pawn at t-d
    const mid = B[t - d];
    if (mid >= 0 && P[mid].type === 'P') { const a = B[t - 2 * d]; if (a >= 0 && P[a].side === by && P[a].type === 'A') return true; }
    // scout 2-step
    if (DIAG.includes(d)) { const sc = B[t - 2 * d]; if (sc >= 0 && P[sc].side === by && P[sc].type === 'S') return true; }
    // ballista strike
    const bl = B[t - 3 * d];
    if (bl >= 0 && P[bl].side === by && P[bl].type === 'L') {
      const a = B[t - d], b = B[t - 2 * d];
      if (!(a >= 0 && P[a].type === 'W') && !(b >= 0 && P[b].type === 'W')) return true;
    }
  }
  // catapult threats
  const balls = ballistas(st, by);
  if (balls.length && balls.some((b) => Math.abs(b.sq - t) < 16 * 4 + 4 && Math.max(Math.abs(((b.sq & 15) - (t & 15))), Math.abs((b.sq >> 4) - (t >> 4))) <= 3)) {
    let cache = null;
    for (const d of ALL8) {
      const m = t - 2 * d;
      if (B[m] === -2 || !balls.some((b) => adjacent(b.sq, m))) continue;
      if (!cache) {
        cache = [];
        for (const p of P) {
          if (p.dead || p.side !== by || p.sq === null || !PIECES[p.type].catapult) continue;
          const items = []; genBase(st, p, items);
          for (const x of items) if (x.load < 0 && x.loadBy < 0) cache.push({ id: p.id, to: x.to, dir: x.dir });
        }
      }
      for (const c of cache) if (c.to === m && c.dir === d && balls.some((b) => b.id !== c.id && adjacent(b.sq, m))) return true;
    }
  }
  return false;
}

return Object.assign({}, { "genBase": genBase, "genPseudo": genPseudo, "castleInfo": castleInfo, "isAttacked": isAttacked, "kingSq": kingSq, "isLocked": isLocked });
};
__defs["packages/engine/src/apply.js"] = function () {
const { sqOf, rankOf, promoRank, opp, fwdOf, sqName } = __r("packages/engine/src/board.js");
const { PROMO_TYPES, PIECES } = __r("packages/engine/src/registry.js");
const { sanitizeCastling } = __r("packages/engine/src/state.js");

/** In-place move with undo journal. Does not touch hash/history (see finalize). */
function makeMove(st, mv) {
  const P = st.pieces, B = st.board;
  const u = { saved: new Map(), board: [], captured: [], ply: st.ply, side: st.sideToMove, ep: st.ep, castling: st.castling,
    hc: st.halfmoveClock, promoted: null, hash: st.hash, last: st.last };
  const save = (p) => { if (!u.saved.has(p.id)) u.saved.set(p.id, { ...p }); };
  const setB = (s, v) => { u.board.push(s, B[s]); B[s] = v; };
  const kill = (q) => {
    save(q); if (q.sq !== null) setB(q.sq, -1);
    q.sq = null; q.dead = true; u.captured.push(q.id);
    if (q.type === 'J' && q.cargo !== null) { const c = P[q.cargo]; save(c); c.dead = true; c.sq = null; u.captured.push(c.id); q.cargo = null; }
  };
  const promote = (p, t) => { if (p.type === 'P' && rankOf(p.sq) === promoRank(p.side)) { save(p); p.type = PROMO_TYPES.includes(t) ? t : 'Q'; u.promoted = p.id; } };
  st.castling = { ...st.castling };
  let newEp = null, pawnMove = false;
  switch (mv.kind) {
    case 'move': {
      const p = P[B[mv.from]]; save(p); pawnMove = p.type === 'P';
      if (mv.enPassant) kill(P[st.ep.pawnId]);
      else { const id = B[mv.to]; if (id >= 0) kill(P[id]); }
      setB(mv.from, -1); setB(mv.to, p.id); p.sq = mv.to;
      if (p.type === 'W') p.lastMovedPly = st.ply;
      if (p.type === 'P' && mv.launchTo === undefined) {
        const f = fwdOf(p.side), steps = (mv.to - mv.from) / f;
        if (Number.isInteger(steps) && steps >= 2) { const passed = []; for (let k = 1; k < steps; k++) passed.push(mv.from + f * k); newEp = { pawnId: p.id, passed, expiresPly: st.ply + 1 }; }
      }
      if (mv.launchTo !== undefined) {
        const id = B[mv.launchTo]; if (id >= 0) kill(P[id]);
        setB(mv.to, -1); setB(mv.launchTo, p.id); p.sq = mv.launchTo;
      }
      promote(p, mv.promo);
      break;
    }
    case 'castle': {
      const side = st.sideToMove, k = P[st.kingId[side]], dir = mv.wing === 'A' ? -1 : 1;
      const rsq = k.sq + dir * (mv.wing === 'A' ? 6 : 5), r = P[B[rsq]];
      save(k); save(r);
      setB(k.sq, -1); setB(r.sq, -1);
      k.sq += 2 * dir; r.sq = k.sq - dir; setB(k.sq, k.id); setB(r.sq, r.id);
      break;
    }
    case 'strike': kill(P[B[mv.target]]); break;
    case 'swap': {
      const a = P[mv.pope], b = P[mv.target]; save(a); save(b);
      const sa = a.sq, sb = b.sq; setB(sa, b.id); setB(sb, a.id); a.sq = sb; b.sq = sa; a.swapUsed = true;
      if (b.type === 'W') b.lastMovedPly = st.ply;
      promote(b, mv.promo);
      break;
    }
    case 'load': {
      const j = P[mv.jug], c = P[mv.passenger]; save(j); save(c); pawnMove = mv.by === 'piece' && c.type === 'P';
      if (mv.by === 'jug') { const js = j.sq; setB(js, -1); setB(c.sq, j.id); j.sq = c.sq; }
      else setB(c.sq, -1);
      c.sq = null; j.cargo = c.id;
      break;
    }
    case 'unload': {
      const j = P[mv.jug], c = P[j.cargo]; save(j); save(c);
      c.sq = mv.to; setB(mv.to, c.id); j.cargo = null; promote(c, mv.promo);
      break;
    }
  }
  st.ep = newEp;
  st.halfmoveClock = pawnMove || u.captured.length || u.promoted !== null ? 0 : st.halfmoveClock + 1;
  st.ply += 1; st.sideToMove = opp(st.sideToMove);
  sanitizeCastling(st);
  return u;
}
function unmakeMove(st, u) {
  for (let i = u.board.length - 2; i >= 0; i -= 2) st.board[u.board[i]] = u.board[i + 1];
  for (const [id, snap] of u.saved) Object.assign(st.pieces[id], snap);
  st.ply = u.ply; st.sideToMove = u.side; st.ep = u.ep; st.castling = u.castling; st.halfmoveClock = u.hc; st.hash = u.hash; st.last = u.last;
}

return Object.assign({}, { "makeMove": makeMove, "unmakeMove": unmakeMove });
};
__defs["packages/engine/src/legal.js"] = function () {
const { opp, sqName, sqFromName } = __r("packages/engine/src/board.js");
const { genPseudo, isAttacked, kingSq } = __r("packages/engine/src/movegen.js");
const { makeMove, unmakeMove } = __r("packages/engine/src/apply.js");
const { clone, finalize } = __r("packages/engine/src/state.js");

const clean = (m) => m;
/** All legal turns. Uses make/unmake on the passed state and restores it exactly. */
function legalMoves(st) {
  const side = st.sideToMove, en = opp(side), out = [];
  for (const m of genPseudo(st)) {
    const u = makeMove(st, m);
    const ks = kingSq(st, side);
    const ok = ks < 0 || !isAttacked(st, en, ks);
    unmakeMove(st, u);
    if (ok) out.push(clean(m));
  }
  return out;
}
const inCheck = (st, side = st.sideToMove) => { const k = kingSq(st, side); return k >= 0 && isAttacked(st, opp(side), k); };
function moveKey(m) {
  return [m.kind, m.from, m.to, m.launchTo, m.promo, m.enPassant ? 1 : 0, m.wing, m.target, m.pope, m.jug, m.passenger, m.by].join('|');
}
function findLegal(st, like, list = legalMoves(st)) {
  const k = moveKey(like); return list.find((m) => moveKey(m) === k) || null;
}
function applyMove(st, mv) {
  const legal = legalMoves(st);
  const m = findLegal(st, mv, legal);
  if (!m) { const e = new Error('illegal move'); e.illegal = true; throw e; }
  return applyUnchecked(st, m);
}
function applyUnchecked(st, m, info = null) {
  const n = clone(st);
  const before = st;
  const u = makeMove(n, m);
  n.hash = ''; finalize(n);
  n.last = { move: m, captured: u.captured.map((id) => ({ id, type: before.pieces[id].type, side: before.pieces[id].side })), promoted: u.promoted };
  return n;
}
function perft(st, depth) {
  if (depth === 0) return 1;
  const moves = legalMoves(st);
  if (depth === 1) return moves.length;
  let n = 0;
  for (const m of moves) { const u = makeMove(st, m); n += perft(st, depth - 1); unmakeMove(st, u); }
  return n;
}

function moveToJSON(m) {
  const o = { kind: m.kind };
  for (const k of ['from', 'to', 'launchTo', 'target']) if (m[k] !== undefined) o[k] = k === 'target' && m.kind === 'strike' || k !== 'target' ? sqName(m[k]) : m[k];
  for (const k of ['promo', 'wing', 'pope', 'jug', 'passenger', 'by']) if (m[k] !== undefined) o[k] = m[k];
  if (m.kind === 'swap') o.target = m.target;
  if (m.enPassant) o.enPassant = true;
  return o;
}
function moveFromJSON(j) {
  const o = { kind: j.kind };
  for (const k of ['from', 'to', 'launchTo']) if (j[k] !== undefined) { o[k] = sqFromName(j[k]); if (o[k] < 0) throw new Error('bad square'); }
  if (j.kind === 'strike') { o.target = sqFromName(j.target); if (o.target < 0) throw new Error('bad square'); }
  else if (j.target !== undefined) o.target = j.target;
  for (const k of ['promo', 'wing', 'pope', 'jug', 'passenger', 'by']) if (j[k] !== undefined) o[k] = j[k];
  if (j.enPassant) o.enPassant = true;
  return o;
}

/** Id-independent move form (squares only): used between a position text (whose ids are renumbered) and the game's own ids. */
function moveToSqForm(st, m) {
  const P = st.pieces; const o = { ...m };
  if (m.kind === 'swap') { o.popeSq = P[m.pope].sq; o.targetSq = P[m.target].sq; delete o.pope; delete o.target; }
  if (m.kind === 'load') { o.jugSq = P[m.jug].sq; o.passengerSq = P[m.passenger].sq === null ? P[m.jug].sq : P[m.passenger].sq; delete o.jug; delete o.passenger; }
  if (m.kind === 'unload') { o.jugSq = P[m.jug].sq; delete o.jug; }
  return o;
}
function moveFromSqForm(st, j) {
  const B = st.board; const o = { ...j };
  if (j.kind === 'swap') { o.pope = B[j.popeSq]; o.target = B[j.targetSq]; delete o.popeSq; delete o.targetSq; }
  if (j.kind === 'load') { o.jug = B[j.jugSq]; o.passenger = j.by === 'jug' ? B[j.passengerSq] : B[j.passengerSq]; delete o.jugSq; delete o.passengerSq; }
  if (j.kind === 'unload') { o.jug = B[j.jugSq]; delete o.jugSq; }
  return o;
}

return Object.assign({}, { "moveToJSON": moveToJSON, "moveFromJSON": moveFromJSON, "legalMoves": legalMoves, "moveKey": moveKey, "findLegal": findLegal, "applyMove": applyMove, "applyUnchecked": applyUnchecked, "perft": perft, "moveToSqForm": moveToSqForm, "moveFromSqForm": moveFromSqForm, "inCheck": inCheck });
};
__defs["packages/engine/src/status.js"] = function () {
const { opp, sqName } = __r("packages/engine/src/board.js");
const { legalMoves, inCheck, applyUnchecked } = __r("packages/engine/src/legal.js");
const { PIECES } = __r("packages/engine/src/registry.js");

function insufficientMaterial(st) {
  return st.pieces.every((p) => p.dead || p.type === 'K' || p.type === 'W');
}
function getStatus(st, moves = legalMoves(st)) {
  const chk = inCheck(st);
  if (moves.length === 0) return chk ? { kind: 'checkmate', winner: opp(st.sideToMove), reason: 'checkmate' } : { kind: 'stalemate', reason: 'stalemate' };
  if (insufficientMaterial(st)) return { kind: 'draw', reason: 'insufficient-material' };
  if (st.halfmoveClock >= 100) return { kind: 'draw', reason: 'fifty-move' };
  if (st.history.filter((h) => h === st.hash).length >= 3) return { kind: 'draw', reason: 'threefold' };
  return chk ? { kind: 'check' } : { kind: 'ongoing' };
}
const L = (p) => (p.type === 'P' ? '' : p.type);
/** Long algebraic notation (Section 7.4), with + / # suffix. */
function toNotation(st, m) {
  const P = st.pieces, B = st.board; let s = '';
  const at = (sq) => (B[sq] >= 0 ? P[B[sq]] : null);
  switch (m.kind) {
    case 'move': {
      const p = at(m.from); const tgt = m.enPassant ? null : at(m.to);
      s = L(p) + sqName(m.from) + (tgt ? 'x' : '-') + sqName(m.to) + (m.enPassant ? 'e.p.' : '');
      if (m.launchTo !== undefined) s += '~' + (at(m.launchTo) ? 'x' : '') + sqName(m.launchTo);
      if (m.promo) s += '=' + m.promo;
      break;
    }
    case 'castle': s = m.wing === 'L' ? 'O-O' : 'O-O-O'; break;
    case 'strike': s = 'L' + sqName(m.from) + '*' + sqName(m.target); break;
    case 'swap': { const a = P[m.pope], b = P[m.target]; s = 'H' + sqName(a.sq) + '<>' + L(b) + sqName(b.sq) + (m.promo ? '=' + m.promo : ''); break; }
    case 'load': { const j = P[m.jug], c = P[m.passenger]; s = m.by === 'jug' ? 'J' + sqName(j.sq) + '^' + L(c) + sqName(c.sq) : L(c) + sqName(c.sq) + '^J' + sqName(j.sq); break; }
    case 'unload': { const j = P[m.jug]; s = 'J' + sqName(j.sq) + 'v' + sqName(m.to) + (m.promo ? '=' + m.promo : ''); break; }
  }
  const n = applyUnchecked(st, m);
  const mv = legalMoves(n);
  if (inCheck(n)) s += mv.length ? '+' : '#';
  return s;
}
/** Plain-language description for the event log. */
function describe(st, m) {
  const P = st.pieces, B = st.board, nm = (p) => PIECES[p.type].name;
  const at = (sq) => (B[sq] >= 0 ? P[B[sq]] : null);
  const w = (p) => (p.side === 'w' ? 'White' : 'Black');
  switch (m.kind) {
    case 'move': {
      const p = at(m.from), t = m.enPassant ? P[st.ep.pawnId] : at(m.to);
      let s = `${w(p)} ${nm(p)} ${sqName(m.from)} to ${sqName(m.to)}`;
      if (t) s += t.type === 'J' && t.cargo !== null ? `, captured loaded Juggernaut: Juggernaut and ${nm(P[t.cargo])} lost` : `, captured ${nm(t)}`;
      if (m.launchTo !== undefined) { const l = at(m.launchTo); s += `, then catapulted to ${sqName(m.launchTo)}` + (l ? (l.type === 'J' && l.cargo !== null ? `, capturing a loaded Juggernaut (both lost)` : `, capturing ${nm(l)}`) : ''); }
      if (m.promo) s += `, promoted to ${PIECES[m.promo].name}`;
      return s;
    }
    case 'castle': return `${w({ side: st.sideToMove })} castled ${m.wing === 'L' ? 'toward the l-file Rook' : 'toward the a-file Rook'}`;
    case 'strike': { const b = at(m.from), t = at(m.target); return `${w(b)} Ballista on ${sqName(m.from)} struck ${nm(t)} on ${sqName(m.target)}` + (t.type === 'J' && t.cargo !== null ? ` (Juggernaut and ${nm(P[t.cargo])} lost)` : ''); }
    case 'swap': { const a = P[m.pope], b = P[m.target]; return `Pope on ${sqName(a.sq)} swapped with ${nm(b)} on ${sqName(b.sq)}` + (m.promo ? `, promoted to ${PIECES[m.promo].name}` : ''); }
    case 'load': { const j = P[m.jug], c = P[m.passenger]; return `${nm(c)} loaded into Juggernaut` ; }
    case 'unload': { const j = P[m.jug], c = P[j.cargo]; return `Juggernaut on ${sqName(j.sq)} unloaded ${nm(c)} to ${sqName(m.to)}` + (m.promo ? `, promoted to ${PIECES[m.promo].name}` : ''); }
  }
  return '';
}

return Object.assign({}, { "insufficientMaterial": insufficientMaterial, "getStatus": getStatus, "toNotation": toNotation, "describe": describe });
};
__defs["packages/engine/src/explain.js"] = function () {
const { sqName, adjacent, opp } = __r("packages/engine/src/board.js");
const { genPseudo, kingSq, isLocked, castleInfo } = __r("packages/engine/src/movegen.js");
const { legalMoves, inCheck } = __r("packages/engine/src/legal.js");
const { makeMove, unmakeMove } = __r("packages/engine/src/apply.js");
const { isAttacked } = __r("packages/engine/src/movegen.js");
const { PIECES } = __r("packages/engine/src/registry.js");

/** Machine-readable reason an attempted move is illegal. attempt: {from,to} squares (ints) | {kind:'swap',pope} | {kind:'castle',wing}. */
function explainIllegal(st, a) {
  const R = (code, rule, extra = {}) => ({ code, rule, ...extra });
  if (a.kind === 'swap') { const p = st.pieces[a.pope]; if (!p || p.type !== 'H') return R('NOT_A_POPE', 'R8'); if (p.swapUsed) return R('SWAP_USED', 'R8'); }
  if (a.kind === 'castle') { const i = castleInfo(st, st.sideToMove, a.wing); return i.ok ? R('LEGAL', 'R13') : R('CASTLE_' + i.reason.toUpperCase(), 'R9', { squares: (i.blockers || []).map(sqName) }); }
  const id = st.board[a.from]; if (id === undefined || id < 0) return R('NO_PIECE', 'R13');
  const p = st.pieces[id];
  if (p.side !== st.sideToMove) return R('NOT_YOUR_TURN', 'R13');
  const tid = st.board[a.to];
  if (tid >= 0 && st.pieces[tid].type === 'W' && st.pieces[tid].side !== p.side) return R('WALL_UNCAPTURABLE', 'R10');
  if (tid >= 0 && st.pieces[tid].side === p.side && !(st.pieces[tid].type === 'J')) return R('FRIENDLY_OCCUPIED', 'R13');
  if (p.type === 'W') {
    if (isLocked(st, p)) return R('WALL_LOCKED', 'R10');
    const ek = kingSq(st, opp(p.side)); if (ek >= 0 && adjacent(ek, a.to)) return R('WALL_NEAR_KING', 'R10');
  }
  const pseudo = genPseudo(st).filter((m) => m.kind === 'move' && m.from === a.from && m.to === a.to);
  if (pseudo.length) {
    const side = st.sideToMove; let ok = false;
    for (const m of pseudo) { const u = makeMove(st, m); const k = kingSq(st, side); if (k < 0 || !isAttacked(st, opp(side), k)) ok = true; unmakeMove(st, u); }
    return ok ? R('LEGAL', 'R13') : R('LEAVES_KING_IN_CHECK', 'R13');
  }
  if (p.type === 'P') return R('PAWN_GEOMETRY', 'R1');
  return R('NOT_A_LEGAL_MOVE_FOR_PIECE', 'R13', { piece: PIECES[p.type].name });
}

return Object.assign({}, { "explainIllegal": explainIllegal });
};
__defs["packages/engine/src/index.js"] = function () {








const ENGINE_VERSION = '1.0.0';

return Object.assign({}, __r("packages/engine/src/board.js"), { "PIECES": __r("packages/engine/src/registry.js").PIECES, "PROMO_TYPES": __r("packages/engine/src/registry.js").PROMO_TYPES, "TYPE_ORDER": __r("packages/engine/src/registry.js").TYPE_ORDER, "FORMATION": __r("packages/engine/src/registry.js").FORMATION, "newGame": __r("packages/engine/src/state.js").newGame, "serialize": __r("packages/engine/src/state.js").serialize, "deserialize": __r("packages/engine/src/state.js").deserialize, "computeHash": __r("packages/engine/src/state.js").computeHash, "hashNum": __r("packages/engine/src/state.js").hashNum, "hashNumFromString": __r("packages/engine/src/state.js").hashNumFromString, "clone": __r("packages/engine/src/state.js").clone, "legalMoves": __r("packages/engine/src/legal.js").legalMoves, "applyMove": __r("packages/engine/src/legal.js").applyMove, "applyUnchecked": __r("packages/engine/src/legal.js").applyUnchecked, "perft": __r("packages/engine/src/legal.js").perft, "inCheck": __r("packages/engine/src/legal.js").inCheck, "findLegal": __r("packages/engine/src/legal.js").findLegal, "moveKey": __r("packages/engine/src/legal.js").moveKey, "moveToJSON": __r("packages/engine/src/legal.js").moveToJSON, "moveFromJSON": __r("packages/engine/src/legal.js").moveFromJSON, "moveToSqForm": __r("packages/engine/src/legal.js").moveToSqForm, "moveFromSqForm": __r("packages/engine/src/legal.js").moveFromSqForm, "makeMove": __r("packages/engine/src/apply.js").makeMove, "unmakeMove": __r("packages/engine/src/apply.js").unmakeMove, "genPseudo": __r("packages/engine/src/movegen.js").genPseudo, "genBase": __r("packages/engine/src/movegen.js").genBase, "isAttacked": __r("packages/engine/src/movegen.js").isAttacked, "kingSq": __r("packages/engine/src/movegen.js").kingSq, "castleInfo": __r("packages/engine/src/movegen.js").castleInfo, "isLocked": __r("packages/engine/src/movegen.js").isLocked, "getStatus": __r("packages/engine/src/status.js").getStatus, "toNotation": __r("packages/engine/src/status.js").toNotation, "describe": __r("packages/engine/src/status.js").describe, "insufficientMaterial": __r("packages/engine/src/status.js").insufficientMaterial, "explainIllegal": __r("packages/engine/src/explain.js").explainIllegal, "ENGINE_VERSION": ENGINE_VERSION });
};
__defs["packages/ai/src/eval.js"] = function () {
const { PIECES, rankOf, fileOf, ALL8, opp } = __r("packages/engine/src/index.js");
// All numbers are starting guesses, kept in one tunable config (Section 8.3).
const CFG = { tempo: 10, popeSwap: 90, bishopPair: 30, ballistaLine: 15, loadedBase: 380, loadedFrac: 0.9, startNPM: 15980,
  openFile: 15, wallShelter: 6, center: 3, pawnMg: 2, pawnEg: 5 };
const VAL = { K: 0, Q: 950, R: 500, B: 330, N: 320, P: 100, W: 0, H: 400, A: 360, J: 520, L: 450, S: 300, V: 340 }; // mirrors the registry (checked by tests)
const pieceValue = (t) => VAL[t];
function evaluate(st) {
  const P = st.pieces, B = st.board; let mg = 0, eg = 0, npm = 0;
  const pawnFiles = { w: new Uint8Array(12), b: new Uint8Array(12) }, bishops = { w: 0, b: 0 };
  for (const p of P) if (!p.dead && p.sq !== null && p.type === 'P') pawnFiles[p.side][fileOf(p.sq)] = 1;
  for (const p of P) {
    if (p.dead || p.sq === null) continue;
    const sg = p.side === 'w' ? 1 : -1, t = p.type, f = fileOf(p.sq), r = rankOf(p.sq), prog = p.side === 'w' ? r : 13 - r;
    let v = VAL[t], m = 0, e = 0;
    if (t === 'J' && p.cargo !== null) { const c = P[p.cargo]; v = CFG.loadedBase + CFG.loadedFrac * VAL[c.type]; npm += VAL[c.type] * 0.9; if (c.type === 'P') { e += prog * 6; } }
    if (t !== 'P' && t !== 'K') npm += v;
    const dist = Math.max(Math.abs(f - 5.5), Math.abs(r - 6.5));
    switch (t) {
      case 'P': m += prog * CFG.pawnMg; e += prog * CFG.pawnEg + (prog >= 10 ? 30 : 0); break;
      case 'K': m -= Math.max(0, prog - 2) * 8; e += (6 - dist) * 4; break;
      case 'R': if (!pawnFiles[p.side][f]) m += CFG.openFile; break;
      case 'B': bishops[p.side]++; m += (6 - dist) * CFG.center; break;
      case 'H': m += (6 - dist) * 2; break;
      case 'W': { const k = st.kingId[p.side]; if (k >= 0 && P[k].sq !== null) { const kd = Math.max(Math.abs(fileOf(P[k].sq) - f), Math.abs(rankOf(P[k].sq) - r)); if (kd <= 2) m += CFG.wallShelter; } break; }
      case 'L': for (const d of ALL8) { const id = B[p.sq + 3 * d]; if (id >= 0 && P[id].side !== p.side && P[id].type !== 'W') m += CFG.ballistaLine, e += CFG.ballistaLine; } break;
      case 'A': e += 25; m += (6 - dist) * 1; break;
      case 'S': m += (6 - dist) * 2; break;
      default: m += (6 - dist) * CFG.center;
    }
    mg += sg * (v + m); eg += sg * (v + e);
  }
  const phase = Math.min(1, npm / CFG.startNPM);
  for (const p of P) if (!p.dead && p.type === 'H' && !p.swapUsed) { const x = (p.side === 'w' ? 1 : -1) * CFG.popeSwap * phase; mg += x; eg += x; }
  for (const s of ['w', 'b']) if (bishops[s] >= 2) { const x = (s === 'w' ? 1 : -1) * CFG.bishopPair; mg += x; eg += x; }
  let sc = mg * phase + eg * (1 - phase);
  // fortress damping: only walls + king + pawns left on the weaker side
  return Math.round(st.sideToMove === 'w' ? sc + CFG.tempo : -sc + CFG.tempo);
}

return Object.assign({}, { "evaluate": evaluate, "CFG": CFG, "pieceValue": pieceValue });
};
__defs["packages/ai/src/search.js"] = function () {
const { legalMoves, genPseudo, kingSq, isAttacked, inCheck, makeMove, unmakeMove, hashNum, hashNumFromString, opp, insufficientMaterial } = __r("packages/engine/src/index.js");
const { evaluate, pieceValue } = __r("packages/ai/src/eval.js");
const MATE = 100000, INF = 1e9;
class Abort extends Error {}
class Searcher {
  constructor(st, opts) {
    this.st = st; this.o = opts; this.nodes = 0; this.tt = new Map(); this.killers = []; this.hist = new Map();
    this.deadline = opts.deadline; this.nodeCap = opts.nodeCap || Infinity; this.path = []; this.rootSide = st.sideToMove; this.hcount = new Map(); for (const h of st.history) { const k = hashNumFromString(h); this.hcount.set(k, (this.hcount.get(k) || 0) + 1); }
    this.blindSL = !!opts.blindStrikeLaunch; this.blindSW = !!opts.blindSwapLoad; this.qMax = opts.qDepth;
  }
  tick() { if ((++this.nodes & 127) === 0 && (Date.now() > this.deadline || this.nodes > this.nodeCap)) throw new Abort(); }
  gen(st, ply) { // pseudo-legal moves, with the AI's "blind spots" applied to the opponent's replies
    const all = genPseudo(st);
    if (ply > 0 && st.sideToMove !== this.rootSide && (this.blindSL || this.blindSW)) {
      const f = all.filter((m) => !(this.blindSL && (m.kind === 'strike' || m.launchTo !== undefined)) && !(this.blindSW && (m.kind === 'swap' || m.kind === 'load' || m.kind === 'unload')));
      return { moves: f, fallback: all };
    }
    return { moves: all, fallback: null };
  }
  safe(st, side) { const k = kingSq(st, side); return k < 0 || !isAttacked(st, opp(side), k); }
  victim(st, m) {
    let v = 0; const P = st.pieces, B = st.board;
    const val = (id) => { if (id < 0) return 0; const q = P[id]; let x = pieceValue(q.type); if (q.type === 'J' && q.cargo !== null) x += pieceValue(P[q.cargo].type); return x; };
    if (m.kind === 'strike') return val(B[m.target]);
    if (m.kind === 'move') { v = m.enPassant ? 100 : val(B[m.to]); if (m.launchTo !== undefined) v += val(B[m.launchTo]); }
    return v;
  }
  score(st, m, ply, ttm) {
    if (ttm && same(m, ttm)) return 1e7;
    let s = 0; const v = this.victim(st, m);
    if (v > 0) { const att = m.kind === 'move' ? pieceValue(st.pieces[st.board[m.from]].type) : m.kind === 'strike' ? 0 : 0; s += 1e5 + v * 10 - att; }
    if (m.promo) s += 9e4 + pieceValue(m.promo);
    const k = this.killers[ply]; if (k && (same(m, k[0]) || same(m, k[1]))) s += 5e4;
    s += this.hist.get(hk(m)) || 0;
    return s;
  }
  order(st, moves, ply, ttm) { const sc = moves.map((m) => [this.score(st, m, ply, ttm), m]); sc.sort((a, b) => b[0] - a[0]); return sc.map((x) => x[1]); }
  q(st, alpha, beta, ply, qd) {
    this.tick();
    const side = st.sideToMove, chk = inCheck(st);
    let stand = -INF;
    if (!chk) { stand = evaluate(st); if (stand >= beta) return stand; if (stand > alpha) alpha = stand; if (qd <= 0) return stand; }
    else if (qd <= -2) return evaluate(st);
    let { moves } = this.gen(st, ply);
    if (!chk) moves = moves.filter((m) => this.victim(st, m) > 0 || m.promo);
    moves = this.order(st, moves, ply, null);
    let best = chk ? -INF : stand, legal = 0;
    for (const m of moves) {
      const u = makeMove(st, m);
      if (!this.safe(st, side)) { unmakeMove(st, u); continue; }
      legal++;
      const sc = -this.q(st, -beta, -alpha, ply + 1, qd - 1); unmakeMove(st, u);
      if (sc > best) { best = sc; if (sc > alpha) { alpha = sc; if (alpha >= beta) break; } }
    }
    if (chk && !legal) { return -MATE + ply; }
    return best;
  }
  negamax(st, depth, alpha, beta, ply) {
    this.tick();
    const hash = hashNum(st);
    if (ply > 0) {
      if (st.halfmoveClock >= 100 || insufficientMaterial(st)) return 0;
      let rep = 0; for (const h of this.path) if (h === hash) rep++;
      if (rep >= 1 || (this.hcount.get(hash) || 0) >= 2) return 0;
    }
    const side = st.sideToMove, chk = inCheck(st);
    if (chk) depth++;
    if (depth <= 0) return this.q(st, alpha, beta, ply, this.qMax);
    const e = this.tt.get(hash); let ttm = null;
    if (e) { ttm = e.move; if (e.depth >= depth && ply > 0) { if (e.flag === 0) return e.score; if (e.flag === 1 && e.score >= beta) return e.score; if (e.flag === 2 && e.score <= alpha) return e.score; } }
    const g = this.gen(st, ply);
    const a0 = alpha; let best = -INF, bm = null, i = 0, legal = 0;
    this.path.push(hash);
    try {
      for (let pass = 0; pass < 2; pass++) {
        const list = pass === 0 ? g.moves : g.fallback; if (!list || (pass === 1 && legal > 0)) break;
        const moves = this.order(st, list, ply, ttm);
        for (const m of moves) {
          const quiet = this.victim(st, m) === 0 && !m.promo;
          const u = makeMove(st, m);
          if (!this.safe(st, side)) { unmakeMove(st, u); continue; }
          legal++;
          let d = depth - 1, sc;
          if (i >= 4 && depth >= 3 && quiet && !chk && this.o.lmr) d -= 1;
          if (i === 0) sc = -this.negamax(st, d, -beta, -alpha, ply + 1);
          else { sc = -this.negamax(st, d, -alpha - 1, -alpha, ply + 1); if (sc > alpha && (d < depth - 1 || sc < beta)) sc = -this.negamax(st, depth - 1, -beta, -alpha, ply + 1); }
          unmakeMove(st, u); i++;
          if (sc > best) { best = sc; bm = m; if (sc > alpha) { alpha = sc; if (alpha >= beta) { if (quiet) { const k = this.killers[ply] || (this.killers[ply] = [null, null]); if (!same(k[0], m)) { k[1] = k[0]; k[0] = m; } this.hist.set(hk(m), (this.hist.get(hk(m)) || 0) + depth * depth); } break; } } }
        }
        if (legal > 0) break;
      }
    } finally { this.path.pop(); }
    if (!legal) return chk ? -MATE + ply : 0;
    this.tt.set(hash, { depth, score: best, flag: best >= beta ? 1 : best <= a0 ? 2 : 0, move: bm });
    return best;
  }
  /** Search all legal root moves, returning the top-K [{move,score}] (exact), sorted. */
  root(depth, K, prev) {
    const st = this.st; const side = st.sideToMove;
    const moves = prev ? prev.map((x) => x.move) : this.order(st, legalMoves(st), 0, null);
    const res = []; let kth = -INF;
    for (const m of moves) {
      const u = makeMove(st, m);
      const alpha = res.length >= K ? kth - 1 : -INF;
      const sc = -this.negamax(st, depth - 1, -INF, -alpha, 1);
      unmakeMove(st, u);
      if (res.length < K || sc > kth) { res.push({ move: m, score: sc }); res.sort((a, b) => b.score - a.score); if (res.length > K) res.length = K; kth = res.length >= K ? res[K - 1].score : -INF; }
    }
    return res;
  }
}
const same = (a, b) => !!a && !!b && a.kind === b.kind && a.from === b.from && a.to === b.to && a.launchTo === b.launchTo && a.promo === b.promo && a.target === b.target && a.pope === b.pope && a.jug === b.jug && a.passenger === b.passenger && a.wing === b.wing && a.by === b.by;
const hk = (m) => `${m.kind}${m.from ?? m.pope ?? m.jug ?? ''}-${m.to ?? m.target ?? m.passenger ?? ''}`;


return Object.assign({}, { "same": same, "Abort": Abort, "MATE": MATE, "Searcher": Searcher });
};
__defs["packages/ai/src/levels.js"] = function () {
// Section 8.4 anchor tiers. Parameters between anchors are interpolated (depth rounded, time geometric).
const TIERS = [
  { elo: 100, name: 'Novice', depth: 1, ms: 50, q: 0, noise: 400, randomP: 0.5, K: 1, T: 0, blunder: 0, awStrike: 0, awSwap: 0, special: 0.3 },
  { elo: 300, name: 'Beginner', depth: 1, ms: 100, q: 0, noise: 300, randomP: 0.25, K: 1, T: 0, blunder: 0, awStrike: 0, awSwap: 0, special: 0.5 },
  { elo: 500, name: 'Casual', depth: 2, ms: 150, q: 0, noise: 220, randomP: 0, K: 6, T: 150, blunder: 0, awStrike: 0.25, awSwap: 0.1, special: 0.8 },
  { elo: 800, name: 'Improver', depth: 3, ms: 250, q: 2, noise: 220, randomP: 0, K: 5, T: 140, blunder: 0.22, awStrike: 0.4, awSwap: 0.2, special: 1 },
  { elo: 1100, name: 'Intermediate', depth: 4, ms: 400, q: 4, noise: 130, randomP: 0, K: 4, T: 90, blunder: 0.13, awStrike: 0.8, awSwap: 0.5, special: 1 },
  { elo: 1400, name: 'Advanced', depth: 5, ms: 700, q: 6, noise: 60, randomP: 0, K: 3, T: 40, blunder: 0.04, awStrike: 0.95, awSwap: 0.95, special: 1 },
  { elo: 1700, name: 'Expert', depth: 6, ms: 1000, q: 8, noise: 30, randomP: 0, K: 2, T: 20, blunder: 0.015, awStrike: 1, awSwap: 1, special: 1 },
  { elo: 1900, name: 'Master', depth: 7, ms: 2000, q: 8, noise: 12, randomP: 0, K: 1, T: 0, blunder: 0.005, awStrike: 1, awSwap: 1, special: 1 },
  { elo: 2100, name: 'Full strength', depth: 12, ms: 3000, q: 10, noise: 3, randomP: 0, K: 1, T: 0, blunder: 0, awStrike: 1, awSwap: 1, special: 1, variety: true },
];
const clampElo = (e) => Math.max(100, Math.min(2100, Math.round((Number(e) || 1100) / 50) * 50));
function tierName(elo) { let n = TIERS[0].name; for (const t of TIERS) if (elo >= t.elo) n = t.name; return n; }
function levelParams(eloIn) {
  const elo = clampElo(eloIn); let i = 0;
  while (i < TIERS.length - 2 && elo >= TIERS[i + 1].elo) i++;
  const a = TIERS[i], b = TIERS[i + 1], f = Math.max(0, Math.min(1, (elo - a.elo) / (b.elo - a.elo)));
  const lin = (k) => a[k] + (b[k] - a[k]) * f;
  return { elo, name: tierName(elo), depth: Math.round(lin('depth')), ms: Math.round(a.ms * Math.pow(b.ms / a.ms, f)), q: Math.round(lin('q')),
    noise: lin('noise'), randomP: lin('randomP'), K: Math.max(1, Math.round(lin('K'))), T: lin('T'), blunder: lin('blunder'),
    awStrike: lin('awStrike'), awSwap: lin('awSwap'), special: lin('special'), variety: elo >= 2100 };
}

return Object.assign({}, { "tierName": tierName, "levelParams": levelParams, "TIERS": TIERS, "clampElo": clampElo });
};
__defs["packages/ai/src/index.js"] = function () {
const { legalMoves, clone, getStatus } = __r("packages/engine/src/index.js");
const { Searcher, Abort, same } = __r("packages/ai/src/search.js");
const { levelParams, TIERS, tierName, clampElo } = __r("packages/ai/src/levels.js");
const { evaluate, pieceValue } = __r("packages/ai/src/eval.js");

function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const isSpecial = (m) => m.kind !== 'move' || m.launchTo !== undefined;
const SPECIAL_KINDS = new Set(['strike', 'swap', 'load', 'unload']);
/**
 * chooseMove(state, { elo, timeMs, seed, maxNodes?, mobile? }) -> { move, info:{depth,nodes,scoreCp,level}, candidates? }
 * Always returns a legal Move (throws if none exist).
 */
const SK = (m) => m.kind;
function styleBonus(state, m, style, r) {
  if (!style) return 0;
  const k = m.kind, launch = m.launchTo !== undefined;
  const cap = (k === 'move' && ((m.to !== undefined && state.board[m.to] >= 0) || m.enPassant)) || k === 'strike';
  switch (style) {
    case 'aggressive': return (cap ? 220 : 0) + (k === 'strike' ? 60 : 0) + (launch ? 40 : 0);
    case 'swapper': return (k === 'swap' ? 400 : 0) + (k === 'load' || k === 'unload' ? 60 : 0);
    case 'jugger': return (k === 'load' ? 300 : 0) + (k === 'unload' ? -120 : 0);
    case 'sniper': return (k === 'strike' ? 400 : 0) + (launch ? 150 : 0);
    case 'turtle': return (cap && k !== 'strike' ? -60 : 0) + (k === 'castle' ? 300 : 0) + (k === 'move' && state.pieces[state.board[m.from]] && state.pieces[state.board[m.from]].type === 'W' ? 120 : 0);
    case 'chaos': return r() * 500;
    case 'special': return (k !== 'move' ? 300 : 0) + (launch ? 150 : 0);
  }
  return 0;
}
function chooseMove(state, opts = {}) {
  const lp = levelParams(opts.elo ?? 1100); const r = rng(opts.seed ?? 1);
  const legal = legalMoves(state); if (!legal.length) throw new Error('no legal moves');
  if (legal.length === 1) return { move: legal[0], info: { depth: 0, nodes: 0, scoreCp: 0, level: lp.name } };
  const start = Date.now(), budget = Math.max(20, opts.timeMs ?? lp.ms);
  const gaps = [];
  // Weak levels: special moves are played "only by chance"
  let pool = legal;
  if (lp.special < 1) { const plain = legal.filter((m) => !isSpecial(m)); const spec = legal.filter(isSpecial); if (plain.length && r() > lp.special) pool = plain; }
  if (lp.randomP > 0) {
    if (r() < lp.randomP) return { move: pool[Math.floor(r() * pool.length)], info: { depth: 0, nodes: 0, scoreCp: 0, level: lp.name, random: true } };
    // greedy: best immediate material gain
    const s = new Searcher(clone(state), { deadline: Infinity, qDepth: 0 });
    let bestV = -1, picks = [];
    for (const m of pool) { const v = s.victim(state, m) + (m.promo ? 600 : 0); if (v > bestV) { bestV = v; picks = [m]; } else if (v === bestV) picks.push(m); }
    return { move: picks[Math.floor(r() * picks.length)], info: { depth: 1, nodes: pool.length, scoreCp: bestV, level: lp.name, greedy: true } };
  }
  const nodeCap = (opts.maxNodes ?? Infinity) * (opts.mobile ? 0.5 : 1);
  const sr = new Searcher(clone(state), { deadline: start + budget, nodeCap, qDepth: lp.q, lmr: lp.elo >= 1700,
    blindStrikeLaunch: r() >= lp.awStrike, blindSwapLoad: r() >= lp.awSwap });
  let prev = null, done = 0, last = null;
  const K = opts.style ? legal.length : Math.min(lp.K + (lp.variety ? 6 : 0), legal.length);
  for (let d = 1; d <= lp.depth; d++) {
    try { const res = sr.root(d, K, prev); if (!res.length) break; last = res; done = d; prev = mergeOrder(res, legal, sr); if (Math.abs(res[0].score) > 90000) break; }
    catch (e) { if (e instanceof Abort) break; throw e; }
    if (Date.now() - start > budget * 0.5 && lp.elo < 2100) break;
  }
  if (!last) last = [{ move: legal[Math.floor(r() * legal.length)], score: 0 }];
  let cand = opts.style ? last.slice() : last.slice(0, Math.max(1, lp.K)); if (opts.style) cand = cand.filter((c) => c.score >= last[0].score - (300 - (lp.elo - 100) / 10)); let pick;
  if (lp.variety && state.ply < 8) { const near = last.filter((c) => c.score >= last[0].score - 10); pick = near[Math.floor(r() * near.length)]; }
  else {
    const noisy = cand.map((c) => ({ ...c, n: c.score + (lp.noise > 0 ? gauss(r) * lp.noise : 0) + styleBonus(state, c.move, opts.style, r) })).sort((a, b) => b.n - a.n);
    if (opts.style) pick = noisy[0];
    else if (noisy.length > 1 && r() < lp.blunder) pick = noisy[1 + Math.floor(r() * (noisy.length - 1))];
    else if (lp.T > 0 && noisy.length > 1) { const mx = noisy[0].n; const w = noisy.map((c) => Math.exp((c.n - mx) / lp.T)); let t = r() * w.reduce((a, b) => a + b, 0); pick = noisy[noisy.length - 1]; for (let i = 0; i < noisy.length; i++) { t -= w[i]; if (t <= 0) { pick = noisy[i]; break; } } }
    else pick = noisy[0];
  }
  const m = legal.find((x) => same(x, pick.move)) || pick.move;
  return { move: m, info: { depth: done, nodes: sr.nodes, scoreCp: pick.score, level: lp.name, ms: Date.now() - start }, candidates: last.map((c) => c.score) };
}
function mergeOrder(res, legal, sr) { return res; }

return Object.assign({}, { "levelParams": levelParams, "TIERS": TIERS, "tierName": tierName, "clampElo": clampElo, "evaluate": evaluate, "chooseMove": chooseMove });
};
__defs["apps/web/src/ai-worker.js"] = function () {
const E = __r("packages/engine/src/index.js");
const { chooseMove } = __r("packages/ai/src/index.js");
self.onmessage = (ev) => {
  const m = ev.data; if (m.type !== 'search') return;
  try {
    const st = E.deserialize(m.position); if (Array.isArray(m.history)) st.history = m.history.slice();
    const r = chooseMove(st, { elo: m.level, seed: m.seed, timeMs: m.timeMs, style: m.style, mobile: !!m.mobile, maxNodes: m.mobile ? 120000 : undefined });
    self.postMessage({ id: m.id, bestMove: E.moveToSqForm(st, r.move), info: r.info, cands: r.candidates });
  } catch (err) { self.postMessage({ id: m.id, error: String((err && err.message) || err) }); }
};

return Object.assign({}, {  });
};
__r("apps/web/src/ai-worker.js");
})();
