export function register(defs, __r) {
  defs["apps/web/src/controller.js"] = function () {
// DOM-free game controller: selection -> options -> planned move, history, undo, review, AI turns, save/restore.
const E = __r("packages/engine/src/index.js");

/** Group the legal moves that start from square `sq` by UI action. */
function optionsFor(state, legal, sq) {
  const id = state.board[sq]; const piece = id >= 0 ? state.pieces[id] : null;
  const o = { piece, moves: new Map(), strikes: new Map(), swaps: new Map(), loads: new Map(), unloads: new Map(), castles: new Map(), swapAvailable: false, swapUsed: !!(piece && piece.type === 'H' && piece.swapUsed), canUnload: false };
  if (!piece) return o;
  const add = (map, k, m) => { if (!map.has(k)) map.set(k, []); map.get(k).push(m); };
  for (const m of legal) {
    switch (m.kind) {
      case 'move': if (m.from === sq) add(o.moves, m.to, m); break;
      case 'strike': if (m.from === sq) o.strikes.set(m.target, m); break;
      case 'swap': if (state.pieces[m.pope].sq === sq) { add(o.swaps, state.pieces[m.target].sq, m); o.swapAvailable = true; } break;
      case 'load': { const j = state.pieces[m.jug], c = state.pieces[m.passenger]; if (m.by === 'piece' && c.sq === sq) o.loads.set(j.sq, m); else if (m.by === 'jug' && j.sq === sq) o.loads.set(c.sq, m); break; }
      case 'unload': if (state.pieces[m.jug].sq === sq) { add(o.unloads, m.to, m); o.canUnload = true; } break;
      case 'castle': { if (piece.type === 'K') { const dir = m.wing === 'A' ? -1 : 1; o.castles.set(sq + 2 * dir, m); } break; }
    }
  }
  return o;
}
function candidatesAt(o, mode, sq) {
  if (mode === 'swap') return o.swaps.get(sq) || [];
  if (mode === 'unload') return o.unloads.get(sq) || [];
  const out = [...(o.moves.get(sq) || [])]; if (o.strikes.has(sq)) out.push(o.strikes.get(sq)); if (o.loads.has(sq)) out.push(o.loads.get(sq)); if (o.castles.has(sq)) out.push(o.castles.get(sq));
  return out;
}
/** Decide what the UI must ask next: a launch choice, a promotion choice, or nothing. */
function plan(cands) {
  if (!cands.length) return null;
  const launch = cands.filter((m) => m.launchTo !== undefined), plain = cands.filter((m) => m.launchTo === undefined);
  if (launch.length && plain.length) return { type: 'launch', landing: launch[0].launchTo, plain, launch };
  const list = launch.length ? launch : plain;
  if (list.length > 1 && list[0].promo) return { type: 'promo', moves: list };
  return { type: 'move', move: list[0] };
}
const targetSquares = (o, mode) => (mode === 'swap' ? [...o.swaps.keys()] : mode === 'unload' ? [...o.unloads.keys()] : [...new Set([...o.moves.keys(), ...o.strikes.keys(), ...o.loads.keys(), ...o.castles.keys()])]);

class GameController {
  constructor(cfg = {}) { this.cfg = { mode: 'pass', aiElo: 1100, humanSides: ['w', 'b'], coop: 'open', ...cfg }; this.listeners = new Set(); this.aiToken = 0; this.reset(); }
  reset() { this.states = [E.newGame()]; this.log = []; this.view = null; this.result = null; this.thinking = false; this.proposal = null; this.seed = (this.cfg.seed ?? (Date.now() >>> 0)) >>> 0; this.aiToken++; this.emit(); }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { for (const f of this.listeners) f(this); }
  get state() { return this.states[this.states.length - 1]; }
  get viewState() { return this.view === null ? this.state : this.states[this.view]; }
  get live() { return this.view === null; }
  legal() { const s = this.state; if (this._lk !== s.hash + ':' + s.ply) { this._lk = s.hash + ':' + s.ply; this._legal = E.legalMoves(s); } return this._legal; }
  status() { return E.getStatus(this.state, this.legal()); }
  get over() { return !!this.result || ['checkmate', 'stalemate', 'draw'].includes(this.status().kind); }
  isHumanTurn() { return this.live && !this.over && !this.thinking && this.cfg.humanSides.includes(this.state.sideToMove); }
  isAiTurn() { return this.live && !this.over && (this.cfg.mode === 'ai' || this.cfg.mode === 'coop') && !this.cfg.humanSides.includes(this.state.sideToMove); }
  play(move, { fromAi = false } = {}) {
    if (!this.live) throw new Error('reviewing');
    const m = E.findLegal(this.state, move, this.legal()); if (!m) { const e = new Error('illegal'); e.illegal = true; throw e; }
    const before = this.state, notation = E.toNotation(before, m), desc = E.describe(before, m);
    const next = E.applyUnchecked(before, m); this.states.push(next);
    this.log.push({ ply: before.ply, side: before.sideToMove, notation, desc, move: m, fromAi });
    this.proposal = null; this.aiToken++; this.thinking = false;
    this.emit(); return { notation, desc, status: this.status() };
  }
  resign(side) { this.result = { kind: 'resign', winner: side === 'w' ? 'b' : 'w' }; this.emit(); }
  undo(n = 1) { n = Math.min(n, this.log.length); if (!n) return false; this.states.length -= n; this.log.length -= n; this.view = null; this.result = null; this.aiToken++; this.thinking = false; this.proposal = null; this.emit(); return true; }
  /** vs AI: take back until it is the human's turn again. */
  undoForHuman() { if (!this.log.length) return false; let n = this.states[this.states.length - 1].sideToMove === this.cfg.humanSides[0] ? 2 : 1; return this.undo(n); }
  setView(i) { this.view = i === null || i >= this.states.length - 1 ? null : i; this.emit(); }
  propose(move, by) { this.proposal = { move, by }; this.emit(); }
  rejectProposal() { this.proposal = null; this.emit(); }
  confirmProposal() { if (!this.proposal) return null; const m = this.proposal.move; return this.play(m); }
  cancelAI() { this.aiToken++; this.thinking = false; this.emit(); }
  minThinkMs() { const e = this.cfg.aiElo || 1100; return Math.round(400 + ((e - 100) / 2000) * 1100); }
  async runAI(provider) {
    if (!this.isAiTurn()) return null; const tok = ++this.aiToken; this.thinking = true; this.emit(); const t0 = Date.now();
    let r; try { r = await provider.search(this.state, { elo: this.cfg.aiElo, seed: (this.seed + this.state.ply) >>> 0, style: this.cfg.aiStyle }); } catch (e) { if (tok === this.aiToken) { this.thinking = false; this.emit(); } throw e; }
    const minWait = this.cfg.fastAI ? 0 : Math.max(0, this.minThinkMs() - (Date.now() - t0));
    const extraWait = Math.max(0, Math.min(2000, Number(this.cfg.aiDelayMs) || 0));
    if (minWait + extraWait > 0) await new Promise((res) => setTimeout(res, minWait + extraWait));
    if (tok !== this.aiToken) return null; this.thinking = false; return this.play(r.move, { fromAi: true });
  }
  async hint(provider) { const r = await provider.search(this.state, { elo: 2100, timeMs: 1000, seed: 1 }); return r.move; }
  captured() { const out = { w: [], b: [] }; for (const p of this.viewState.pieces) if (p.dead) out[p.side].push(p.type); return out; }
  /** Info for the status panel: Pope swaps, Juggernaut cargo, wall locks. */
  specials() {
    const s = this.viewState, out = []; const nm = (p) => E.PIECES[p.type].name;
    for (const p of s.pieces) { if (p.dead || p.sq === null) continue;
      if (p.type === 'H') out.push({ id: p.id, side: p.side, type: 'H', sq: E.sqName(p.sq), used: p.swapUsed });
      else if (p.type === 'J') out.push({ id: p.id, side: p.side, type: 'J', sq: E.sqName(p.sq), cargo: p.cargo === null ? null : nm(s.pieces[p.cargo]) });
      else if (p.type === 'W') out.push({ id: p.id, side: p.side, type: 'W', sq: E.sqName(p.sq), locked: s.ply - p.lastMovedPly === 2 && p.side === s.sideToMove || s.ply - p.lastMovedPly === 1 && p.side !== s.sideToMove }); }
    return out;
  }
  explainClick(fromSq, toSq) { const r = E.explainIllegal(this.state, { from: fromSq, to: toSq }); return r; }
  save() { return JSON.stringify({ v: 1, cfg: { mode: this.cfg.mode, aiElo: this.cfg.aiElo, humanSides: this.cfg.humanSides, coop: this.cfg.coop }, seed: this.seed, moves: this.log.map((l) => E.moveToJSON(l.move)) }); }
  static restore(text, extra = {}) {
    const d = JSON.parse(text); const c = new GameController({ ...d.cfg, seed: d.seed, ...extra });
    for (const j of d.moves) c.play(E.moveFromJSON(j)); return c;
  }
  movesText() { return this.log.map((l, i) => (l.side === 'w' ? Math.floor(l.ply / 2) + 1 + '. ' : '') + l.notation).join(' '); }
}
const directProvider = (chooseMove) => ({ search: async (state, o) => chooseMove(state, o) });

return Object.assign({}, { "optionsFor": optionsFor, "candidatesAt": candidatesAt, "plan": plan, "GameController": GameController, "targetSquares": targetSquares, "directProvider": directProvider });
  };
}
