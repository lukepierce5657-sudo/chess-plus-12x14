export function register(defs, __r) {
  defs["packages/engine/src/explain.js"] = function () {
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
}
