export function register(defs, __r) {
  defs["packages/engine/src/registry.js"] = function () {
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
}
