export function register(defs, __r) {
  defs["apps/web/src/game-view.js"] = function () {
const E = __r("packages/engine/src/index.js");
const { t, PIECE_TEXT } = __r("apps/web/src/strings.js");
const { BoardView } = __r("apps/web/src/board.js");
const { MoveInput } = __r("apps/web/src/input.js");
const { GameController } = __r("apps/web/src/controller.js");
const { NAMES, pieceGroup } = __r("apps/web/src/pieces.js");
const { svgEl } = __r("apps/web/src/board.js");
const { RULES } = __r("apps/web/src/guide-data.js");
const { download } = __r("apps/web/src/ui-lib.js");

const SIDE = { w: 'White', b: 'Black' };
function pieceIcon(doc, type, side, size = 28) { const s = svgEl(doc, 'svg', { viewBox: '0 0 100 100', width: size, height: size, class: 'icon', 'aria-hidden': 'true' }); s.appendChild(pieceGroup(doc, type, side)); return s; }
function pieceCard(ctx, type) {
  const { h, doc } = ctx; const p = E.PIECES[type], tx = PIECE_TEXT[type]; const yn = (b) => (b ? t('flag.yes') : t('flag.no'));
  const flags = type === 'P' ? [[t('flag.carry'), true], [t('flag.catapult'), true], [t('flag.swap'), true]] : [[t('flag.promo'), p.promo], [t('flag.carry'), p.carry], [t('flag.catapult'), p.catapult], [t('flag.swap'), p.swap]];
  return h('section', { class: 'card', 'aria-label': NAMES[type] }, h('div', { class: 'card-head' }, pieceIcon(doc, type, 'w', 44), h('div', {}, h('h3', { text: NAMES[type] }), h('small', { text: t('guide.count') + ': ' + p.count }))),
    h('p', { text: tx.blurb }), h('p', { class: 'watch' }, h('strong', { text: t('guide.watchOut') + ': ' }), tx.watch),
    h('table', { class: 'flags', 'aria-label': t('guide.flags') }, h('tbody', {}, flags.map(([k, v]) => h('tr', {}, h('th', { text: k }), h('td', { text: yn(v) }))))));
}
function lastHighlight(ctl) {
  if (!ctl.log.length) return null; const i = ctl.log.length - 1, before = ctl.states[i], m = ctl.log[i].move, P = before.pieces;
  switch (m.kind) { case 'move': return { from: m.from, to: m.to, launch: m.launchTo }; case 'strike': return { from: m.from, to: m.target }; case 'swap': return { from: P[m.pope].sq, to: P[m.target].sq };
    case 'load': return { from: m.by === 'piece' ? P[m.passenger].sq : P[m.jug].sq, to: m.by === 'piece' ? P[m.jug].sq : P[m.passenger].sq }; case 'unload': return { from: P[m.jug].sq, to: m.to };
    case 'castle': { const k = P[before.kingId[before.sideToMove]].sq; return { from: k, to: k + 2 * (m.wing === 'A' ? -1 : 1) }; } }
  return null;
}
function findChecker(st) {
  const side = st.sideToMove, opp = side === 'w' ? 'b' : 'w', ks = E.kingSq(st, side); if (ks < 0) return null;
  for (const p of st.pieces) { if (p.dead || p.side !== opp || p.sq === null || p.type === 'W') continue; const c = E.clone(st);
    for (const q of c.pieces) if (!q.dead && q.side === opp && q.id !== p.id && q.type !== 'W' && q.sq !== null) { c.board[q.sq] = -1; q.sq = null; q.dead = true; }
    if (E.isAttacked(c, opp, ks)) return p.sq; }
  return null;
}
function threatSquares(st) {
  const out = new Set(), B = st.board; const on = (s) => s >= 0 && B[s] !== -2;
  for (const p of st.pieces) { if (p.dead || p.sq === null) continue;
    if (p.type === 'L') { for (const d of E.ALL8) { if (on(p.sq + 3 * d)) out.add(p.sq + 3 * d); if (on(p.sq + d)) out.add(p.sq + d); } }
    if (p.type === 'A') for (const d of E.ALL8) { const m = B[p.sq + d]; if (m >= 0 && st.pieces[m].type === 'P' && on(p.sq + 2 * d)) out.add(p.sq + 2 * d); } }
  return out;
}
function gameView(ctx, cfg) {
  const { doc, h, win } = ctx, S = ctx.settings, sound = ctx.sound;
  const ctl = cfg.controller || new GameController({ ...cfg, aiDelayMs: S.aiDelayMs }); const net = cfg.online || null;
  if (ctl.cfg) ctl.cfg.aiDelayMs = S.aiDelayMs;
  let flipped = cfg.flipped ?? (cfg.humanSides && cfg.humanSides.length === 1 && cfg.humanSides[0] === 'b'); let showThreat = false, hint = null, banner = '', pendingConfirm = null, cover = false, destroyed = false, resultRecorded = false, clock = cfg.clock ? { w: cfg.clock.base * 1000, b: cfg.clock.base * 1000, t: null } : null, chatLog = [], boardArrows = [];
  const root = h('div', { class: 'game' });
  const live = h('div', { class: 'sr-only', 'aria-live': 'polite', role: 'status' });
  const boardWrap = h('div', { class: 'board-wrap' }); const panel = h('div', { class: 'panel' });
  const arrowHelp = h('p', { id: 'board-annotation-help', class: 'board-annotation-tip', text: 'Right-drag from a piece to its destination to draw an arrow. Repeat the same arrow to erase it.' });
  const K = __r("apps/web/src/gamekit.js"); const opt = (k, d = true) => (S[k] === undefined ? d : S[k]); const setOpt = (k, v) => { S[k] = v; ctx.saveSettings(); };
  const evalBar = K.buildEvalBar(h), topStrip = h('div', { class: 'pstrip' }), botStrip = h('div', { class: 'pstrip' }), movesBox = h('div', { class: 'moves-box' }), coachBox = h('div', { class: 'coachbox' }); let moreOpen = false;
  const startLive = () => K.createLive(ctx, ctl, { onUpdate: () => { if (!destroyed) draw(true); } });
  let LA = cfg.noAnalysis || !opt('analysis') ? null : startLive();
  const bv = new BoardView(doc, { onSquare: (sq) => click(sq), onDrop: (a, b) => { if (input.sel !== a) click(a); click(b); }, onArrow: (from, to) => {
    const i = boardArrows.findIndex((a) => a.from === from && a.to === to);
    if (i >= 0) boardArrows.splice(i, 1); else { if (boardArrows.length >= 12) boardArrows.shift(); boardArrows.push({ from, to }); }
    draw();
  } });
  bv.svg.setAttribute('aria-describedby', arrowHelp.id);
  boardWrap.appendChild(bv.svg);
  const promptBar = h('div', { class: 'prompt', hidden: true }), toast = h('div', { class: 'toast', role: 'alert', hidden: true }), overlay = h('div', { class: 'overlay', hidden: true }), drawer = h('aside', { class: 'drawer', hidden: true, 'aria-label': 'Piece help' });
  const mySide = () => {
    if (!ctl.live || ctl.over || ctl.thinking) return null; const s = ctl.state.sideToMove;
    if (net) return net.seat === s && net.started ? s : null;
    if (cfg.mode === 'ai' || cfg.mode === 'coop') return cfg.humanSides.includes(s) ? s : null; return s;
  };
  const input = new MoveInput({ state: () => ctl.state, legal: () => ctl.legal(), side: () => (cover ? null : mySide()) });
  const say = (s) => { live.textContent = ''; setTimeout(() => { live.textContent = s; }, 20); };
  const flash = (msg, rule) => { toast.hidden = false; toast.replaceChildren?.(); while (toast.firstChild) toast.removeChild(toast.firstChild); toast.appendChild(doc.createTextNode(msg)); if (rule && RULES[rule]) toast.appendChild(h('button', { class: 'link', text: t('rule.link', { id: rule }), on: { click: () => showRule(rule) } })); panel.appendChild(toast); clearTimeout(flash.tm); flash.tm = setTimeout(() => { toast.hidden = true; }, 5000); };
  const reasonText = (r) => t('reason.' + r.code) !== 'reason.' + r.code ? t('reason.' + r.code) : (r.code === 'NO_MOVES' ? t('game.noMoves') : r.code === 'SWAP_TARGET' ? t('game.pickSquare') : r.code === 'UNLOAD_TARGET' ? t('game.pickSquare') : r.code.startsWith('CASTLE_') ? t('castle.' + r.code.slice(7).toLowerCase(), { squares: (r.squares || []).join(', ') }) : t('reason.ILLEGAL_MOVE'));
  const showRule = (id) => { const r = RULES[id]; overlay.hidden = false; setOverlay(h('div', { class: 'modal' }, h('h2', { text: id + ': ' + r.title }), r.text.map((x) => h('p', { text: x })), h('button', { text: t('misc.close'), on: { click: () => { overlay.hidden = true; } } }))); };
  const setOverlay = (el) => { while (overlay.firstChild) overlay.removeChild(overlay.firstChild); overlay.appendChild(el); };
  function coach(key, msg) { if (!S.tips || S.seenTips[key]) return; S.seenTips[key] = true; ctx.saveSettings(); banner = msg; draw(); }
  function click(sq) {
    if (cover) return; const r = input.click(sq);
    switch (r.type) {
      case 'select': say(t('a11y.selected', { piece: NAMES[r.piece.type], sq: E.sqName(sq) })); if (r.empty && r.reason) flash(reasonText(r.reason), r.reason.rule);
        if (r.piece.type === 'H' && input.opts.swapAvailable) coach('pope', t('coach.pope')); if (input.opts.strikes.size) coach('ballista', t('coach.ballista')); if (input.opts.loads.size) coach('jug', t('coach.jug')); break;
      case 'illegal': bv.sqEls.get(r.from)?.setAttribute?.('class', bv.sqEls.get(r.from).getAttribute('class') + ' shake'); setTimeout(() => { const el = bv.sqEls.get(r.from); el && el.setAttribute('class', el.getAttribute('class').replace(' shake', '')); }, 400); flash(reasonText(r.reason), r.reason.rule); sound.play('error'); break;
      case 'need-launch': coach('launch', t('coach.launch')); break;
      case 'move': submit(r.move); break;
    }
    draw();
  }
  function submit(move) { if (S.confirmMove || (cfg.mode === 'coop' && cfg.coop === 'confirm')) { pendingConfirm = move; return; } commit(move); }
  function commit(move) {
    pendingConfirm = null; input.clear();
    if (net) { net.client.send('move', { move: E.moveToJSON(move) }); return; }
    const before = ctl.state; const res = ctl.play(move); afterMove(before, move, res);
  }
  function afterMove(before, move, res) {
    const special = move.kind !== 'move' || move.launchTo !== undefined; sound.play(res.status.kind === 'check' ? 'check' : special ? 'special' : ctl.log.at(-1).desc.includes('captured') ? 'capture' : 'move');
    say(t('a11y.moved', { side: SIDE[before.sideToMove], notation: res.notation }) + (res.status.kind === 'check' ? '. ' + t('game.check') : '')); hint = null; banner = '';
    if (clock && cfg.clock) { clock[before.sideToMove] += cfg.clock.inc * 1000; clock.t = Date.now(); }
    if (cfg.mode === 'pass') { if (S.autoFlip) flipped = ctl.state.sideToMove === 'b'; if (S.passInterstitial && !ctl.over) cover = true; }
    if (ctl.over) endGame();
  }
  function endGame() {
    try { ctx.store.set('cp.last.game', 'Start: ' + E.serialize(ctl.states[0]) + '\n\n' + ctl.movesText()); } catch (e) { /* ignore */ }
    sound.play('end'); const st = ctl.status(); const res = ctl.result || (st.kind === 'checkmate' ? { kind: 'checkmate', winner: st.winner } : { kind: 'draw', reason: st.reason });
    if (!resultRecorded && cfg.mode === 'ai' && cfg.humanSides && cfg.humanSides.length === 1) { resultRecorded = true; K.recordLocalResult(ctx.store, { gameId: 'bot-' + ctl.seed + '-' + Date.now() + '-' + ctl.log.length, humanSide: cfg.humanSides[0], result: res, opponentElo: cfg.aiElo || 1000 }); }
    const title = res.winner ? t('game.wins', { side: SIDE[res.winner] }) : res.reason === 'stalemate' || st.kind === 'stalemate' ? t('game.stalemate') : t('game.draw'); say(title);
    setOverlay(h('div', { class: 'modal', role: 'dialog', 'aria-label': t('end.title') }, h('h2', { text: title }), h('p', { text: res.reason ? String(res.reason).replace(/-/g, ' ') : '' }),
      h('div', { class: 'row' }, net ? h('button', { text: t('online.rematch'), on: { click: () => net.client.send('rematch') } }) : h('button', { text: t('end.rematch'), on: { click: () => { overlay.hidden = true; cfg.onNew && cfg.onNew(); } } }), ctx.openReview ? h('button', { text: 'Game review', on: { click: () => { overlay.hidden = true; openReview(); } } }) : null, h('button', { class: 'secondary', text: t('end.review'), on: { click: () => { overlay.hidden = true; ctl.setView(0); draw(); } } }), h('button', { class: 'secondary', text: t('game.menu'), on: { click: () => cfg.onExit && cfg.onExit() } })))); overlay.hidden = false;
  }
  function actionBar() {
    const bar = h('div', { class: 'actions' });
    if (input.hasSwap) { const used = input.opts.swapUsed || !input.opts.swapAvailable; bar.appendChild(h('button', { class: 'tog' + (input.mode === 'swap' ? ' on' : ''), disabled: used, 'aria-pressed': input.mode === 'swap', title: input.opts.swapUsed ? t('reason.SWAP_USED') : '', text: t('game.swap'), on: { click: () => { input.setMode('swap'); draw(); } } })); }
    if (input.hasUnload) bar.appendChild(h('button', { class: 'tog' + (input.mode === 'unload' ? ' on' : ''), 'aria-pressed': input.mode === 'unload', text: t('game.unload'), on: { click: () => { input.setMode('unload'); draw(); } } }));
    if (input.sel !== null && input.opts.piece) bar.appendChild(h('button', { class: 'secondary', 'aria-label': 'Help for this piece', text: t('game.help'), on: { click: () => { while (drawer.firstChild) drawer.removeChild(drawer.firstChild); drawer.appendChild(h('button', { class: 'close', text: t('misc.close'), on: { click: () => { drawer.hidden = true; } } })); drawer.appendChild(pieceCard(ctx, input.opts.piece.type)); drawer.hidden = false; } } }));
    return bar;
  }
  function prompts() {
    while (promptBar.firstChild) promptBar.removeChild(promptBar.firstChild); promptBar.hidden = true; const p = input.pending;
    if (p && p.type === 'launch') { promptBar.hidden = false; promptBar.appendChild(h('strong', { text: t('game.launch') + ' ' + t('game.launchHere') + ' ' + E.sqName(p.landing) })); promptBar.appendChild(h('button', { text: t('game.launch'), on: { click: () => { const r = input.answerLaunch(true); if (r && r.type === 'move') submit(r.move); else if (r && r.type === 'need-promo') {} draw(); } } })); promptBar.appendChild(h('button', { class: 'secondary', text: t('game.skip'), on: { click: () => { const r = input.answerLaunch(false); if (r && r.type === 'move') submit(r.move); draw(); } } })); }
    else if (p && p.type === 'promo') { promptBar.hidden = false; promptBar.appendChild(h('strong', { text: t('game.promote') })); const side = ctl.state.sideToMove; for (const m of p.moves) promptBar.appendChild(h('button', { class: 'promo', title: NAMES[m.promo], 'aria-label': NAMES[m.promo], on: { click: () => { const r = input.answerPromo(m.promo); if (r) submit(r.move); draw(); } } }, pieceIcon(doc, m.promo, side, 34), h('span', { text: NAMES[m.promo] }))); promptBar.appendChild(h('button', { class: 'secondary', text: t('game.cancel'), on: { click: () => { input.clear(); draw(); } } })); }
    else if (pendingConfirm) { promptBar.hidden = false; promptBar.appendChild(h('strong', { text: (cfg.mode === 'coop' ? t('coop.propose') : t('game.confirmMove')) + ': ' + E.toNotation(ctl.state, pendingConfirm) })); promptBar.appendChild(h('button', { text: t('coop.confirmBtn'), on: { click: () => { const m = pendingConfirm; commit(m); draw(); } } })); promptBar.appendChild(h('button', { class: 'secondary', text: t('coop.reject'), on: { click: () => { pendingConfirm = null; draw(); } } })); }
    if (net && net.drawOfferedBy && net.drawOfferedBy !== net.seat) { promptBar.hidden = false; promptBar.appendChild(h('strong', { text: t('online.draw.offered') })); promptBar.appendChild(h('button', { text: t('online.accept'), on: { click: () => { net.client.send('respondDraw', { accept: true }); net.drawOfferedBy = null; draw(); } } })); promptBar.appendChild(h('button', { class: 'secondary', text: t('online.decline'), on: { click: () => { net.client.send('respondDraw', { accept: false }); net.drawOfferedBy = null; draw(); } } })); }
    if (net && net.takebackBy && net.takebackBy !== net.seat) { promptBar.hidden = false; promptBar.appendChild(h('strong', { text: t('online.takeback.asked') })); promptBar.appendChild(h('button', { text: t('online.accept'), on: { click: () => { net.client.send('respondTakeback', { accept: true }); net.takebackBy = null; draw(); } } })); promptBar.appendChild(h('button', { class: 'secondary', text: t('online.decline'), on: { click: () => { net.client.send('respondTakeback', { accept: false }); net.takebackBy = null; draw(); } } })); }
  }
  function marksFor() {
    const out = []; const st = ctl.state; if (!ctl.live || input.sel === null || !input.opts) return out; const o = input.opts;
    for (const sq of input.targets) { let type = 'move'; if (input.mode === 'swap') type = 'swap'; else if (input.mode === 'unload') type = 'unload'; else if (o.strikes.has(sq)) type = 'strike'; else if (o.loads.has(sq)) type = 'load'; else if (o.castles.has(sq)) type = 'castle'; else { const id = st.board[sq]; if (id >= 0 || (o.moves.get(sq) || []).some((m) => m.enPassant)) type = 'capture'; } out.push({ sq, type }); }
    if (input.pending && input.pending.type === 'launch') out.push({ sq: input.pending.landing, type: 'launch' });
    return out;
  }
  function draw(light) {
    if (destroyed) return; const vs = ctl.viewState, st = ctl.state, stat = ctl.status(); const marks = marksFor();
    const chk = ctl.live && (stat.kind === 'check' || stat.kind === 'checkmate') ? { king: E.kingSq(st, st.sideToMove), from: findChecker(st) } : null;
    if (hint) { if (hint.from !== null && hint.from !== undefined) marks.push({ sq: hint.from, type: 'ghost' }); if (hint.to !== null && hint.to !== undefined) marks.push({ sq: hint.to, type: 'ghost' }); }
    if (pendingConfirm || ctl.proposal) { const m = pendingConfirm || ctl.proposal.move; if (m.from !== undefined) marks.push({ sq: m.from, type: 'ghost' }, { sq: m.to, type: 'ghost' }); }
    const proposed = pendingConfirm || (ctl.proposal && ctl.proposal.move);
    const ghost = hint && hint.to !== null && hint.to !== undefined ? hint : proposed && proposed.from !== undefined ? { from: proposed.from, to: proposed.to } : null;
    bv.render({ badge: badgeNow(), state: vs, flipped, coords: S.coords, style: ctx.theme().highlightStyle, sel: ctl.live ? input.sel : null, marks, last: ctl.live ? lastHighlight(ctl) : (ctl.view > 0 ? lastHighlightAt(ctl, ctl.view) : null), check: chk, threat: showThreat ? threatSquares(vs) : null, anim: S.anim !== 'off', ghost, arrows: boardArrows });
    if (light) { renderLight(); return; }
    prompts(); renderPanel(stat); renderLight();
    if (cover) { setOverlay(h('div', { class: 'modal' }, h('h2', { text: t('game.passDevice') }), h('p', { text: ctl.state.sideToMove === 'w' ? t('game.whiteToMove') : t('game.blackToMove') }), h('button', { text: t('misc.ok'), on: { click: () => { cover = false; overlay.hidden = true; draw(); } } }))); overlay.hidden = false; }
    maybeAI();
  }
  const lastHighlightAt = (c, i) => { const saved = c.log; const tmp = { log: saved.slice(0, i), states: c.states }; return lastHighlight(tmp); };
  let aiBusy = false, drawing = false;
  function maybeAI() { if (net || aiBusy || !ctl.isAiTurn() || cover) return; aiBusy = true; const before = ctl.state; ctl.runAI(ctx.ai).then((res) => { aiBusy = false; if (res) { afterMove(before, ctl.log.at(-1).move, res); } draw(); }).catch((e) => { aiBusy = false; if (!destroyed && String(e.message) !== 'aborted') flash('The computer could not move: ' + e.message); }); }
  function renderPanel(stat) {
    while (panel.firstChild) panel.removeChild(panel.firstChild); const st = ctl.state;
    const status = ctl.over ? '' : stat.kind === 'check' ? t('game.check') + '. ' : '';
    const turn = ctl.thinking ? t('ai.thinking') : st.sideToMove === 'w' ? t('game.whiteToMove') : t('game.blackToMove');
    panel.appendChild(h('div', { class: 'status', role: 'status' }, h('strong', { text: status + turn }), ctl.thinking ? h('button', { class: 'secondary', text: t('ai.cancel'), on: { click: () => { ctx.ai && ctx.ai.abort(); ctl.cancelAI(); aiBusy = false; draw(); } } }) : null));
    if (!toast.hidden) panel.appendChild(toast);
    if (ctl.live && input.sel !== null && input.opts) {
      const id = st.board[input.sel], piece = id >= 0 ? st.pieces[id] : null;
      if (piece) panel.appendChild(h('div', { class: 'board-help', role: 'status' }, h('strong', { text: 'Legal moves' }), h('span', { text: NAMES[piece.type] + ' on ' + E.sqName(input.sel) + ' has ' + input.targets.length + ' legal destination' + (input.targets.length === 1 ? '' : 's') + '. Dots are moves, rings are captures, and special markers show Chess+ actions.' })));
    }
    if (showThreat) panel.appendChild(h('div', { class: 'board-help', role: 'status' }, h('strong', { text: 'Threat map' }), h('span', { text: 'Outlined squares show special attack targets from Ballistas and Assassins. A threat marker is not always a legal move.' })));
    if (!ctl.live) panel.appendChild(h('div', { class: 'review' }, h('span', { text: t('game.review') }), h('button', { text: t('game.returnLive'), on: { click: () => { ctl.setView(null); draw(); } } })));
    if (banner) panel.appendChild(h('div', { class: 'coach' }, h('span', { text: banner }), h('button', { text: t('coach.dismiss'), on: { click: () => { banner = ''; draw(); } } })));
    if (net) { panel.appendChild(h('div', { class: 'netstat' }, h('span', { text: net.opponentName ? (net.opponentConnected ? '● ' + net.opponentName : '○ ' + net.opponentName + ' · ' + t('online.disconnected')) : t('online.waiting') }), net.canClaim ? h('button', { text: t('online.claim'), on: { click: () => net.client.send('claimWin') } }) : null)); }
    panel.appendChild(actionBar());
    const ctrls = h('div', { class: 'controls main-controls' }), moreCtrls = h('div', { class: 'controls' });
    const PRIMARY = new Set([t('game.flip'), t('game.undo'), t('ai.hint'), t('game.resign'), t('game.offerDraw'), t('online.takeback')]);
    const btn = (label, fn, cls = 'secondary', dis = false) => (PRIMARY.has(label) ? ctrls : moreCtrls).appendChild(h('button', { class: cls, text: label, disabled: dis, on: { click: fn } }));
    btn(t('game.flip'), () => { flipped = !flipped; draw(); });
    if (cfg.mode === 'ai' || cfg.mode === 'coop') { btn(t('game.undo'), () => { ctl.undoForHuman(); input.clear(); draw(); }, 'secondary', !ctl.log.length); btn(t('ai.hint'), async () => { try {
      const m = await ctl.hint(ctx.ai), mm = E.moveToJSON(m), level = S.hintLevel || 'destination';
      hint = { from: m.from ?? E.sqFromName(mm.from ?? mm.to), to: m.to ?? m.target ?? E.sqFromName(mm.to) };
      if (m.kind === 'swap') hint = { from: ctl.state.pieces[m.pope].sq, to: ctl.state.pieces[m.target].sq };
      if (m.kind === 'load') hint = { from: ctl.state.pieces[m.passenger].sq, to: ctl.state.pieces[m.jug].sq };
      if (m.kind === 'unload') hint = { from: ctl.state.pieces[m.jug].sq, to: m.to };
      if (m.kind === 'strike') hint = { from: m.from, to: m.target };
      if (level === 'gentle') hint.to = null;
      const notation = E.toNotation(ctl.state, m);
      let idea = m.kind === 'strike' ? 'The Ballista attacks ' + E.sqName(m.target) + '.' : m.kind === 'swap' ? 'The Pope changes places with a friendly piece.' : m.kind === 'load' ? 'The Juggernaut carries a friendly piece.' : m.kind === 'unload' ? 'The Juggernaut unloads its passenger.' : 'Watch what this move attacks and defends.';
      if (m.kind === 'move' && ctl.state.board[m.to] >= 0) idea = 'It captures the ' + NAMES[ctl.state.pieces[ctl.state.board[m.to]].type] + ' on ' + E.sqName(m.to) + '.';
      else if (m.kind === 'move' && E.getStatus(E.applyUnchecked(ctl.state, m)).kind === 'check') idea = 'It gives check.';
      banner = level === 'gentle' ? 'Look at the highlighted piece. What useful move can it make?' : level === 'destination' ? 'Try the highlighted destination. Notice what the move attacks or protects.' : 'Engine choice: ' + notation + '. ' + idea;
      draw();
    } catch (e) { flash(String(e.message)); } }, 'secondary', !ctl.isHumanTurn()); }
    if (cfg.mode === 'pass') btn(t('game.undo'), () => { if (ctx.win.confirm ? ctx.win.confirm('Both players agree to take back the last move?') : true) { ctl.undo(1); input.clear(); draw(); } }, 'secondary', !ctl.log.length);
    if (net) { btn(t('game.offerDraw'), () => net.client.send('offerDraw')); btn(t('online.takeback'), () => net.client.send('requestTakeback')); }
    btn(t('game.threat'), () => { showThreat = !showThreat; draw(); }, showThreat ? 'tog on' : 'secondary');
    if (!ctl.over && ctl.live) btn(t('game.resign'), () => { if (net) net.client.send('resign'); else { const s = cfg.humanSides && cfg.humanSides.length === 1 ? cfg.humanSides[0] : ctl.state.sideToMove; ctl.resign(s); endGame(); draw(); } });
    btn(t('game.copyFen'), () => { try { win.navigator.clipboard.writeText(E.serialize(ctl.state)); flash('Copied.'); } catch { flash(E.serialize(ctl.state)); } });
    btn(t('game.download'), () => download(doc, win, 'chess-plus-game.txt', 'Start: ' + E.serialize(E.newGame()) + '\n\n' + ctl.movesText() + '\n'));
    btn(t('game.menu'), () => cfg.onExit && cfg.onExit(), 'secondary');
    panel.appendChild(ctrls);
    panel.appendChild(coachBox);
    panel.appendChild(movesBox);
    panel.appendChild(h('div', { class: 'more-toggle' }, h('button', { class: 'secondary', 'aria-expanded': String(moreOpen), text: moreOpen ? 'Hide extras' : 'More', on: { click: () => { moreOpen = !moreOpen; draw(); } } })));
    if (moreOpen) panel.appendChild(morePanel(moreCtrls));
    if (net) panel.appendChild(chatEl());
  }
  function setAnalysis(on) { setOpt('analysis', on); if (on && !LA) LA = startLive(); else if (!on && LA) { LA.destroy(); LA = null; } draw(); }
  function morePanel(moreCtrls) {
    const box = h('div', { class: 'more' }); box.appendChild(moreCtrls);
    if (boardArrows.length) box.appendChild(h('button', { class: 'secondary', text: 'Clear board arrows', on: { click: () => { boardArrows = []; draw(); } } }));
    const tog = (label, checked, fn) => h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked, on: { change: (e) => fn(e.target.checked) } }), h('span', { text: label }));
    box.appendChild(h('div', { class: 'more-grid' }, tog('Evaluation bar', opt('evalBar'), (v) => { setOpt('evalBar', v); draw(); }), tog('Move ratings', opt('ratings'), (v) => { setOpt('ratings', v); draw(); }), tog('Stockfish explanations', opt('coachOn'), (v) => { setOpt('coachOn', v); draw(); }), tog('Engine analysis', !!LA, setAnalysis)));
    box.appendChild(h('div', { class: 'row' }, h('span', { class: 'muted', text: 'Notation' }), h('div', { class: 'seg', role: 'group', 'aria-label': 'Notation style' }, [['short', 'Short'], ['long', 'Long']].map(([v, l]) => h('button', { 'aria-pressed': String(opt('notation', 'short') === v), text: l, on: { click: () => { setOpt('notation', v); draw(); } } })))));
    box.appendChild(h('label', { class: 'field inline' }, h('span', { text: 'Hint detail' }), h('select', { value: S.hintLevel || 'destination', 'aria-label': 'Hint detail', on: { change: (e) => { setOpt('hintLevel', e.target.value); } } }, [['gentle', 'Gentle · piece only'], ['destination', 'Helpful · destination'], ['full', 'Full · move and idea']].map(([v, label]) => h('option', { value: v, selected: (S.hintLevel || 'destination') === v, text: label })))));
    const cap = ctl.captured(); box.appendChild(h('div', { class: 'captured' }, ['w', 'b'].map((s) => h('div', { class: 'capline', 'aria-label': SIDE[s] + ' pieces captured' }, cap[s].map((ty) => pieceIcon(doc, ty, s, 20))))));
    const sp = ctl.specials(); if (sp.length) box.appendChild(h('div', { class: 'specials' }, h('h4', { text: t('panel.status') }), h('ul', {}, sp.map((x) => h('li', {}, pieceIcon(doc, x.type, x.side, 18), ' ' + (x.type === 'H' ? t(x.used ? 'status.popeUsed' : 'status.popeReady', { sq: x.sq }) : x.type === 'J' ? (x.cargo ? t('status.jugLoaded', { sq: x.sq, piece: x.cargo }) : t('status.jugEmpty', { sq: x.sq })) : t(x.locked ? 'status.wallLocked' : 'status.wallFree', { sq: x.sq })))))));
    if (ctl.log.length) { box.appendChild(h('div', { class: 'eventlog' }, h('h4', { text: t('panel.log') }), h('ul', {}, ctl.log.slice(-5).reverse().map((l) => h('li', { text: l.desc }))))); box.appendChild(h('div', { class: 'row' }, h('button', { class: 'secondary', text: 'Copy notation', on: { click: () => { try { win.navigator.clipboard.writeText(ctl.movesText()); flash('Copied.'); } catch (e) { flash(ctl.movesText()); } } } }))); }
    return box;
  }
  function getNames() {
    if (cfg.names) return cfg.names;
    if (net) { const me = net.seat; if (me !== 'w' && me !== 'b') return { w: 'White', b: 'Black' }; const opp = me === 'w' ? 'b' : 'w'; return { [me]: 'You', [opp]: net.opponentName || 'Opponent' }; }
    if (cfg.mode === 'ai' || cfg.mode === 'coop') { const hs = cfg.humanSides[0]; return { [hs]: cfg.mode === 'coop' ? 'You and a friend' : 'You', [hs === 'w' ? 'b' : 'w']: 'Computer ' + (cfg.aiElo || '') }; }
    return { w: 'White', b: 'Black' };
  }
  function badgeNow() {
    if (!LA || !opt('ratings')) return null; const idx = (ctl.view === null ? ctl.log.length : ctl.view) - 1; if (idx < 0) return null; const r = LA.ratingAt(idx); if (!r) return null;
    const lh = ctl.live ? lastHighlight(ctl) : (ctl.view > 0 ? lastHighlightAt(ctl, ctl.view) : null); if (!lh) return null; const rr = K.RATINGS[r.key]; return { sq: lh.launch !== undefined && lh.launch !== null ? lh.launch : lh.to, color: rr.color, sym: rr.sym };
  }
  function renderLight() { renderStrips(); updateEvalBar(); renderMoveReader(); renderCoach(); }
  function renderStrips() {
    const names = getNames(), cap = ctl.captured(), c = net && net.clocks ? net.clocks : clock;
    const f = (ms) => { if (ms === null || ms === undefined) return '--:--'; const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const bottom = flipped ? 'b' : 'w', top = flipped ? 'w' : 'b';
    for (const [el, s] of [[topStrip, top], [botStrip, bottom]]) {
      while (el.firstChild) el.removeChild(el.firstChild); const o = s === 'w' ? 'b' : 'w'; const turn = ctl.state.sideToMove === s && !ctl.over;
      el.className = 'pstrip' + (turn ? ' turn' : '');
      el.appendChild(h('span', { class: 'pav' }, cfg.avatars && cfg.avatars[s] ? cfg.avatars[s]() : pieceIcon(doc, 'K', s, 26)));
      el.appendChild(h('strong', { class: 'pname', text: names[s] || SIDE[s] }));
      el.appendChild(h('span', { class: 'pcaps', 'aria-label': 'Captured pieces' }, cap[o].map((ty) => pieceIcon(doc, ty, o, 16))));
      if (c) el.appendChild(h('span', { class: 'clock' + (turn ? ' run' : ''), 'data-side': s, text: f(c[s]) }));
    }
  }
  function updateEvalBar() {
    root.className = 'game' + (LA && opt('evalBar') ? '' : ' no-eval'); if (!LA) return;
    const i = ctl.view === null ? ctl.states.length - 1 : ctl.view; let cp = LA.cpAt(i), pending = false;
    if (cp === null) { pending = !LA.failed; for (let k = i - 1; k >= 0 && cp === null; k--) cp = LA.cpAt(k); }
    evalBar.update(cp, flipped, pending);
  }
  function renderMoveReader() {
    while (movesBox.firstChild) movesBox.removeChild(movesBox.firstChild);
    const cur = ctl.view === null ? ctl.log.length : ctl.view, last = ctl.log.length;
    const nb = (label, aria, to, dis) => h('button', { class: 'secondary', 'aria-label': aria, text: label, disabled: dis, on: { click: () => ctl.setView(Math.max(0, Math.min(last, to))) } });
    movesBox.appendChild(h('div', { class: 'mr-nav' }, nb('\u00ab', 'First position', 0, cur === 0), nb('\u2039', 'Previous move', cur - 1, cur === 0), nb('\u203a', 'Next move', cur + 1, cur >= last), nb('\u00bb', 'Latest position', last, cur >= last)));
    const reader = K.buildMoveReader(h, doc, ctl, { notation: opt('notation', 'short'), ratingAt: LA ? (i) => LA.ratingAt(i) : null, showRatings: opt('ratings'), current: cur, onJump: (i) => ctl.setView(i) });
    const sc = h('div', { class: 'mr-scroll' }, reader); movesBox.appendChild(sc); sc.scrollTop = sc.scrollHeight;
  }
  function renderCoach() {
    while (coachBox.firstChild) coachBox.removeChild(coachBox.firstChild); coachBox.hidden = true; if (!LA || !opt('coachOn') || !opt('ratings')) return;
    const end = ctl.view === null ? ctl.log.length : ctl.view;
    const idx = K.coachMoveIndex(ctl.log, end, { mode: cfg.mode, humanSide: net && net.seat }); if (idx < 0) return;
    const r = LA.ratingAt(idx); if (!r || r.key === 'unknown') return;
    const coach = K.coachById('stockfish'); coachBox.hidden = false; coachBox.appendChild(K.coachAvatar(doc, coach, 36));
    coachBox.appendChild(h('div', { class: 'cb-text' }, h('strong', { text: K.entryNotation(ctl, idx, opt('notation', 'short')) + ' is ' + K.RATINGS[r.key].label.toLowerCase() }), h('span', { text: K.coachLine(coach, r.key, idx) })));
  }
  function openReview() { if (!ctx.openReview) return; ctx.openReview({ ctl, evals: LA ? LA.evals : null, names: getNames(), flipped, humanSides: cfg.humanSides, mode: cfg.mode }); }
  function clocksEl() {
    const c = net && net.clocks ? net.clocks : clock; const f = (ms) => { if (ms === null || ms === undefined) return '--:--'; const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    return h('div', { class: 'clocks' }, ['b', 'w'].map((s) => h('div', { class: 'clock' + (ctl.state.sideToMove === s && !ctl.over ? ' run' : ''), 'data-side': s, text: SIDE[s] + ' ' + f(c[s]) })));
  }
  function chatEl() {
    const input2 = h('input', { type: 'text', maxlength: 200, 'aria-label': t('online.chat') }); const send = () => { if (input2.value.trim()) { net.client.send('chat', { text: input2.value }); input2.value = ''; } };
    input2.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
    return h('div', { class: 'chat' }, h('h4', { text: t('online.chat') }), h('ul', {}, chatLog.slice(-30).map((c) => h('li', {}, h('b', { text: c.from + ': ' }), c.text))), h('div', { class: 'row' }, input2, h('button', { text: t('online.send'), on: { click: send } })));
  }
  // --- online message handling ---
  function rebuild(snapshot) {
    const fresh = new GameController({ ...cfg, mode: 'online' }); for (const m of snapshot.moves) { try { fresh.play(E.moveFromJSON(m.move)); } catch { break; } }
    ctl.states = fresh.states; ctl.log = fresh.log; ctl.view = null; ctl._lk = null; ctl.result = snapshot.result ? { kind: snapshot.result.kind, winner: snapshot.result.winner, reason: snapshot.result.reason } : null; input.clear();
    if (fresh.state.hash !== snapshot.stateHash) net.client.send('sync');
  }
  function onNet(m) {
    if (destroyed) return;
    switch (m.type) {
      case 'roomState': case 'sync': case 'gameStarted': if (m.fen !== undefined) { if (m.you && m.you.seat) net.seat = m.you.seat; net.started = !!(m.room && m.room.started); net.info = m.room; rebuild(m); applyRoom(m.room); if (m.clocksMs) setClocks(m.clocksMs); if (m.type === 'gameStarted' && m.rematch) { overlay.hidden = true; if (m.you && m.you.seat) net.seat = m.you.seat; flipped = net.seat === 'b'; } if (m.you && m.you.seat === 'b' && m.type === 'roomState') flipped = true; if (ctl.result) endGame(); } break;
      case 'playerJoined': case 'playerLeft': if (m.room) { applyRoom(m.room); net.started = m.room.started; } net.canClaim = false; if (m.type === 'playerLeft' && m.seat !== net.seat) { setTimeout(() => { net.canClaim = !net.opponentConnected && !ctl.over; draw(); }, m.claimAfterMs || 90000); } break;
      case 'moveApplied': { try { const before = ctl.state; const res = ctl.play(E.moveFromJSON(m.move)); afterMove(before, ctl.log.at(-1).move, res); if (ctl.state.hash !== m.stateHash) net.client.send('sync'); } catch { net.client.send('sync'); } if (m.clocksMs) setClocks(m.clocksMs); net.drawOfferedBy = null; net.takebackBy = null; break; }
      case 'illegalMove': flash(reasonText({ code: m.code }), m.rule); sound.play('error'); break;
      case 'drawOffered': net.drawOfferedBy = m.by; break; case 'takebackRequested': net.takebackBy = m.by; break;
      case 'gameOver': ctl.result = { kind: m.result.kind, winner: m.result.winner, reason: m.result.reason }; if (m.clocksMs) setClocks(m.clocksMs); endGame(); break;
      case 'chat': chatLog.push(m); break; case 'error': flash(m.message || m.code); break;
    }
    draw();
  }
  function applyRoom(room) { if (!room) return; const opp = net.seat === 'w' ? 'b' : 'w'; const p = room.players && room.players[opp]; net.opponentName = p ? p.name : null; net.opponentConnected = !!(p && p.connected); }
  function setClocks(c) { net.clocks = { ...c }; net.clocksAt = Date.now(); }
  const tick = setInterval(() => {
    if (destroyed) return; if (net && net.clocks && net.started && !ctl.over) { const c = net.clocks; const s = ctl.state.sideToMove; if (c[s] !== null && c[s] !== undefined) { const el = panel.querySelector ? null : null; net.clocks = { ...c, [s]: Math.max(0, c[s] - 250) }; } draw2(); }
    else if (clock && cfg.mode === 'pass' && !ctl.over && ctl.log.length) { const s = ctl.state.sideToMove; clock[s] = Math.max(0, clock[s] - 250); if (clock[s] === 0) { ctl.result = { kind: 'timeout', winner: s === 'w' ? 'b' : 'w', reason: 'flag' }; endGame(); draw(); } else draw2(); }
  }, 250);
  tick.unref && tick.unref();
  const draw2 = () => renderStrips();
  function build() {
    root.appendChild(h('a', { class: 'skip', href: '#board', text: t('a11y.skip') })); root.appendChild(live);
    boardWrap.setAttribute('id', 'board'); root.appendChild(h('div', { class: 'stage' }, h('div', { class: 'boardcol' }, topStrip, h('div', { class: 'boardrow' }, evalBar.el, boardWrap), arrowHelp, botStrip), panel)); root.appendChild(promptBar); root.appendChild(toast); root.appendChild(drawer); root.appendChild(overlay);
    if (net) { net.onMessage = onNet; net.client.send('sync'); } else if (cfg.restore) {}
    draw();
  }
  const off = ctl.on(() => { if (!destroyed && !drawing) { drawing = true; try { draw(); } finally { drawing = false; } } });
  build();
  return { el: root, ctl, input, draw, bv, analysis: () => LA, destroy() { destroyed = true; off(); clearInterval(tick); ctl.cancelAI(); if (LA) LA.destroy(); ctx.ai && ctx.ai.terminate(); }, onNet, click };
}

return Object.assign({}, { "pieceIcon": pieceIcon, "pieceCard": pieceCard, "lastHighlight": lastHighlight, "findChecker": findChecker, "threatSquares": threatSquares, "gameView": gameView });
  };
}
