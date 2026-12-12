export function register(defs, __r) {
  defs["packages/engine/src/index.js"] = function () {








const ENGINE_VERSION = '1.0.0';

return Object.assign({}, __r("packages/engine/src/board.js"), { "PIECES": __r("packages/engine/src/registry.js").PIECES, "PROMO_TYPES": __r("packages/engine/src/registry.js").PROMO_TYPES, "TYPE_ORDER": __r("packages/engine/src/registry.js").TYPE_ORDER, "FORMATION": __r("packages/engine/src/registry.js").FORMATION, "newGame": __r("packages/engine/src/state.js").newGame, "serialize": __r("packages/engine/src/state.js").serialize, "deserialize": __r("packages/engine/src/state.js").deserialize, "computeHash": __r("packages/engine/src/state.js").computeHash, "hashNum": __r("packages/engine/src/state.js").hashNum, "hashNumFromString": __r("packages/engine/src/state.js").hashNumFromString, "clone": __r("packages/engine/src/state.js").clone, "legalMoves": __r("packages/engine/src/legal.js").legalMoves, "applyMove": __r("packages/engine/src/legal.js").applyMove, "applyUnchecked": __r("packages/engine/src/legal.js").applyUnchecked, "perft": __r("packages/engine/src/legal.js").perft, "inCheck": __r("packages/engine/src/legal.js").inCheck, "findLegal": __r("packages/engine/src/legal.js").findLegal, "moveKey": __r("packages/engine/src/legal.js").moveKey, "moveToJSON": __r("packages/engine/src/legal.js").moveToJSON, "moveFromJSON": __r("packages/engine/src/legal.js").moveFromJSON, "moveToSqForm": __r("packages/engine/src/legal.js").moveToSqForm, "moveFromSqForm": __r("packages/engine/src/legal.js").moveFromSqForm, "makeMove": __r("packages/engine/src/apply.js").makeMove, "unmakeMove": __r("packages/engine/src/apply.js").unmakeMove, "genPseudo": __r("packages/engine/src/movegen.js").genPseudo, "genBase": __r("packages/engine/src/movegen.js").genBase, "isAttacked": __r("packages/engine/src/movegen.js").isAttacked, "kingSq": __r("packages/engine/src/movegen.js").kingSq, "castleInfo": __r("packages/engine/src/movegen.js").castleInfo, "isLocked": __r("packages/engine/src/movegen.js").isLocked, "getStatus": __r("packages/engine/src/status.js").getStatus, "toNotation": __r("packages/engine/src/status.js").toNotation, "describe": __r("packages/engine/src/status.js").describe, "insufficientMaterial": __r("packages/engine/src/status.js").insufficientMaterial, "explainIllegal": __r("packages/engine/src/explain.js").explainIllegal, "ENGINE_VERSION": ENGINE_VERSION });
  };
}
