export function register(defs, __r) {
  defs["apps/web/src/guide-data.js"] = function () {
// Guide logic (DOM-free): lesson loading, goal checks, coverage helpers.
const E = __r("packages/engine/src/index.js");
const LESSONS = __r("apps/web/src/lessons.json").default;
const RULES = __r("apps/web/src/rules.json").default;

const loadLesson = (l) => E.deserialize(l.position);
/** Did the played move (before -> after) achieve the lesson goal? Returns {ok, allowed}. */
function checkMove(lesson, before, move) {
  const notation = E.toNotation(before, move); const allowed = lesson.allowedMoves.includes(notation);
  const after = E.applyUnchecked(before, move), g = lesson.goal; let goal = false; const side = before.sideToMove;
  switch (g.type) {
    case 'moveTo': { const s = E.sqFromName(g.square); const id = after.board[s]; goal = id >= 0 && after.pieces[id].side === side; break; }
    case 'capture': { const s = E.sqFromName(g.square); const bid = before.board[s]; const id = after.board[s]; goal = after.last.captured.length > 0 && (bid >= 0 ? after.pieces[bid].dead : id >= 0 && after.pieces[id].side === side); break; }
    case 'stalemate': goal = E.getStatus(after).kind === 'stalemate'; break;
    case 'promote': goal = after.last.promoted !== null; break;
    case 'swap': goal = move.kind === 'swap'; break; case 'load': goal = move.kind === 'load'; break; case 'unload': goal = move.kind === 'unload'; break;
    case 'escape': goal = !E.inCheck(after, side); break; case 'checkmate': goal = E.getStatus(after).kind === 'checkmate'; break;
  }
  return { ok: allowed && goal, allowed, goal, notation };
}
const PIECE_IDS = Object.keys(E.PIECES);
/** Coverage (Section 10.4): every piece and every ruling appears in a lesson or card. */
function coverage() {
  const rules = new Set(LESSONS.flatMap((l) => l.rules)), pieces = new Set(LESSONS.map((l) => l.piece).filter(Boolean));
  return { rulesMissing: Object.keys(RULES).filter((r) => !rules.has(r)), piecesMissingLesson: PIECE_IDS.filter((p) => !pieces.has(p) && !['P'].includes(p)) };
}

return Object.assign({}, { "LESSONS": LESSONS, "RULES": RULES, "checkMove": checkMove, "coverage": coverage, "loadLesson": loadLesson, "PIECE_IDS": PIECE_IDS });
  };
}
