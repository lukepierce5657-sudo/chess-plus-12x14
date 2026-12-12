export function register(defs, __r) {
  defs["packages/ai/src/search.js"] = function () {
const { legalMoves, genPseudo, kingSq, isAttacked, inCheck, makeMove, unmakeMove, hashNum, hashNumFromString, opp, insufficientMaterial } = __r("packages/engine/src/index.js");
const { evaluate, pieceValue } = __r("packages/ai/src/eval.js");
const MATE = 100000, INF = 1e9;
class Abort extends Error {}
class Searcher {
  constructor(st, opts) {
    this.st = st; this.o = opts; this.nodes = 0; this.tt = new Map(); this.killers = []; this.hist = new Map();
    this.deadline = opts.deadline; this.nodeCap = opts.nodeCap || Infinity; this.path = []; this.rootSide = st.sideToMove; this.hcount = new Map(); for (const h of st.history) { const k = hashNumFromString(h); this.hcount.set(k, (this.hcount.get(k) || 0) + 1); }
    this.blindSL = !!opts.blindStrikeLaunch; this.blindSW = !!opts.blindSwapLoad; this.qMax = opts.qDepth;
  }
  tick() { if ((++this.nodes & 127) === 0 && (Date.now() > this.deadline || this.nodes > this.nodeCap)) throw new Abort(); }
  gen(st, ply) { // pseudo-legal moves, with the AI's "blind spots" applied to the opponent's replies
    const all = genPseudo(st);
    if (ply > 0 && st.sideToMove !== this.rootSide && (this.blindSL || this.blindSW)) {
      const f = all.filter((m) => !(this.blindSL && (m.kind === 'strike' || m.launchTo !== undefined)) && !(this.blindSW && (m.kind === 'swap' || m.kind === 'load' || m.kind === 'unload')));
      return { moves: f, fallback: all };
    }
    return { moves: all, fallback: null };
  }
  safe(st, side) { const k = kingSq(st, side); return k < 0 || !isAttacked(st, opp(side), k); }
  victim(st, m) {
    let v = 0; const P = st.pieces, B = st.board;
    const val = (id) => { if (id < 0) return 0; const q = P[id]; let x = pieceValue(q.type); if (q.type === 'J' && q.cargo !== null) x += pieceValue(P[q.cargo].type); return x; };
    if (m.kind === 'strike') return val(B[m.target]);
    if (m.kind === 'move') { v = m.enPassant ? 100 : val(B[m.to]); if (m.launchTo !== undefined) v += val(B[m.launchTo]); }
    return v;
  }
  score(st, m, ply, ttm) {
    if (ttm && same(m, ttm)) return 1e7;
    let s = 0; const v = this.victim(st, m);
    if (v > 0) { const att = m.kind === 'move' ? pieceValue(st.pieces[st.board[m.from]].type) : m.kind === 'strike' ? 0 : 0; s += 1e5 + v * 10 - att; }
    if (m.promo) s += 9e4 + pieceValue(m.promo);
    const k = this.killers[ply]; if (k && (same(m, k[0]) || same(m, k[1]))) s += 5e4;
    s += this.hist.get(hk(m)) || 0;
    return s;
  }
  order(st, moves, ply, ttm) { const sc = moves.map((m) => [this.score(st, m, ply, ttm), m]); sc.sort((a, b) => b[0] - a[0]); return sc.map((x) => x[1]); }
  q(st, alpha, beta, ply, qd) {
    this.tick();
    const side = st.sideToMove, chk = inCheck(st);
    let stand = -INF;
    if (!chk) { stand = evaluate(st); if (stand >= beta) return stand; if (stand > alpha) alpha = stand; if (qd <= 0) return stand; }
    else if (qd <= -2) return evaluate(st);
    let { moves } = this.gen(st, ply);
    if (!chk) moves = moves.filter((m) => this.victim(st, m) > 0 || m.promo);
    moves = this.order(st, moves, ply, null);
    let best = chk ? -INF : stand, legal = 0;
    for (const m of moves) {
      const u = makeMove(st, m);
      if (!this.safe(st, side)) { unmakeMove(st, u); continue; }
      legal++;
      const sc = -this.q(st, -beta, -alpha, ply + 1, qd - 1); unmakeMove(st, u);
      if (sc > best) { best = sc; if (sc > alpha) { alpha = sc; if (alpha >= beta) break; } }
    }
    if (chk && !legal) { return -MATE + ply; }
    return best;
  }
  negamax(st, depth, alpha, beta, ply) {
    this.tick();
    const hash = hashNum(st);
    if (ply > 0) {
      if (st.halfmoveClock >= 100 || insufficientMaterial(st)) return 0;
      let rep = 0; for (const h of this.path) if (h === hash) rep++;
      if (rep >= 1 || (this.hcount.get(hash) || 0) >= 2) return 0;
    }
    const side = st.sideToMove, chk = inCheck(st);
    if (chk) depth++;
    if (depth <= 0) return this.q(st, alpha, beta, ply, this.qMax);
    const e = this.tt.get(hash); let ttm = null;
    if (e) { ttm = e.move; if (e.depth >= depth && ply > 0) { if (e.flag === 0) return e.score; if (e.flag === 1 && e.score >= beta) return e.score; if (e.flag === 2 && e.score <= alpha) return e.score; } }
    const g = this.gen(st, ply);
    const a0 = alpha; let best = -INF, bm = null, i = 0, legal = 0;
    this.path.push(hash);
    try {
      for (let pass = 0; pass < 2; pass++) {
        const list = pass === 0 ? g.moves : g.fallback; if (!list || (pass === 1 && legal > 0)) break;
        const moves = this.order(st, list, ply, ttm);
        for (const m of moves) {
          const quiet = this.victim(st, m) === 0 && !m.promo;
          const u = makeMove(st, m);
          if (!this.safe(st, side)) { unmakeMove(st, u); continue; }
          legal++;
          let d = depth - 1, sc;
          if (i >= 4 && depth >= 3 && quiet && !chk && this.o.lmr) d -= 1;
          if (i === 0) sc = -this.negamax(st, d, -beta, -alpha, ply + 1);
          else { sc = -this.negamax(st, d, -alpha - 1, -alpha, ply + 1); if (sc > alpha && (d < depth - 1 || sc < beta)) sc = -this.negamax(st, depth - 1, -beta, -alpha, ply + 1); }
          unmakeMove(st, u); i++;
          if (sc > best) { best = sc; bm = m; if (sc > alpha) { alpha = sc; if (alpha >= beta) { if (quiet) { const k = this.killers[ply] || (this.killers[ply] = [null, null]); if (!same(k[0], m)) { k[1] = k[0]; k[0] = m; } this.hist.set(hk(m), (this.hist.get(hk(m)) || 0) + depth * depth); } break; } } }
        }
        if (legal > 0) break;
      }
    } finally { this.path.pop(); }
    if (!legal) return chk ? -MATE + ply : 0;
    this.tt.set(hash, { depth, score: best, flag: best >= beta ? 1 : best <= a0 ? 2 : 0, move: bm });
    return best;
  }
  /** Search all legal root moves, returning the top-K [{move,score}] (exact), sorted. */
  root(depth, K, prev) {
    const st = this.st; const side = st.sideToMove;
    const moves = prev ? prev.map((x) => x.move) : this.order(st, legalMoves(st), 0, null);
    const res = []; let kth = -INF;
    for (const m of moves) {
      const u = makeMove(st, m);
      const alpha = res.length >= K ? kth - 1 : -INF;
      const sc = -this.negamax(st, depth - 1, -INF, -alpha, 1);
      unmakeMove(st, u);
      if (res.length < K || sc > kth) { res.push({ move: m, score: sc }); res.sort((a, b) => b.score - a.score); if (res.length > K) res.length = K; kth = res.length >= K ? res[K - 1].score : -INF; }
    }
    return res;
  }
}
const same = (a, b) => !!a && !!b && a.kind === b.kind && a.from === b.from && a.to === b.to && a.launchTo === b.launchTo && a.promo === b.promo && a.target === b.target && a.pope === b.pope && a.jug === b.jug && a.passenger === b.passenger && a.wing === b.wing && a.by === b.by;
const hk = (m) => `${m.kind}${m.from ?? m.pope ?? m.jug ?? ''}-${m.to ?? m.target ?? m.passenger ?? ''}`;


return Object.assign({}, { "same": same, "Abort": Abort, "MATE": MATE, "Searcher": Searcher });
  };
}
