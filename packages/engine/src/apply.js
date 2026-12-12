export function register(defs, __r) {
  defs["packages/engine/src/apply.js"] = function () {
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
}
