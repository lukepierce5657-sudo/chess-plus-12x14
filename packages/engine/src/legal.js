export function register(defs, __r) {
  defs["packages/engine/src/legal.js"] = function () {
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
}
