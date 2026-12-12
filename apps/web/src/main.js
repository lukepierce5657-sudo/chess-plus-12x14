export function register(defs, __r) {
  defs["apps/web/src/main.js"] = function () {
const { createApp } = __r("apps/web/src/app.js");
const w = window, d = document;
function fatal(err) {
  try {
    const root = d.getElementById('app') || d.body; while (root.firstChild) root.removeChild(root.firstChild);
    const box = d.createElement('div'); box.setAttribute('role', 'alert'); box.setAttribute('style', 'font:16px system-ui,sans-serif;margin:24px;max-width:640px');
    const h = d.createElement('h2'); h.textContent = 'Chess+ could not start'; const p = d.createElement('p'); p.textContent = 'Please open this file in Chrome, Edge, Firefox or Safari (not inside a preview pane), with JavaScript and local storage allowed. Details:';
    const pre = d.createElement('pre'); pre.setAttribute('style', 'white-space:pre-wrap;background:#eee;padding:8px'); pre.textContent = String((err && (err.stack || err.message)) || err);
    box.appendChild(h); box.appendChild(p); box.appendChild(pre); root.appendChild(box);
  } catch (e) { /* nothing more we can do */ }
}
// Storage can throw just by being read (sandboxed frames, blocked cookies, some file:// setups). Fall back to memory.
let storage = null;
try { const s = w.localStorage; s.setItem('cp.probe', '1'); s.removeItem('cp.probe'); storage = s; } catch (e) { storage = null; }
const makeWorker = () => { if (w.__WORKER_SRC__) return new Worker(w.URL.createObjectURL(new Blob([w.__WORKER_SRC__], { type: 'text/javascript' }))); return new Worker('worker.js'); };
const mobile = /Android|iPhone|iPad|Mobi/i.test((w.navigator && w.navigator.userAgent) || '');
w.addEventListener('error', (ev) => { if (!d.getElementById('app') || !d.getElementById('app').firstChild || d.getElementById('app').textContent.indexOf('Loading Chess+') === 0) fatal(ev.error || ev.message); });
try {
  const app = createApp({ doc: d, win: w, storage, makeWorker, WS: w.WebSocket, location: w.location, mobile });
  app.start();
} catch (e) { fatal(e); }
try { if (w.navigator && 'serviceWorker' in w.navigator && /^https?:/.test(w.location.protocol)) w.navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* optional */ }

return Object.assign({}, {  });
  };
}
