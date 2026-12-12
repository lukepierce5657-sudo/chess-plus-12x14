export function register(defs, __r) {
  defs["packages/ai/src/index.js"] = function () {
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
}
