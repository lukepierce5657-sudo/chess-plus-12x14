export function register(defs, __r) {
  defs["packages/ai/src/eval.js"] = function () {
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
}
