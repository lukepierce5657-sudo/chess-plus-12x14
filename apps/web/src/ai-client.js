export function register(defs, __r) {
  defs["apps/web/src/ai-client.js"] = function () {
// Main-thread side of the AI worker protocol (Section 8.6). One worker per game; terminate on exit or cancel.
// If the worker cannot be created, errors, or does not answer in time (blocked blob workers, file:// quirks, old browsers),
// the search falls back to running on the main thread so the computer always moves.
const E = __r("packages/engine/src/index.js");
class AIClient {
  constructor(makeWorker, { mobile = false, fallback = null, graceMs = 6000 } = {}) { this.mk = makeWorker; this.w = null; this.nextId = 1; this.pending = new Map(); this.mobile = mobile; this.fallback = fallback; this.graceMs = graceMs; this.degraded = false; this.lastError = null; }
  ensure() {
    if (this.w) return; this.w = this.mk();
    this.w.onmessage = (ev) => { const m = ev.data; const p = this.pending.get(m.id); if (!p) return; this.pending.delete(m.id); clearTimeout(p.timer);
      if (m.error) return p.rej(new Error(m.error));
      try { const mv = E.findLegal(p.state, E.moveFromSqForm(p.state, m.bestMove)); if (!mv) throw new Error('AI returned an illegal move'); p.res({ move: mv, info: m.info, cands: m.cands }); } catch (e) { p.rej(e); } };
    this.w.onerror = (e) => { this.lastError = (e && e.message) || 'worker error'; for (const p of this.pending.values()) { clearTimeout(p.timer); p.rej(new Error('AI worker error: ' + this.lastError)); } this.pending.clear(); this.w = null; };
  }
  search(state, { elo, seed, timeMs, style }) {
    const viaWorker = () => new Promise((res, rej) => {
      if (this.degraded) return rej(new Error('worker disabled'));
      try { this.ensure(); } catch (e) { return rej(e); }
      const id = this.nextId++; const timer = setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); rej(new Error('AI worker timed out')); } }, (timeMs || 3000) + this.graceMs);
      this.pending.set(id, { res, rej, state, timer });
      try { this.w.postMessage({ type: 'search', id, position: E.serialize(state), history: state.history, level: elo, seed, timeMs, style, mobile: this.mobile }); } catch (e) { clearTimeout(timer); this.pending.delete(id); rej(e); }
    });
    return viaWorker().catch((e) => {
      if (String(e && e.message) === 'aborted') throw e;
      this.lastError = String((e && e.message) || e); this.degraded = true; try { this.w && this.w.terminate(); } catch {} this.w = null;
      if (!this.fallback) throw e;
      return new Promise((res, rej) => setTimeout(() => { try { res(this.fallback(state, { elo, seed, timeMs, style })); } catch (err) { rej(err); } }, 30)); // let the UI paint "thinking" first
    });
  }
  /** Search runs synchronously inside the worker, so abort terminates it; a new one is created on the next search. */
  abort() { if (this.w) { try { this.w.postMessage({ type: 'abort' }); this.w.terminate(); } catch {} this.w = null; } for (const p of this.pending.values()) { clearTimeout(p.timer); p.rej(new Error('aborted')); } this.pending.clear(); }
  terminate() { this.abort(); }
}

return Object.assign({}, { "AIClient": AIClient });
  };
}
