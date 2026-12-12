export function register(defs, __r) {
  defs["apps/web/src/app.js"] = function () {
const E = __r("packages/engine/src/index.js");
const { t } = __r("apps/web/src/strings.js");
const { makeH, Store, loadSettings, saveSettings, currentTheme, applyAll, Sound } = __r("apps/web/src/ui-lib.js");
const { GameController } = __r("apps/web/src/controller.js");
const { gameView } = __r("apps/web/src/game-view.js");
const { guideView } = __r("apps/web/src/guide-view.js");
const { settingsView } = __r("apps/web/src/settings-view.js");
const { AIClient } = __r("apps/web/src/ai-client.js");
const { OnlineClient, roomCodeFromPath } = __r("apps/web/src/net.js");
const { tierName, TIERS } = __r("packages/ai/src/levels.js");
const { chooseMove } = __r("packages/ai/src/index.js");
const X = __r("apps/web/src/extras.js");

function createApp({ doc, win, storage, makeWorker, WS, location, mobile = false }) {
  const h = makeH(doc), store = new Store(storage), settings = loadSettings(store);
  const rootEl = doc.getElementById('app'); const done = new Set(store.get('cp.lessons', []));
  const ctx = { doc, win, h, store, settings, sound: new Sound(win, settings), ai: null, theme: () => currentTheme(settings), saveSettings: () => saveSettings(store, settings), applyTheme: () => applyAll(doc.documentElement, settings),
    lessonDone: (id) => done.has(id), markLesson: (id) => { done.add(id); store.set('cp.lessons', [...done]); }, alert: (m) => (win.alert ? win.alert(m) : null) };
  let current = null; ctx.makeWorker = makeWorker; ctx.mobile = mobile; ctx.openReview = (d) => api.review(d);
  let navKey = null, navHint = null; const show = (view, key) => { if (current && current.destroy) current.destroy(); current = view; navKey = key || navHint; navHint = null; while (rootEl.firstChild) rootEl.removeChild(rootEl.firstChild); rootEl.appendChild(X.shell(ctx, nav, view.el, navKey)); if (win.scrollTo) win.scrollTo(0, 0); };
  const newAI = () => { if (ctx.ai) ctx.ai.terminate(); ctx.ai = makeWorker ? new AIClient(makeWorker, { mobile, fallback: (state, o) => { const r = chooseMove(state, o); return { move: r.move, info: r.info, cands: r.candidates }; } }) : new AIClient(() => { throw new Error('no worker'); }, { fallback: (state, o) => { const r = chooseMove(state, o); return { move: r.move, info: r.info, cands: r.candidates }; } }); return ctx.ai; };
  const page = (title, ...kids) => { const el = h('main', { class: 'page' }, h('header', { class: 'bar' }, h('button', { class: 'secondary', text: t('menu.back'), on: { click: menu } }), h('h1', { text: title })), ...kids); return { el }; };
  function menu() { show(X.homeView(ctx, api), 'home'); }
  function learn(startTour = false) { const view = guideView(ctx, { onExit: menu }); show(view, 'learn'); if (startTour) view.startTour(); }
  const nav = { home: menu, bots: () => show(X.botsView(ctx, api), 'bots'), practice: () => show(X.practiceView(ctx, api), 'practice'), arena: () => show(X.arenaView(ctx, api), 'arena'), stockfish: () => show(X.stockfishView(ctx, api), 'stockfish'), profile: () => show(X.profileView(ctx, api), 'profile'),
    pass: () => { navHint = 'pass'; passSetup(); }, coop: () => { navHint = 'coop'; coopSetup(); }, online: () => { navHint = 'online'; onlineSetup(); },

    learn: () => learn(), feedback: () => show(X.feedbackView(ctx, api), 'feedback'), settings: () => show(settingsView(ctx, { onExit: menu }), 'settings') };
  const api = { go(k) { const m = { ...nav, aiSetup, tour: () => learn(true), resume: () => startPass(null, store.get('cp.pass.save', null)), review: () => show(X.feedbackReviewView(ctx, api), 'feedback') }; (m[k] || menu)(); },
    review(d) { show(X.reviewView(ctx, api, d), 'review'); },
    selectReviewer() { settings.coach = 'stockfish'; settings.analysis = true; settings.ratings = true; settings.coachOn = true; saveSettings(store, settings); },
    playBot(id, side) { const b = X.botById(id); store.set('cp.lastbot', b.id); show(X.botGame(ctx, api, b, side), 'bots'); }, newAI, ai: () => ctx.ai || newAI(), current: () => navKey || 'home' };
  function eloSlider(def = 1100) {
    const val = h('output', { class: 'elo-val' }); const input = h('input', { type: 'range', min: 100, max: 2100, step: 50, value: def, 'aria-label': t('ai.level') });
    const upd = () => { val.textContent = input.value + ' · ' + tierName(+input.value); }; input.addEventListener('input', upd); upd();
    return { el: h('label', { class: 'field' }, h('span', { text: t('ai.level') }), input, val, h('small', { text: t('ai.levelNote') })), get: () => +input.value };
  }
  function colorPick(name = 'color') { const sel = h('select', { 'aria-label': t('ai.color') }, [['w', t('ai.white')], ['b', t('ai.black')], ['random', t('ai.random')]].map(([v, l]) => h('option', { value: v, text: l }))); return { el: h('label', { class: 'field' }, h('span', { text: t('ai.color') }), sel), get: () => (sel.value === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : sel.value) }; }
  function aiSetup() { const elo = eloSlider(), col = colorPick(); show(page(t('menu.ai'), elo.el, col.el, h('button', { class: 'big', text: t('ai.start'), on: { click: () => startAI(elo.get(), col.get()) } }))); }
  function startAI(elo, side) { newAI(); const ctl = new GameController({ mode: 'ai', aiElo: elo, humanSides: [side] }); show(gameView(ctx, { controller: ctl, mode: 'ai', aiElo: elo, humanSides: [side], flipped: side === 'b', onNew: () => startAI(elo, side), onExit: menu })); }
  function passSetup() {
    const clk = h('select', { 'aria-label': 'Clock' }, [['', t('online.none')], ['300,0', '5 + 0'], ['600,5', '10 + 5'], ['900,10', '15 + 10']].map(([v, l]) => h('option', { value: v, text: l })));
    show(page(t('menu.pass'), h('label', { class: 'field' }, h('span', { text: t('online.time') }), clk), h('button', { class: 'big', text: t('ai.start'), on: { click: () => { const [b, i] = clk.value ? clk.value.split(',').map(Number) : [0, 0]; store.del('cp.pass.save'); startPass(b ? { base: b, inc: i } : null, null); } } })));
  }
  function startPass(clock, saved) {
    const ctl = saved ? GameController.restore(saved, { mode: 'pass' }) : new GameController({ mode: 'pass' });
    ctl.on((c) => { if (c.over) store.del('cp.pass.save'); else store.set('cp.pass.save', c.save()); });
    show(gameView(ctx, { controller: ctl, mode: 'pass', clock, humanSides: ['w', 'b'], onNew: () => startPass(clock, null), onExit: menu }));
  }
  function coopSetup() {
    const elo = eloSlider(900), col = colorPick(); const mode = h('select', { 'aria-label': t('coop.mode') }, [['open', t('coop.open')], ['confirm', t('coop.confirm')]].map(([v, l]) => h('option', { value: v, text: l })));
    show(page(t('menu.coop'), elo.el, col.el, h('label', { class: 'field' }, h('span', { text: t('coop.mode') }), mode), h('button', { class: 'big', text: t('ai.start'), on: { click: () => startCoop(elo.get(), col.get(), mode.value) } })));
  }
  function startCoop(elo, side, coop) { newAI(); const ctl = new GameController({ mode: 'coop', aiElo: elo, humanSides: [side], coop }); show(gameView(ctx, { controller: ctl, mode: 'coop', coop, aiElo: elo, humanSides: [side], flipped: side === 'b', onNew: () => startCoop(elo, side, coop), onExit: menu })); }
  // ---- online ----
  const wsUrl = () => (location.protocol === 'https:' ? 'wss:' : 'ws:') + '//' + location.host + '/ws';
  function onlineSetup() {
    if (!location.host || location.protocol === 'file:') return show(page(t('menu.online'), h('p', { text: t('online.noServer') })));
    const name = h('input', { type: 'text', maxlength: 24, value: store.get('cp.name', store.get('cp.profile', {}).name || ''), placeholder: 'Guest', 'aria-label': t('online.name') }); const col = h('select', { 'aria-label': t('ai.color') }, [['w', t('ai.white')], ['b', t('ai.black')], ['random', t('ai.random')]].map(([v, l]) => h('option', { value: v, text: l })));
    const tc = h('select', { 'aria-label': t('online.time') }, [['', t('online.none')], ['300,0', '5 + 0'], ['600,5', '10 + 5'], ['900,10', '15 + 10']].map(([v, l]) => h('option', { value: v, text: l }))); const sp = h('input', { type: 'checkbox', checked: true });
    show(page(t('menu.online'), h('label', { class: 'field' }, h('span', { text: t('online.name') }), name), h('label', { class: 'field' }, h('span', { text: t('ai.color') }), col), h('label', { class: 'field' }, h('span', { text: t('online.time') }), tc), h('label', { class: 'chk' }, sp, h('span', { text: t('online.spectators') })),
      h('button', { class: 'big', text: t('online.create'), on: { click: () => { store.set('cp.name', name.value); const [b, i] = tc.value ? tc.value.split(',').map(Number) : [null, null]; startOnline({ create: { name: name.value || 'Guest', color: col.value, time: b ? { base: b, inc: i } : null, spectators: sp.checked } }); } } })));
  }
  function joinPrompt(code) {
    const name = h('input', { type: 'text', maxlength: 24, value: store.get('cp.name', store.get('cp.profile', {}).name || ''), placeholder: 'Guest', 'aria-label': t('online.name') });
    show(page(t('online.join'), h('p', { text: 'Room ' + code }), h('label', { class: 'field' }, h('span', { text: t('online.name') }), name), h('button', { class: 'big', text: t('online.join'), on: { click: () => { store.set('cp.name', name.value); startOnline({ join: code, name: name.value || 'Guest' }); } } })));
  }
  function startOnline(p) {
    const net = { seat: null, started: false, clocks: null, opponentName: null, opponentConnected: false, onMessage: null, client: null }; let view = null; let invite = null; const holder = h('div', { class: 'online' }); const errEl = h('p', { class: 'warn', role: 'alert' });
    const upd = () => { if (invite) { invite.hidden = net.started || !net.link; } };
    const client = new OnlineClient({ url: wsUrl(), WS, storage: { get: (k) => store.get(k), set: (k, v) => store.set(k, v) }, onStatus: (s) => { if (s === 'reconnecting') errEl.textContent = t('online.reconnecting'); else if (s === 'open') errEl.textContent = ''; },
      onMessage: (m) => {
        if (m.type === 'error') { errEl.textContent = m.code === 'NO_ROOM' ? t('online.roomGone') : m.message || m.code; if (!view) return; }
        if (!view && (m.type === 'roomState')) { net.client = client; net.seat = m.you.seat; const ctl = new GameController({ mode: 'online', humanSides: m.you.seat === 'spectator' ? [] : [m.you.seat] });
          view = gameView(ctx, { controller: ctl, mode: 'online', online: net, humanSides: m.you.seat === 'spectator' ? [] : [m.you.seat], flipped: m.you.seat === 'b', onExit: () => { client.close(); menu(); } });
          net.link = location.origin + '/r/' + m.roomId; const linkIn = h('input', { type: 'text', readonly: true, value: net.link, 'aria-label': t('online.link') });
          invite = h('div', { class: 'invite' }, h('strong', { text: t('online.link') }), linkIn, h('button', { text: t('online.copy'), on: { click: () => { try { win.navigator.clipboard.writeText(net.link); } catch { linkIn.select && linkIn.select(); } } } }), win.navigator && win.navigator.share ? h('button', { class: 'secondary', text: t('online.share'), on: { click: () => win.navigator.share({ url: net.link, title: 'Chess+' }).catch(() => {}) } }) : null);
          holder.appendChild(errEl); holder.appendChild(invite); holder.appendChild(view.el); current = { el: holder, view, net, destroy: () => { view.destroy(); client.close(); } }; while (rootEl.firstChild) rootEl.removeChild(rootEl.firstChild); rootEl.appendChild(X.shell(ctx, nav, holder, 'online')); }
        if (view) { net.onMessage && net.onMessage(m); upd(); }
      } });
    show({ el: h('main', { class: 'page' }, h('p', { text: t('online.reconnecting') }), errEl), destroy: () => client.close() });
    client.connect().then(() => {
      if (p.create) client.send('createRoom', { roomId: '', name: p.create.name, color: p.create.color, time: p.create.time, spectators: p.create.spectators });
      else { client.room = p.join; const tok = store.get('cp.seat.' + p.join); if (tok) client.send('rejoin', { roomId: p.join, token: tok }); else client.send('joinRoom', { roomId: p.join, name: p.name }); }
    }).catch(() => { errEl.textContent = t('online.noServer'); });
  }
  function start() {
    ctx.applyTheme(); X.installDefs(ctx); const code = roomCodeFromPath(location.pathname);
    if (code) return joinPrompt(code); if (location.hash === '#review') return api.go('review'); menu();
  }
  return { start, ctx, menu, api, startAI, startPass, startCoop, startOnline, show, get current() { return current; } };
}

return Object.assign({}, { "createApp": createApp });
  };
}
