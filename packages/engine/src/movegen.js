export function register(defs, __r) {
  defs["packages/engine/src/movegen.js"] = function () {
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
}
