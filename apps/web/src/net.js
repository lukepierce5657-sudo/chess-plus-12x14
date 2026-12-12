export function register(defs, __r) {
  defs["apps/web/src/net.js"] = function () {
// Online client: WebSocket JSON protocol v1 with seat tokens and automatic reconnect.
class OnlineClient {
  constructor({ url, WS, storage, onMessage, onStatus }) { this.url = url; this.WS = WS; this.storage = storage; this.onMessage = onMessage; this.onStatus = onStatus || (() => {}); this.seq = 0; this.room = ''; this.ws = null; this.closed = false; this.retry = 0; this.queue = []; this.joinInfo = null; }
  tokenKey(code) { return 'cp.seat.' + code; }
  connect() {
    return new Promise((resolve, reject) => {
      let settled = false; const ws = new this.WS(this.url); this.ws = ws;
      ws.onopen = () => { this.retry = 0; this.onStatus('open'); if (this.room) { const tok = this.storage.get(this.tokenKey(this.room)); if (tok) this.send('rejoin', { token: tok }); } for (const q of this.queue.splice(0)) ws.send(q); if (!settled) { settled = true; resolve(); } };
      ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.type === 'roomState' && m.you && m.you.token) this.storage.set(this.tokenKey(m.roomId), m.you.token); if (m.roomId) this.room = m.roomId; this.onMessage(m); };
      ws.onclose = () => { this.onStatus('closed'); if (!settled) { settled = true; reject(new Error('connect failed')); } if (!this.closed) { const d = Math.min(8000, 500 * 2 ** this.retry++); setTimeout(() => { if (!this.closed) this.connect().catch(() => {}); }, d); this.onStatus('reconnecting'); } };
      ws.onerror = () => {};
    });
  }
  send(type, payload = {}) { const s = JSON.stringify({ v: 1, type, roomId: payload.roomId ?? this.room ?? '', seq: ++this.seq, ...payload }); if (this.ws && this.ws.readyState === 1) this.ws.send(s); else this.queue.push(s); }
  close() { this.closed = true; try { this.ws && this.ws.close(); } catch {} }
}
const roomCodeFromPath = (p) => { const m = /^\/r\/([A-HJ-NP-Z2-9]{8})\/?$/.exec(p || ''); return m ? m[1] : null; };

return Object.assign({}, { "OnlineClient": OnlineClient, "roomCodeFromPath": roomCodeFromPath });
  };
}
