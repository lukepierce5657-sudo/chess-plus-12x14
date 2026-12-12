export function register(defs, __r) {
  defs["packages/engine/src/status.js"] = function () {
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
}
