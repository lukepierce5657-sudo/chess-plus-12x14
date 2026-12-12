export function register(defs, __r) {
  defs["apps/web/src/input.js"] = function () {
// DOM-free move-input state machine shared by the game, the guide and the practice board.
const E = __r("packages/engine/src/index.js");
const { optionsFor, candidatesAt, plan, targetSquares } = __r("apps/web/src/controller.js");

class MoveInput {
  /** ctx: { state(): GameState, legal(): Move[], side(): 'w'|'b'|null (side allowed to move, null = nobody) } */
  constructor(ctx) { this.ctx = ctx; this.clear(); }
  clear() { this.sel = null; this.opts = null; this.mode = 'normal'; this.pending = null; }
  get targets() { return this.opts ? targetSquares(this.opts, this.mode) : []; }
  get hasSwap() { return !!(this.opts && this.opts.piece && this.opts.piece.type === 'H'); }
  get hasUnload() { return !!(this.opts && this.opts.canUnload); }
  setMode(m) { if (!this.opts) return; this.mode = this.mode === m ? 'normal' : m; this.pending = null; }
  select(sq) {
    const st = this.ctx.state(); const id = st.board[sq]; const p = id >= 0 ? st.pieces[id] : null;
    if (!p || p.side !== st.sideToMove || this.ctx.side() !== p.side) return { type: 'none' };
    this.sel = sq; this.mode = 'normal'; this.pending = null; this.opts = optionsFor(st, this.ctx.legal(), sq);
    const o = this.opts; const any = o.moves.size + o.strikes.size + o.loads.size + o.castles.size + o.swaps.size + o.unloads.size;
    let reason = null;
    if (!any) { reason = p.type === 'W' && E.isLocked(st, p) ? { code: 'WALL_LOCKED', rule: 'R10' } : { code: 'NO_MOVES', rule: null }; }
    else if (p.type === 'H' && p.swapUsed && !o.moves.size) reason = { code: 'SWAP_USED', rule: 'R8' };
    return { type: 'select', sq, piece: p, empty: !any, reason };
  }
  click(sq) {
    const st = this.ctx.state();
    if (this.pending) return { type: 'pending' };
    if (this.sel === null) return this.select(sq);
    if (sq === this.sel) { this.clear(); return { type: 'deselect' }; }
    const cands = candidatesAt(this.opts, this.mode, sq);
    if (cands.length) return this.handle(plan(cands));
    const id = st.board[sq];
    if (id >= 0 && st.pieces[id].side === st.sideToMove) return this.select(sq);
    const why = this.mode === 'swap' ? { code: 'SWAP_TARGET', rule: 'R8' } : this.mode === 'unload' ? { code: 'UNLOAD_TARGET', rule: 'R7' } : E.explainIllegal(st, { from: this.sel, to: sq });
    return { type: 'illegal', reason: why, from: this.sel, to: sq };
  }
  handle(p) {
    if (!p) return { type: 'illegal', reason: { code: 'ILLEGAL_MOVE', rule: 'R13' } };
    if (p.type === 'move') { const m = p.move; this.clear(); return { type: 'move', move: m }; }
    this.pending = p; return { type: p.type === 'launch' ? 'need-launch' : 'need-promo', plan: p };
  }
  /** After a launch prompt: launch=true fires the launch, false skips it. */
  answerLaunch(launch) {
    const p = this.pending; if (!p || p.type !== 'launch') return null; this.pending = null;
    const list = launch ? p.launch : p.plain; return this.handle(plan(list));
  }
  answerPromo(type) { const p = this.pending; if (!p || p.type !== 'promo') return null; const m = p.moves.find((x) => x.promo === type); if (!m) return null; this.clear(); return { type: 'move', move: m }; }
  cancelPending() { this.pending = null; }
  /** Castling availability text for the selected King (Section 5 note). */
  castleHints() {
    const st = this.ctx.state(); if (!this.opts || this.opts.piece?.type !== 'K') return [];
    const out = []; for (const wing of ['A', 'L']) { const i = E.castleInfo(st, st.sideToMove, wing); if (!i.ok) out.push({ wing, reason: i.reason, squares: (i.blockers || []).map(E.sqName) }); }
    return out;
  }
}

return Object.assign({}, { "MoveInput": MoveInput });
  };
}
