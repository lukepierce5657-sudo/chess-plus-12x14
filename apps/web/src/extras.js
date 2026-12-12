export function register(defs, __r) {
  defs["apps/web/src/extras.js"] = function () {
// extras: sidebar shell, local profile, bots, practice studio, AI arena and feedback.
// Runs locally in the browser; guest profiles and ratings stay on this device.
const E = __r("packages/engine/src/index.js");
const { t } = __r("apps/web/src/strings.js");
const { BoardView, svgEl } = __r("apps/web/src/board.js");
const { MoveInput } = __r("apps/web/src/input.js");
const { GameController } = __r("apps/web/src/controller.js");
const { pieceIcon, gameView, lastHighlight } = __r("apps/web/src/game-view.js");
const { lessonBoard } = __r("apps/web/src/guide-view.js");
const { LESSONS, RULES } = __r("apps/web/src/guide-data.js");
const { NAMES } = __r("apps/web/src/pieces.js");
const { PIECE_TEXT } = __r("apps/web/src/strings.js");
const { download } = __r("apps/web/src/ui-lib.js");
const { levelParams, tierName } = __r("packages/ai/src/levels.js");

const VERSION = '';
// Where feedback is sent. Leave '' to keep feedback on this device only (people can still copy or download it).
// To collect feedback from friends, make a free form at formspree.io (or similar) and paste its URL here.
const FEEDBACK_ENDPOINT = '';
const FEEDBACK_EMAIL = ''; // optional: a mailto: fallback address
const LET = 'abcdefghijkl';

/* ---------------- bots ---------------- */
const BOTS = [
  { id: 'pip', name: 'Pip', elo: 150, style: 'chaos', piece: 'P', hue: 330, blurb: 'Just learned the rules and plays on pure vibes. Never knows what comes next, not even Pip.', trait: 'Random and silly',
    hello: 'Hi! I think the pointy hat piece goes sideways?', gloat: ['Ooh, I got one!', 'Was that allowed? It worked!'], ouch: ['Hey, that one was my friend!', 'Aww.'], check: ['Is that check? I think that is check!'], win: ['I won?! I won!'], lose: ['Good game! Can we play again?'], draw: ['A draw! That is like winning, right?'] },
  { id: 'maple', name: 'Maple', elo: 350, style: null, piece: 'N', hue: 140, blurb: 'Friendly and never in a hurry. A gentle first opponent that still plays real moves.', trait: 'Gentle and steady',
    hello: 'Hello! Take your time. I am happy to play.', gloat: ['Sorry about that one!', 'I spotted a chance.'], ouch: ['Nice move!', 'Well spotted.'], check: ['Careful, that is check.'], win: ['Good game! You will get me next time.'], lose: ['Well played! That was fun.'], draw: ['A fair result. Thanks for the game.'] },
  { id: 'gus', name: 'Gus', elo: 600, style: 'aggressive', piece: 'R', hue: 18, blurb: 'Grabs every piece he can, even when it is a trap. Punish his greed.', trait: 'Loves captures',
    hello: 'Let us trade some pieces!', gloat: ['Mine now!', 'Crunch.'], ouch: ['You will pay for that!', 'Lucky.'], check: ['Check! Run!'], win: ['Too easy!'], lose: ['I got greedy again...'], draw: ['A draw? Boring!'] },
  { id: 'pia', name: 'Pope Pia', elo: 850, style: 'swapper', piece: 'H', hue: 285, blurb: 'Loves a Pope swap. Watch for pieces that suddenly trade places.', trait: 'Swap tricks',
    hello: 'Bless your game. Shall we swap places?', gloat: ['A little miracle.', 'The swap was divine.'], ouch: ['A setback, nothing more.'], check: ['Check, my friend.'], win: ['Amen.'], lose: ['A well deserved win.'], draw: ['Peace at last.'] },
  { id: 'jax', name: 'Jax', elo: 1100, style: 'jugger', piece: 'J', hue: 205, blurb: 'Always loading up his Juggernauts. Capturing one loses the passenger too, so look closely.', trait: 'Juggernaut cargo',
    hello: 'All aboard! Let me load up.', gloat: ['Delivery complete.', 'Unloading trouble.'], ouch: ['Whoa, that hurt the whole crew.'], check: ['Check! Special delivery.'], win: ['Cargo delivered. Game over.'], lose: ['You beat my convoy. Respect.'], draw: ['We both ran out of road.'] },
  { id: 'barb', name: 'Baroness Barb', elo: 1400, style: 'sniper', piece: 'L', hue: 45, blurb: 'Fires her Ballistas the second she can. Three squares away is not safe.', trait: 'Ballista strikes',
    hello: 'Mind the three-square line.', gloat: ['Direct hit.', 'Range is everything.'], ouch: ['A lucky shot of your own.'], check: ['In my sights. Check.'], win: ['Target eliminated.'], lose: ['You dodged every shot. Impressive.'], draw: ['A standoff.'] },
  { id: 'winnie', name: 'Wall Winnie', elo: 1650, style: 'turtle', piece: 'W', hue: 170, blurb: 'Builds a fortress and waits for you to slip. Patient and very hard to crack.', trait: 'Defensive',
    hello: 'No rush. I will be right here.', gloat: ['You walked into that.', 'Patience pays.'], ouch: ['Fine. I will rebuild.'], check: ['Check. Calmly.'], win: ['The wall holds.'], lose: ['You found a crack. Well done.'], draw: ['An unbreakable draw.'] },
  { id: 'zed', name: 'Grandmaster Zed', elo: 2100, style: null, piece: 'Q', hue: 250, blurb: 'Full strength. No mistakes on purpose. Bring your best.', trait: 'Maximum strength',
    hello: 'Good luck. You will need it.', gloat: ['As expected.', 'Calculated.'], ouch: ['Interesting. Not enough.'], check: ['Check.'], win: ['Resign next time.'], lose: ['Impressive. Truly.'], draw: ['A draw. Respectable.'] },
];
const botById = (id) => BOTS.find((b) => b.id === id) || BOTS[1];

/* ---------------- small helpers ---------------- */
function icon(ctx, kind, size = 26) {
  const { doc } = ctx; const s = svgEl(doc, 'svg', { viewBox: '0 0 24 24', width: size, height: size, class: 'ni-svg', 'aria-hidden': 'true' });
  const p = (d, extra = {}) => s.appendChild(svgEl(doc, 'path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra }));
  if (kind === 'feedback') p('M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z');
  else if (kind === 'settings') { p('M4 7h9M17 7h3M4 17h3M11 17h9'); s.appendChild(svgEl(doc, 'circle', { cx: 15, cy: 7, r: 2, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 })); s.appendChild(svgEl(doc, 'circle', { cx: 9, cy: 17, r: 2, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 })); }
  else if (kind === 'home') p('M3 11l9-8 9 8M5 10v10h14V10');
  return s;
}
function avatar(ctx, bot, size = 64) {
  const { h } = ctx; return h('div', { class: 'bot-av', style: { '--c': String(bot.hue), '--sz': size + 'px' }, 'aria-hidden': 'true' }, pieceIcon(ctx.doc, bot.piece, 'w', Math.round(size * 0.62)));
}
function copyText(ctx, text, done) {
  const { win, doc } = ctx; let ok = false;
  try { if (win.navigator && win.navigator.clipboard && win.navigator.clipboard.writeText) { win.navigator.clipboard.writeText(text).then(() => done && done(true), () => fallback()); return; } } catch (e) { /* fall through */ }
  function fallback() { try { const ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; doc.body.appendChild(ta); ta.select(); ok = doc.execCommand && doc.execCommand('copy'); doc.body.removeChild(ta); } catch (e) { ok = false; } done && done(!!ok); }
  fallback();
}
function parseRows(fen) {
  const rows = String(fen).trim().split(/\s+/)[0].split('/'); const m = new Map();
  rows.forEach((row, i) => {
    const r = 14 - i; let f = 0, j = 0;
    while (j < row.length) {
      const c = row[j];
      if (c >= '0' && c <= '9') { let n = ''; while (j < row.length && row[j] >= '0' && row[j] <= '9') n += row[j++]; f += +n; continue; }
      let tok = c; j++;
      if (row[j] === "'") { tok += "'"; j++; }
      if (row[j] === '(') { const k = row.indexOf(')', j); tok += row.slice(j, k + 1); j = k + 1; }
      m.set(LET[f] + r, tok); f++;
    }
  });
  return m;
}
function rowsFromMap(map, side) {
  const rows = [];
  for (let r = 14; r >= 1; r--) { let row = '', run = 0; for (let f = 0; f < 12; f++) { const v = map.get(LET[f] + r); if (!v) { run++; continue; } if (run) { row += run; run = 0; } row += v; } if (run) row += run; rows.push(row); }
  return rows.join('/') + ' ' + side + ' - - 0 1 -';
}
const tokSide = (tok) => (tok[0] === tok[0].toUpperCase() ? 'w' : 'b');
const tokType = (tok) => tok[0].toUpperCase();
const stripMark = (s) => s.replace(/[+#!?]+$/g, '');
const SIDE_NAME = { w: 'White', b: 'Black' };
const hlAt = (ctl, i) => lastHighlight({ log: ctl.log.slice(0, i), states: ctl.states });


/* Shared paint for the smooth piece look (gradients and a soft gloss). Colors follow the active theme. */
function installDefs(ctx) {
  const { doc } = ctx; if (doc.getElementById && doc.getElementById('cp-defs')) return;
  const svg = svgEl(doc, 'svg', { id: 'cp-defs', width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false', style: 'position:absolute;width:0;height:0;overflow:hidden' });
  const defs = svgEl(doc, 'defs'); const grad = (id, stops) => { const g = svgEl(doc, 'linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }); for (const [o, st] of stops) g.appendChild(svgEl(doc, 'stop', { offset: o, style: st })); defs.appendChild(g); };
  grad('cp-w', [['0', 'stop-color: color-mix(in srgb, var(--pieceWhite) 90%, #ffffff)'], ['1', 'stop-color: color-mix(in srgb, var(--pieceWhite) 80%, #8c91a3)']]);
  grad('cp-b', [['0', 'stop-color: color-mix(in srgb, var(--pieceBlack) 76%, #ffffff)'], ['1', 'stop-color: color-mix(in srgb, var(--pieceBlack) 88%, #000000)']]);
  grad('cp-gloss', [['0', 'stop-color:#fff;stop-opacity:.75'], ['0.55', 'stop-color:#fff;stop-opacity:0']]);
  svg.appendChild(defs); doc.body.appendChild(svg);
}

/* ---------------- sidebar shell ---------------- */
function shell(ctx, nav, el, key) {
  const { h, doc } = ctx;
  const items = [['home', 'Home', () => icon(ctx, 'home')], ['bots', 'Play a bot', () => pieceIcon(doc, 'A', 'w', 28)], ['pass', 'Pass and play', () => pieceIcon(doc, 'P', 'w', 28)], ['coop', 'Co-op vs computer', () => pieceIcon(doc, 'J', 'w', 28)], ['online', 'Play online', () => pieceIcon(doc, 'Q', 'w', 28)],
    ['practice', 'Practice', () => pieceIcon(doc, 'N', 'w', 28)], ['arena', 'AI Arena', () => pieceIcon(doc, 'L', 'w', 28)], ['stockfish', 'Stockfish review', () => KIT.coachAvatar(doc, KIT.coachById('stockfish'), 28)], ['learn', 'Learn', () => pieceIcon(doc, 'W', 'w', 28)], ['profile', 'Profile', () => pieceIcon(doc, 'K', 'w', 28)], ['feedback', 'Feedback', () => icon(ctx, 'feedback')], ['settings', 'Settings', () => icon(ctx, 'settings')]];
  const side = h('nav', { class: 'side', 'aria-label': 'Main menu' },
    h('button', { class: 'brand', 'aria-label': 'Chess+ home', on: { click: () => nav.home() } }, pieceIcon(doc, 'K', 'w', 34), h('span', { text: 'Chess+' })),
    items.map(([k, label, ic]) => h('button', { class: 'nav' + (k === key ? ' on' : ''), 'aria-current': k === key ? 'page' : null, on: { click: () => nav[k]() } }, h('span', { class: 'ni' }, ic()), h('span', { class: 'lbl', text: label }))),
    h('div', { class: 'spacer' }), h('div', { class: 'foot', text: 'Chess+ · free and open source (MIT)' }));
  return h('div', { class: 'shell' }, side, h('div', { class: 'shell-main', id: 'main' }, el));
}

/* ---------------- home ---------------- */
function homeView(ctx, api) {
  const { h, store, doc } = ctx; const done = ctx.lessonDone; const profile = KIT.getLocalProfile(store);
  const lessons = LESSONS, lessonsDone = lessons.filter((l) => done(l.id)).length;
  const saved = store.get('cp.pass.save', null); const lastBot = botById(store.get('cp.lastbot', 'maple'));
  const next = lessonsDone === 0 ? { k: 'tour', title: 'Start here: explore Chess+ Academy', text: 'Learn every piece and special rule through guided, hands-on missions.', btn: 'Start the Chess+ Academy' }
    : { k: 'bots', title: 'Next: play a bot', text: 'Pick a character and play a full game. ' + lastBot.name + ' is a good choice.', btn: 'Choose a bot' };
  const tile = (title, sub, key, pc) => h('button', { class: 'tile', on: { click: () => api.go(key) } }, h('div', { class: 'ti' }, pieceIcon(doc, pc, 'w', 34), h('strong', { text: title })), h('span', { class: 'sub', text: sub }));
  const el = h('main', { class: 'page wide' },
    h('div', {}, h('h1', { class: 'h-title', text: 'Welcome to Chess+' }), h('p', { class: 'h-sub', text: t('app.tagline') })),
    h('section', { class: 'hero' }, h('div', {}, h('h2', { text: 'Play a game now' }), h('p', { text: 'Face ' + lastBot.name + ' (' + lastBot.elo + '), or choose any of the ' + BOTS.length + ' bots.' })),
      h('div', { class: 'row' }, h('button', { class: 'big', text: 'Play ' + lastBot.name, on: { click: () => api.playBot(lastBot.id, 'w') } }), h('button', { class: 'big secondary', text: 'Choose a bot', on: { click: () => api.go('bots') } }))),
    h('section', { class: 'profile-summary' }, h('div', { class: 'profile-mark' }, pieceIcon(doc, 'K', 'w', 36)), h('div', { class: 'profile-copy' }, h('strong', { text: profile.name + ' · Guest profile' }), h('span', { class: 'muted', text: 'Practice rating ' + profile.rating + ' · ' + profile.stats.games + ' bot games' })), h('button', { class: 'secondary', text: 'View profile', on: { click: () => api.go('profile') } })),
    h('section', { class: 'start-here' }, h('strong', { text: next.title }), h('span', { text: next.text }), h('button', { text: next.btn, on: { click: () => api.go(next.k) } })),
    store.get('cp.last.game', null) ? h('section', { class: 'start-here' }, h('strong', { text: 'Your last game is ready to review.' }), h('button', { text: 'Review it', on: { click: () => { const r = gameFromText(store.get('cp.last.game', '')); if (r.ctl.log.length) api.review({ ctl: r.ctl, names: { w: 'White', b: 'Black' } }); } } })) : null,
    saved ? h('section', { class: 'start-here' }, h('strong', { text: 'You have a saved pass-and-play game.' }), h('button', { text: 'Resume it', on: { click: () => api.go('resume') } })) : null,
    h('section', { class: 'stockfish-home' }, KIT.coachAvatar(doc, KIT.coachById('stockfish'), 76), h('div', {}, h('strong', { text: 'One reviewer for every game: Stockfish' }), h('span', { class: 'muted', text: 'Get move-by-move feedback, engine analysis, and a replayable practice position from your biggest missed opportunity.' })), h('button', { class: 'secondary', text: 'Choose a mode', on: { click: () => api.go('stockfish') } })),
    h('h2', { class: 'sec-title', text: 'Ways to play and learn' }),
    h('div', { class: 'tiles' },
      tile('Play a bot', BOTS.length + ' characters, from Pip (' + BOTS[0].elo + ') to Zed (' + BOTS[BOTS.length - 1].elo + ').', 'bots', 'A'),
      tile('Practice board', 'Move any piece anywhere. Set up positions and try ideas.', 'practice', 'N'),
      tile('AI Arena', 'Watch bots battle, or referee ChatGPT against Gemini.', 'arena', 'L'),
      tile('Stockfish review', 'Choose a game mode with analysis and move-by-move feedback.', 'stockfish', 'L'),
      tile('Learn Chess+', lessonsDone + ' of ' + lessons.length + ' lessons done. Pieces, rules and a cheat sheet.', 'learn', 'W'),
      tile('Pass and play', 'Two players, one device.', 'pass', 'P'),
      tile('Co-op vs computer', 'You and a friend against the bot.', 'coop', 'J'),
      tile('Play a friend online', 'Share a link and play from two devices.', 'online', 'Q')),
    h('h2', { class: 'sec-title', text: 'Help make Chess+ better' }),
    h('div', { class: 'tiles' }, h('button', { class: 'tile', on: { click: () => api.go('feedback') } }, h('div', { class: 'ti' }, icon(ctx, 'feedback', 30), h('strong', { text: 'Send feedback' })), h('span', { class: 'sub', text: 'Ideas, bugs, or anything confusing. It takes a minute.' }))));
  return { el };
}

/* ---------------- bots ---------------- */
function botsView(ctx, api) {
  const { h, store } = ctx; let sel = store.get('cp.lastbot', 'maple'), color = store.get('cp.lastcolor', 'w');
  const grid = h('div', { class: 'botgrid' }), detail = h('aside', { class: 'panelbox detail', 'aria-live': 'polite' });
  const draw = () => {
    while (grid.firstChild) grid.removeChild(grid.firstChild); while (detail.firstChild) detail.removeChild(detail.firstChild);
    for (const b of BOTS) grid.appendChild(h('button', { class: 'botcard', 'aria-pressed': String(b.id === sel), on: { click: () => { sel = b.id; draw(); } } }, avatar(ctx, b, 64), h('strong', { text: b.name }), h('small', { text: b.elo + ' · ' + tierName(b.elo) }), h('small', { text: b.trait })));
    const b = botById(sel);
    detail.appendChild(h('div', { class: 'row', style: { 'align-items': 'center', gap: '12px' } }, avatar(ctx, b, 72), h('div', {}, h('h3', { text: b.name }), h('div', { class: 'muted', text: 'Rating ' + b.elo + ' · ' + tierName(b.elo) }))));
    detail.appendChild(h('p', { text: b.blurb })); detail.appendChild(h('div', { class: 'chipline' }, h('span', { class: 'chip', text: b.trait }), h('span', { class: 'chip', text: 'Thinks up to ' + (levelParams(b.elo).ms / 1000).toFixed(1) + 's' })));
    detail.appendChild(h('p', { class: 'bubble', text: b.hello }));
    detail.appendChild(h('div', { class: 'seg', role: 'group', 'aria-label': 'Your color' }, [['w', 'White'], ['b', 'Black'], ['random', 'Random']].map(([v, l]) => h('button', { 'aria-pressed': String(color === v), text: l, on: { click: () => { color = v; draw(); } } }))));
    detail.appendChild(h('button', { class: 'big', text: 'Play ' + b.name, on: { click: () => { store.set('cp.lastbot', sel); store.set('cp.lastcolor', color); api.playBot(sel, color === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : color); } } }));
    detail.appendChild(h('p', { class: 'muted', text: 'Want a custom level instead? Use the Elo slider in Play with a custom level.' }));
    detail.appendChild(h('button', { class: 'secondary', text: 'Play with a custom level', on: { click: () => api.go('aiSetup') } }));
  };
  draw();
  return { el: h('main', { class: 'page wide' }, h('div', {}, h('h1', { class: 'h-title', text: 'Play a bot' }), h('p', { class: 'h-sub', text: 'Each bot has its own style. Pick one and press Play.' })), h('div', { class: 'bots-layout' }, grid, detail)) };
}
function botGame(ctx, api, bot, side) {
  const { h } = ctx; api.newAI();
  const ctl = new GameController({ mode: 'ai', aiElo: bot.elo, aiStyle: bot.style || undefined, humanSides: [side] });
  const other = side === 'w' ? 'b' : 'w';
  const gv = gameView(ctx, { controller: ctl, mode: 'ai', aiElo: bot.elo, humanSides: [side], flipped: side === 'b', names: { [side]: 'You', [other]: bot.name + ' (' + bot.elo + ')' }, avatars: { [other]: () => avatar(ctx, bot, 28) }, onNew: () => api.playBot(bot.id, side), onExit: () => api.go('bots') });
  const say = h('p', { class: 'bubble', text: bot.hello, role: 'status' });
  const bar = h('div', { class: 'botbar' }, avatar(ctx, bot, 52), h('div', { class: 'botmeta' }, h('strong', { text: bot.name + ' (' + bot.elo + ')' }), say));
  let seen = 0, spoke = false;
  const pick = (arr) => arr[(seen + bot.elo) % arr.length];
  ctl.on((c) => {
    if (c.log.length === seen && !c.over) return; if (c.log.length < seen) { seen = c.log.length; return; }
    const changed = c.log.length !== seen; seen = c.log.length; const last = c.log[c.log.length - 1]; if (!last) return;
    let line = null;
    try {
      if (c.over) { const st = c.status(); const res = c.result || (st.kind === 'checkmate' ? { winner: st.winner } : {}); line = !res.winner ? pick(bot.draw) : res.winner === side ? pick(bot.lose) : pick(bot.win); }
      else if (changed) { const chk = c.status().kind === 'check'; const cap = /captur/i.test(last.desc || ''); if (last.fromAi && chk) line = pick(bot.check); else if (last.fromAi && cap) line = pick(bot.gloat); else if (!last.fromAi && cap) line = pick(bot.ouch); }
    } catch (e) { line = null; }
    if (line) { say.textContent = line; spoke = true; }
  });
  const wrap = h('div', {}, bar, gv.el);
  return { el: wrap, destroy: () => gv.destroy() };
}

/* ---------------- practice studio ---------------- */
function practiceView(ctx, api) {
  const { h, doc, store } = ctx;
  let map = new Map(), side = 'w', mode = store.get('cp.pr.mode', 'free'), tool = { type: 'erase' }, sel = null, st = null, last = null, flipped = false, msg = '', msgKind = '';
  let hist = [], redo = [], moveLog = []; let keepState = false, botBusy = false, destroyed = false;
  const startMap = () => { const s0 = E.newGame(); const m = new Map(); for (const p of s0.pieces) m.set(E.sqName(p.sq), p.side === 'w' ? p.type : p.type.toLowerCase()); return m; };
  const saved = store.get('cp.pr.pos', null);
  try { if (saved) { const s0 = E.deserialize(saved); map = parseRows(saved); side = s0.sideToMove; st = s0; keepState = true; } else map = startMap(); } catch (e) { map = startMap(); }
  const input = new MoveInput({ state: () => st, legal: () => E.legalMoves(st), side: () => st.sideToMove });
  const bv = new BoardView(doc, { onSquare: (sq) => click(sq), onDrop: (a, b) => drop(a, b) });
  const statusEl = h('p', { class: 'say', role: 'status' }), promptBar = h('div', { class: 'prompt', hidden: true }), modeBar = h('div', { class: 'seg', role: 'group', 'aria-label': 'Practice mode' });
  const palette = h('div', { class: 'palette big', role: 'toolbar', 'aria-label': 'Pieces to place' }), logEl = h('ol', { class: 'logbox', 'aria-label': 'Moves made' }), posBox = h('textarea', { class: 'big', 'aria-label': 'Position text', spellcheck: 'false' });
  const botSel = h('select', { 'aria-label': 'Bot to move for you' }, BOTS.map((b) => h('option', { value: b.id, text: b.name + ' (' + b.elo + ')' })));
  const ctlRow = h('div', { class: 'controls' }), mvRow = h('div', { class: 'controls' });

  const rebuild = () => { try { st = E.deserialize(rowsFromMap(map, side)); return true; } catch (e) { msg = 'That position could not be built: ' + e.message; msgKind = 'bad'; return false; } };
  const snapshot = () => { hist.push({ map: new Map(map), side, st, last, log: moveLog.slice() }); if (hist.length > 200) hist.shift(); redo = []; };
  const persist = () => { try { store.set('cp.pr.pos', E.serialize(st)); } catch (e) { /* ignore */ } };
  const setMsg = (m, k = '') => { msg = m; msgKind = k; };
  function syncFromState(s2) { st = s2; map = parseRows(E.serialize(s2)); side = s2.sideToMove; keepState = true; }
  function statusText() {
    if (!st) return '';
    let s = (side === 'w' ? 'White' : 'Black') + ' to move.';
    try { const k = E.getStatus(st).kind; if (k === 'check') s += ' Check.'; else if (k === 'checkmate') s = 'Checkmate. ' + (side === 'w' ? 'Black' : 'White') + ' wins.'; else if (k === 'stalemate') s = 'Stalemate. The game is drawn.'; else if (k === 'draw') s = 'Drawn position.'; } catch (e) { /* ignore */ }
    return s;
  }
  function marks() {
    const out = []; if (mode !== 'rules' || input.sel === null || !input.opts) return out; const o = input.opts;
    for (const sq of input.targets) { let type = 'move'; if (input.mode === 'swap') type = 'swap'; else if (input.mode === 'unload') type = 'unload'; else if (o.strikes.has(sq)) type = 'strike'; else if (o.loads.has(sq)) type = 'load'; else if (o.castles.has(sq)) type = 'castle'; else if (st.board[sq] >= 0) type = 'capture'; out.push({ sq, type }); }
    if (input.pending && input.pending.type === 'launch') out.push({ sq: input.pending.landing, type: 'launch' });
    return out;
  }
  function render() {
    if (destroyed) return;
    if (!keepState && !rebuild()) { /* keep old st */ }
    if (!st) st = E.newGame();
    bv.render({ state: st, flipped, coords: true, style: ctx.theme().highlightStyle, sel: mode === 'rules' ? input.sel : sel, marks: marks(), last, anim: ctx.settings.anim !== 'off' });
    statusEl.textContent = msg || (mode === 'free' ? 'Free move: click a piece, then click where it should go. Drag also works.' : mode === 'edit' ? 'Set up: pick a piece below, then click squares to place it.' : statusText());
    statusEl.className = 'say' + (msgKind ? ' ' + msgKind : '');
    // mode bar
    while (modeBar.firstChild) modeBar.removeChild(modeBar.firstChild);
    for (const [k, l, tip] of [['free', 'Free move', 'Move any piece anywhere'], ['rules', 'Real rules', 'Only legal Chess+ moves'], ['edit', 'Set up', 'Place or erase pieces']]) modeBar.appendChild(h('button', { 'aria-pressed': String(mode === k), title: tip, text: l, on: { click: () => setMode(k) } }));
    // palette
    while (palette.firstChild) palette.removeChild(palette.firstChild); palette.hidden = mode !== 'edit';
    if (mode === 'edit') {
      for (const s of ['w', 'b']) for (const ty of E.TYPE_ORDER) { const ch = s === 'w' ? ty : ty.toLowerCase(); palette.appendChild(h('button', { class: 'pal', 'aria-pressed': String(tool.type === 'put' && tool.ch === ch), title: (s === 'w' ? 'White ' : 'Black ') + NAMES[ty], on: { click: () => { tool = { type: 'put', ch }; render(); } } }, pieceIcon(doc, ty, s, 28))); }
      palette.appendChild(h('button', { 'aria-pressed': String(tool.type === 'erase'), text: 'Erase', on: { click: () => { tool = { type: 'erase' }; render(); } } }));
    }
    // prompts (rules mode)
    while (promptBar.firstChild) promptBar.removeChild(promptBar.firstChild); promptBar.hidden = true; const p = mode === 'rules' ? input.pending : null;
    if (p && p.type === 'launch') { promptBar.hidden = false; promptBar.appendChild(h('strong', { text: 'Launch the piece to ' + E.sqName(p.landing) + '?' })); promptBar.appendChild(h('button', { text: 'Launch', on: { click: () => answer(input.answerLaunch(true)) } })); promptBar.appendChild(h('button', { class: 'secondary', text: 'Do not launch', on: { click: () => answer(input.answerLaunch(false)) } })); }
    if (p && p.type === 'promo') { promptBar.hidden = false; promptBar.appendChild(h('strong', { text: t('game.promote') })); for (const m of p.moves) promptBar.appendChild(h('button', { class: 'promo', on: { click: () => answer(input.answerPromo(m.promo)) } }, pieceIcon(doc, m.promo, st.sideToMove, 30), h('span', { text: NAMES[m.promo] }))); }
    // controls
    while (ctlRow.firstChild) ctlRow.removeChild(ctlRow.firstChild);
    const b = (label, fn, dis = false, cls = 'secondary') => ctlRow.appendChild(h('button', { class: cls, text: label, disabled: dis, on: { click: fn } }));
    b('Undo', undo, !hist.length); b('Redo', doRedo, !redo.length); b('Flip board', () => { flipped = !flipped; render(); }); b(side === 'w' ? 'White to move' : 'Black to move', () => { snapshot(); side = side === 'w' ? 'b' : 'w'; keepState = false; input.clear(); sel = null; setMsg(''); update(); });
    while (mvRow.firstChild) mvRow.removeChild(mvRow.firstChild);
    const c = (label, fn, cls = 'secondary') => mvRow.appendChild(h('button', { class: cls, text: label, on: { click: fn } }));
    c('Start position', () => { snapshot(); syncFromState(E.newGame()); last = null; input.clear(); sel = null; setMsg(''); update(); }); c('Clear board', () => { snapshot(); map = new Map(); keepState = false; last = null; input.clear(); sel = null; setMsg('Board cleared. Use Set up to add pieces.'); update(); });
    c('Copy position', () => copyText(ctx, E.serialize(st), (ok) => { setMsg(ok ? 'Position copied.' : 'Copy did not work. Select the text below instead.', ok ? 'good' : 'bad'); render(); }));
    // position box + log
    if (doc.activeElement !== posBox) posBox.value = E.serialize(st);
    while (logEl.firstChild) logEl.removeChild(logEl.firstChild); for (const l of moveLog.slice(-40)) logEl.appendChild(h('li', { text: l }));
    logEl.scrollTop = logEl.scrollHeight;
  }
  const update = () => { if (!keepState) rebuild(); persist(); render(); };
  function setMode(k) { mode = k; store.set('cp.pr.mode', k); input.clear(); sel = null; setMsg(''); if (k === 'rules') { keepState = false; if (!rebuild()) return render(); keepState = true; } render(); }
  function answer(r) { if (r && r.type === 'move') applyRules(r.move); else render(); }
  function applyRules(move) {
    snapshot(); const before = st; const note = E.toNotation(before, move); const s2 = E.applyUnchecked(before, move);
    moveLog.push((before.sideToMove === 'w' ? 'W ' : 'B ') + note); last = { from: move.from, to: move.to, launch: move.launchTo }; try { last = hlAt({ log: [{ move }], states: [before] }, 1); } catch (e) { /* keep simple */ }
    syncFromState(s2); input.clear(); setMsg(''); persist(); ctx.sound.play(/\+|#/.test(note) ? 'check' : move.kind !== 'move' ? 'special' : 'move'); render();
  }
  function moveFreeNames(a, b) {
    const v = map.get(a); if (!v || a === b) return false; snapshot(); const cap = map.get(b);
    map.delete(a); map.set(b, v); keepState = false; side = tokSide(v) === 'w' ? 'b' : 'w';
    last = { from: E.sqFromName(a), to: E.sqFromName(b) }; moveLog.push(tokType(v) + a + (cap ? 'x' : '-') + b); sel = null; setMsg(''); ctx.sound.play(cap ? 'capture' : 'move'); update(); return true;
  }
  function click(sq) {
    const name = E.sqName(sq);
    if (mode === 'edit') { snapshot(); if (tool.type === 'erase') map.delete(name); else map.set(name, tool.ch); keepState = false; sel = null; setMsg(''); update(); return; }
    if (mode === 'free') {
      const v = map.get(name);
      if (sel === null) { if (v) { sel = sq; setMsg(''); } render(); return; }
      if (sel === sq) { sel = null; render(); return; }
      const sn = E.sqName(sel), sv = map.get(sn); if (!sv) { sel = v ? sq : null; render(); return; }
      if (v && tokSide(v) === tokSide(sv)) { sel = sq; render(); return; }
      moveFreeNames(sn, name); return;
    }
    // rules mode
    if (!st || keepState === false) { rebuild(); keepState = true; }
    const r = input.click(sq);
    if (r.type === 'move') return applyRules(r.move);
    if (r.type === 'illegal') { const why = r.reason; setMsg((t('reason.' + why.code) !== 'reason.' + why.code ? t('reason.' + why.code) : t('reason.ILLEGAL_MOVE')) + (why.rule ? ' (' + why.rule + ')' : ''), 'bad'); ctx.sound.play('error'); }
    else if (r.type === 'select') { setMsg(r.empty && r.reason ? (t('reason.' + r.reason.code) !== 'reason.' + r.reason.code ? t('reason.' + r.reason.code) : 'That piece has no legal moves.') : ''); }
    else setMsg('');
    render();
  }
  function drop(a, b) {
    const an = E.sqName(a), bn = E.sqName(b);
    if (mode === 'free') { moveFreeNames(an, bn); return; }
    if (mode === 'rules') { input.clear(); click(a); click(b); }
  }
  function undo() { const s = hist.pop(); if (!s) return; redo.push({ map: new Map(map), side, st, last, log: moveLog.slice() }); map = s.map; side = s.side; st = s.st; last = s.last; moveLog = s.log.slice(); keepState = !!st && mode === 'rules'; if (mode !== 'rules') keepState = false; input.clear(); sel = null; setMsg(''); update(); }
  function doRedo() { const s = redo.pop(); if (!s) return; hist.push({ map: new Map(map), side, st, last, log: moveLog.slice() }); map = s.map; side = s.side; st = s.st; last = s.last; moveLog = s.log.slice(); keepState = mode === 'rules'; input.clear(); sel = null; setMsg(''); update(); }
  async function botMove() {
    if (botBusy) return; if (!keepState || mode !== 'rules') { keepState = false; if (!rebuild()) return render(); }
    const legal = E.legalMoves(st); if (!legal.length) { setMsg('There are no legal moves for ' + (side === 'w' ? 'White' : 'Black') + '.', 'bad'); return render(); }
    botBusy = true; const bot = botById(botSel.value); setMsg(bot.name + ' is thinking...'); render();
    try { const ai = api.ai(); const r = await ai.search(st, { elo: bot.elo, seed: (Date.now() >>> 0), style: bot.style || undefined, timeMs: 900 }); if (destroyed) return; botBusy = false; snapshot(); const before = st; const note = E.toNotation(before, r.move); moveLog.push(bot.name + ': ' + note); const s2 = E.applyUnchecked(before, r.move); try { last = hlAt({ log: [{ move: r.move }], states: [before] }, 1); } catch (e) { last = null; } syncFromState(s2); setMsg(bot.name + ' played ' + note + '.', 'good'); persist(); render(); }
    catch (e) { botBusy = false; setMsg('The bot could not move: ' + e.message, 'bad'); render(); }
  }
  function loadPosition() {
    let text = posBox.value.trim(); if (!text) return; if (!/\s/.test(text)) text += ' w - - 0 1 -';
    try { const s2 = E.deserialize(text); snapshot(); syncFromState(s2); last = null; input.clear(); sel = null; setMsg('Position loaded.', 'good'); persist(); render(); } catch (e) { setMsg('Could not read that position: ' + e.message, 'bad'); render(); }
  }
  const side1 = h('div', { class: 'panelbox' },
    h('h3', { text: 'Mode' }), modeBar,
    h('p', { class: 'muted', text: 'Free move lets you move anything anywhere, like a physical board. Real rules checks every move with the Chess+ engine.' }),
    palette, ctlRow, mvRow,
    h('div', { class: 'row wrap' }, h('label', { class: 'field inline' }, h('span', { text: 'Bot:' }), botSel), h('button', { text: 'Let the bot move', on: { click: botMove } })),
    h('h4', { text: 'Moves' }), logEl,
    h('h4', { text: 'Position text' }), posBox, h('div', { class: 'row' }, h('button', { class: 'secondary', text: 'Load this position', on: { click: loadPosition } }), h('button', { class: 'secondary', text: 'Copy moves', on: { click: () => copyText(ctx, moveLog.join('\n'), (ok) => { setMsg(ok ? 'Moves copied.' : 'Copy did not work.', ok ? 'good' : 'bad'); render(); }) } })));
  const el = h('main', { class: 'page wide' }, h('div', {}, h('h1', { class: 'h-title', text: 'Practice board' }), h('p', { class: 'h-sub', text: 'A sandbox. Try ideas, set up positions, and run your own simulations.' })), statusEl,
    h('div', { class: 'pr-layout' }, h('div', { class: 'pr-board' }, h('div', { class: 'board-wrap' }, bv.svg)), side1), promptBar);
  if (!st) rebuild(); render();
  return { el, destroy() { destroyed = true; } };
}

/* ---------------- AI Arena ---------------- */
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
const SIDE_TAG = { w: 'White', b: 'Black' };
function resultText(ctl, names) {
  let st; try { st = ctl.status(); } catch (e) { return ''; }
  const res = ctl.result || (st.kind === 'checkmate' ? { winner: st.winner, kind: 'checkmate' } : st.kind === 'stalemate' ? { reason: 'stalemate' } : st.kind === 'draw' ? { reason: st.reason } : null);
  if (!res) return '';
  if (res.winner) return names[res.winner] + ' wins' + (res.kind === 'checkmate' ? ' by checkmate.' : res.kind === 'timeout' ? ' on time.' : '.');
  return 'Draw' + (res.reason ? ' (' + String(res.reason).replace(/-/g, ' ') + ').' : '.');
}
function makeViewer(ctx, getCtl, getNames, { onNav } = {}) {
  const { h, doc } = ctx; let flipped = false;
  const bv = new BoardView(doc, { onSquare: () => {} });
  const topTag = h('div', { class: 'side-tag' }), botTag = h('div', { class: 'side-tag' }), nav = h('div', { class: 'controls' }), moves = h('ol', { class: 'moves', 'aria-label': 'Moves' });
  const wrap = h('div', { class: 'board-wrap' }, bv.svg);
  const el = h('div', { class: 'ar-board' }, h('div', { class: 'vsbar' }, topTag), wrap, h('div', { class: 'vsbar' }, botTag), nav);
  const cur = () => { const c = getCtl(); return c.view === null ? c.states.length - 1 : c.view; };
  const jump = (i) => { const c = getCtl(); if (onNav) onNav(); c.setView(Math.max(0, Math.min(i, c.states.length - 1))); draw(); };
  function draw() {
    const ctl = getCtl(), vs = ctl.viewState, i = cur(); let chk = null;
    try { if (E.inCheck(vs)) chk = { king: E.kingSq(vs, vs.sideToMove) }; } catch (e) { chk = null; }
    bv.render({ state: vs, flipped, coords: true, style: ctx.theme().highlightStyle, sel: null, marks: [], last: i > 0 ? hlAt(ctl, i) : null, check: chk, anim: ctx.settings.anim !== 'off' });
    const names = getNames(); const top = flipped ? 'w' : 'b', bot = flipped ? 'b' : 'w'; let over = false; try { over = ctl.over; } catch (e) { over = false; }
    const turn = over ? null : ctl.state.sideToMove;
    for (const [tag, s] of [[topTag, top], [botTag, bot]]) { tag.className = 'side-tag' + (turn === s ? ' turn' : ''); while (tag.firstChild) tag.removeChild(tag.firstChild); tag.appendChild(pieceIcon(doc, 'K', s, 22)); tag.appendChild(doc.createTextNode(' ' + names[s] + ' (' + SIDE_TAG[s] + ')')); }
    while (nav.firstChild) nav.removeChild(nav.firstChild);
    const n = ctl.states.length - 1; const b = (label, fn, dis) => nav.appendChild(h('button', { class: 'secondary', text: label, disabled: dis, on: { click: fn } }));
    b('Start', () => jump(0), i === 0); b('Back', () => jump(i - 1), i === 0); b('Forward', () => jump(i + 1), i >= n); b('Latest', () => jump(n), i >= n); b('Flip', () => { flipped = !flipped; draw(); }, false);
    while (moves.firstChild) moves.removeChild(moves.firstChild);
    for (let k = 0; k < ctl.log.length; k += 2) { const a = ctl.log[k], c = ctl.log[k + 1]; moves.appendChild(h('li', { value: Math.floor(a.ply / 2) + 1 }, h('button', { class: 'mv' + (i === k + 1 ? ' cur' : ''), text: a.notation, on: { click: () => jump(k + 1) } }), c ? h('button', { class: 'mv' + (i === k + 2 ? ' cur' : ''), text: c.notation, on: { click: () => jump(k + 2) } }) : null)); }
  }
  return { el, moves, draw, jump, cur };
}
const gameText = (ctl) => 'Start: ' + E.serialize(ctl.states[0]) + '\n\n' + ctl.movesText() + '\n';
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Find the legal move whose notation appears in the reply text. */
function matchReply(st, legal, reply) {
  const text = String(reply).replace(/[`"]/g, ' '); let best = null, bestPos = Infinity, bestLen = 0;
  for (const m of legal) {
    const n = stripMark(E.toNotation(st, m)); const re = new RegExp('(^|[^A-Za-z0-9])' + escRe(n) + '(?![A-Za-z0-9=~\\-])'); const x = re.exec(text);
    if (!x) continue; const pos = x.index + x[1].length;
    if (pos < bestPos || (pos === bestPos && n.length > bestLen)) { best = m; bestPos = pos; bestLen = n.length; }
  }
  return best;
}

/** Cheap pre-filter so replaying a long game does not build the notation of every legal move at every ply. */
function cheapMatch(st, m, tok) {
  const lc = tok.toLowerCase(), has = (sq) => sq !== null && sq !== undefined && lc.includes(E.sqName(sq)); const P = st.pieces;
  switch (m.kind) {
    case 'castle': return lc.startsWith('o');
    case 'move': return has(m.from) && has(m.to);
    case 'strike': return has(m.from) && has(m.target);
    case 'swap': return has(P[m.pope].sq) && has(P[m.target].sq);
    case 'load': return has(P[m.jug].sq) && has(P[m.passenger].sq);
    case 'unload': return has(P[m.jug].sq) && has(m.to);
  }
  return true;
}
function explainReply(st, reply) {
  const mm = String(reply).match(/([A-Z]?)([a-l](?:1[0-4]|[1-9]))\s*(?:-|x|<>|\^|\*|v|~)\s*([A-Z]?)([a-l](?:1[0-4]|[1-9]))/);
  if (!mm) return { claimed: String(reply).trim().slice(0, 60) || '(empty reply)', why: 'No move in the Chess+ notation was found in that reply.' };
  const from = E.sqFromName(mm[2]), to = E.sqFromName(mm[4]); let why = '';
  try { const r = E.explainIllegal(st, { from, to }); why = r.code === 'LEGAL' ? 'The squares make a legal move, but the notation did not match exactly.' : (t('reason.' + r.code) !== 'reason.' + r.code ? t('reason.' + r.code) : 'That move is not legal here.') + (r.rule ? ' (' + r.rule + ')' : ''); } catch (e) { why = 'That move is not legal here.'; }
  return { claimed: mm[0], why };
}
function asciiBoard(st) {
  const files = '    a b c d e f g h i j k l'; const out = [files];
  for (let r = 13; r >= 0; r--) { let row = String(r + 1).padStart(2, ' ') + '  '; for (let f = 0; f < 12; f++) { const id = st.board[E.sqOf(f, r)]; if (id < 0) row += '. '; else { const p = st.pieces[id]; row += (p.side === 'w' ? p.type : p.type.toLowerCase()) + ' '; } } out.push(row + ' ' + (r + 1)); }
  out.push(files); return out.join('\n');
}
function cargoNotes(st) {
  const out = []; for (const p of st.pieces) if (!p.dead && p.sq !== null && p.type === 'J' && p.cargo !== null) { const c = st.pieces[p.cargo]; out.push('The ' + SIDE_TAG[p.side] + ' Juggernaut on ' + E.sqName(p.sq) + ' is carrying a ' + SIDE_TAG[c.side] + ' ' + NAMES[c.type] + '.'); }
  return out;
}
function rulesText() {
  const pieces = E.TYPE_ORDER.map((k) => '- ' + k + ' = ' + NAMES[k] + ': ' + PIECE_TEXT[k].blurb + ' ' + PIECE_TEXT[k].watch).join('\n');
  const rules = Object.entries(RULES).map(([id, r]) => id + ' ' + r.title + ': ' + r.text.join(' ')).join('\n');
  return 'THE BOARD AND PIECES\nThe board is 12 files (a to l) by 14 ranks (1 to 14). White starts on ranks 1 to 3 and moves up. Black starts on ranks 12 to 14 and moves down. Uppercase letters are White pieces, lowercase are Black.\n' + pieces + '\n\nFULL RULES\n' + rules + '\n';
}
const NOTATION_HELP = 'MOVE NOTATION (reply with exactly one move, written exactly like this, with no + or # at the end):\n- Normal move: Qf1-f4 (piece letter, from square, dash, to square). Pawns have no letter: f3-f4. Captures use x: Qf1xf4.\n- Ballista launch: add ~ and the landing square: Qf1-f2~f4\n- Ballista strike: Lf1*f4\n- Pope swap: Hd1<>Ae2\n- Load a Juggernaut: Je2^Rf2 (Juggernaut takes the piece) or Rf2^Je2 (the piece enters the Juggernaut)\n- Unload: Jf1vf2\n- Castling: O-O (toward the l-file Rook) or O-O-O (toward the a-file Rook)\n- Promotion: add =Q (or the piece letter) at the end.\n';
function buildPrompt(ctl, name, withRules, withList, warn) {
  const st = ctl.state, side = st.sideToMove; const lines = [];
  lines.push('You are playing Chess+, a chess variant, as ' + SIDE_TAG[side] + '. In this game you are called ' + name + '.');
  if (warn) lines.push('\nYour previous reply was not a legal move. Please read the position again and choose a legal move.');
  if (withRules) { lines.push(''); lines.push(rulesText()); }
  lines.push(NOTATION_HELP);
  lines.push('CURRENT POSITION (uppercase = White, lowercase = Black, dot = empty square):'); lines.push(asciiBoard(st));
  const cn = cargoNotes(st); if (cn.length) lines.push(cn.join('\n'));
  lines.push('\nPosition code: ' + E.serialize(st));
  lines.push('Moves so far: ' + (ctl.log.length ? ctl.movesText() : '(none yet)'));
  const status = ctl.status(); lines.push('It is ' + SIDE_TAG[side] + ' to move' + (status.kind === 'check' ? ' and the King is in check.' : '.'));
  if (withList) { const legal = ctl.legal(); lines.push('\nLEGAL MOVES (' + legal.length + '): ' + legal.map((m) => stripMark(E.toNotation(st, m))).join(' ')); lines.push('Choose one move from that list.'); }
  else lines.push('\nCheck that your move is legal before you answer.');
  lines.push('Reply with only your move, nothing else.');
  return lines.join('\n');
}

function bvbPane(ctx, api) {
  const { h, store } = ctx; let wb = botById(store.get('cp.bvb.w', 'gus')), bb = botById(store.get('cp.bvb.b', 'jax')); let speed = store.get('cp.bvb.speed', 'normal');
  const SPEEDS = { slow: { delay: 1400, cap: 2500, l: 'Slow' }, normal: { delay: 600, cap: 900, l: 'Normal' }, fast: { delay: 120, cap: 250, l: 'Fast' }, turbo: { delay: 0, cap: 120, l: 'Turbo' } };
  let ctl = new GameController({ mode: 'pass' }), running = false, token = 0, msg = 'Pick two bots and press Start.', ai = null, destroyed = false;
  const names = () => ({ w: wb.name + ' ' + wb.elo, b: bb.name + ' ' + bb.elo });
  const viewer = makeViewer(ctx, () => ctl, names, { onNav: () => { if (running) pause(); } });
  const panel = h('div', { class: 'panelbox' });
  const botSelect = (cur, set) => h('select', { 'aria-label': 'Choose a bot', on: { change: (e) => { set(botById(e.target.value)); draw(); } } }, BOTS.map((b) => h('option', { value: b.id, selected: b.id === cur.id, text: b.name + ' (' + b.elo + ')' })));
  function draw() {
    viewer.draw(); while (panel.firstChild) panel.removeChild(panel.firstChild); let res = ''; try { res = resultText(ctl, names()); } catch (e) { res = ''; }
    panel.appendChild(h('h3', { text: 'Bot vs bot' }));
    panel.appendChild(h('label', { class: 'field' }, h('span', { text: 'White' }), botSelect(wb, (b) => { wb = b; store.set('cp.bvb.w', b.id); })));
    panel.appendChild(h('label', { class: 'field' }, h('span', { text: 'Black' }), botSelect(bb, (b) => { bb = b; store.set('cp.bvb.b', b.id); })));
    panel.appendChild(h('div', { class: 'seg', role: 'group', 'aria-label': 'Speed' }, Object.entries(SPEEDS).map(([k, v]) => h('button', { 'aria-pressed': String(speed === k), text: v.l, on: { click: () => { speed = k; store.set('cp.bvb.speed', k); draw(); } } }))));
    panel.appendChild(h('div', { class: 'row wrap' }, h('button', { text: ctl.log.length ? 'Start a new game' : 'Start', on: { click: start } }), running ? h('button', { class: 'secondary', text: 'Pause', on: { click: pause } }) : (!res && ctl.log.length ? h('button', { text: 'Resume', on: { click: resume } }) : null), h('button', { class: 'secondary', text: 'Review game', disabled: ctl.log.length < 2, on: { click: () => api.review({ ctl, names: names() }) } }), h('button', { class: 'secondary', text: 'Copy game text', disabled: !ctl.log.length, on: { click: () => copyText(ctx, gameText(ctl), (ok) => { msg = ok ? 'Game copied.' : 'Copy did not work.'; draw(); }) } })));
    panel.appendChild(h('p', { class: 'say' + (res ? ' good' : ''), role: 'status', text: res || msg })); panel.appendChild(h('p', { class: 'muted', text: ctl.log.length + ' moves played.' }));
    panel.appendChild(h('h4', { text: 'Moves' })); panel.appendChild(viewer.moves);
  }
  function start() { token++; running = false; if (ai) ai.abort(); ai = api.newAI(); ctl = new GameController({ mode: 'pass' }); msg = wb.name + ' vs ' + bb.name; running = true; draw(); loop(token); }
  function pause() { running = false; token++; if (ai) ai.abort(); msg = 'Paused.'; draw(); }
  function resume() { if (!ai) ai = api.newAI(); if (ctl.view !== null) ctl.setView(null); running = true; msg = ''; token++; draw(); loop(token); }
  async function loop(tk) {
    while (running && tk === token && !destroyed) {
      let over = false; try { over = ctl.over; } catch (e) { over = true; }
      if (over) break; if (ctl.log.length >= 400) { ctl.result = { kind: 'draw', reason: 'move limit' }; break; }
      const s = ctl.state, bot = s.sideToMove === 'w' ? wb : bb, sp = SPEEDS[speed]; let r;
      try { r = await ai.search(s, { elo: bot.elo, style: bot.style || undefined, seed: (Date.now() + ctl.log.length * 7919) >>> 0, timeMs: Math.min(levelParams(bot.elo).ms, sp.cap) }); }
      catch (e) { if (tk !== token || destroyed) return; msg = 'A bot could not move: ' + e.message; running = false; draw(); return; }
      if (tk !== token || !running || destroyed) return;
      if (ctl.view !== null) ctl.setView(null);
      try { ctl.play(r.move, { fromAi: true }); } catch (e) { msg = 'Stopped: ' + e.message; running = false; draw(); return; }
      ctx.sound.play('move'); draw(); if (sp.delay) await sleep(sp.delay);
    }
    if (tk === token && !destroyed) { running = false; draw(); }
  }
  draw();
  return { el: h('div', { class: 'ar-layout' }, viewer.el, panel), destroy() { destroyed = true; token++; running = false; if (ai) ai.terminate(); } };
}

function refPane(ctx, api) {
  const { h, store } = ctx; let ctl = new GameController({ mode: 'pass' }), msg = 'Copy the prompt, paste it into the AI, then paste its answer back here.', msgKind = '', warn = false;
  const nm = { w: store.get('cp.ref.w', 'ChatGPT'), b: store.get('cp.ref.b', 'Gemini') }; const stat = { w: { ok: 0, bad: 0 }, b: { ok: 0, bad: 0 } }; const sent = { w: false, b: false };
  let rulesMode = store.get('cp.ref.rules', 'first'), withList = store.get('cp.ref.list', true);
  const names = () => ({ w: nm.w, b: nm.b });
  const viewer = makeViewer(ctx, () => ctl, names, {});
  const promptBox = h('textarea', { class: 'bigger', readonly: true, 'aria-label': 'Prompt to paste into the AI', spellcheck: 'false' }), replyBox = h('textarea', { class: 'big', 'aria-label': 'Paste the AI reply here', placeholder: 'Paste the AI reply here', spellcheck: 'false' });
  const panel = h('div', { class: 'panelbox' }), scoreEl = h('div', { class: 'scoreline' }), statusEl = h('p', { class: 'say', role: 'status' });
  const needRules = (side) => rulesMode === 'always' || (rulesMode === 'first' && !sent[side]);
  const curSide = () => ctl.state.sideToMove;
  function refreshPrompt() { let over = false; try { over = ctl.over; } catch (e) { over = true; } promptBox.value = over ? '' : buildPrompt(ctl, nm[curSide()], needRules(curSide()), withList, warn); }
  function draw() {
    viewer.draw(); let res = ''; try { res = resultText(ctl, names()); } catch (e) { res = ''; } const over = !!res;
    refreshPrompt(); statusEl.textContent = res || msg; statusEl.className = 'say ' + (res ? 'good' : msgKind);
    while (scoreEl.firstChild) scoreEl.removeChild(scoreEl.firstChild);
    for (const s of ['w', 'b']) { scoreEl.appendChild(h('span', { class: 'chip' }, nm[s] + ': ' + stat[s].ok + ' legal')); scoreEl.appendChild(h('span', { class: 'chip' + (stat[s].bad ? ' bad' : '') }, nm[s] + ': ' + stat[s].bad + ' illegal')); }
    while (panel.firstChild) panel.removeChild(panel.firstChild); const side = curSide();
    panel.appendChild(h('h3', { text: 'ChatGPT / Gemini referee' }));
    panel.appendChild(h('p', { class: 'muted', text: 'You are the referee. Chess+ checks every move, so an AI that makes up an illegal move gets caught. Works with any AI chat.' }));
    panel.appendChild(h('div', { class: 'row wrap' },
      h('label', { class: 'field' }, h('span', { text: 'White player' }), h('input', { type: 'text', maxlength: 24, value: nm.w, on: { change: (e) => { nm.w = e.target.value.trim() || 'White'; store.set('cp.ref.w', nm.w); draw(); } } })),
      h('label', { class: 'field' }, h('span', { text: 'Black player' }), h('input', { type: 'text', maxlength: 24, value: nm.b, on: { change: (e) => { nm.b = e.target.value.trim() || 'Black'; store.set('cp.ref.b', nm.b); draw(); } } }))));
    panel.appendChild(h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: withList, on: { change: (e) => { withList = e.target.checked; store.set('cp.ref.list', withList); draw(); } } }), h('span', { text: 'Include the list of legal moves (turn off for chaos mode)' })));
    panel.appendChild(h('label', { class: 'field inline' }, h('span', { text: 'Send the rules:' }), h('select', { 'aria-label': 'When to include the rules', on: { change: (e) => { rulesMode = e.target.value; store.set('cp.ref.rules', rulesMode); draw(); } } }, [['first', 'First prompt only'], ['always', 'Every prompt'], ['never', 'Never']].map(([v, l]) => h('option', { value: v, selected: v === rulesMode, text: l })))));
    panel.appendChild(scoreEl);
    if (!over) {
      panel.appendChild(h('h4', { text: 'Step 1: copy the prompt for ' + nm[side] + ' (' + SIDE_TAG[side] + ')' })); panel.appendChild(promptBox);
      panel.appendChild(h('button', { text: 'Copy prompt', on: { click: () => copyText(ctx, promptBox.value, (ok) => { if (ok) sent[side] = true; msg = ok ? 'Prompt copied. Paste it into ' + nm[side] + '.' : 'Copy did not work. Select the text and copy it yourself.'; msgKind = ok ? 'good' : 'bad'; sent[side] = sent[side] || ok; draw(); }) } }));
      panel.appendChild(h('h4', { text: 'Step 2: paste ' + nm[side] + "'s reply" })); panel.appendChild(replyBox);
      panel.appendChild(h('div', { class: 'row wrap' }, h('button', { text: 'Play this move', on: { click: play } }), h('button', { class: 'secondary', text: 'Random legal move instead', on: { click: randomMove } })));
    }
    panel.appendChild(statusEl);
    panel.appendChild(h('div', { class: 'row wrap' }, h('button', { class: 'secondary', text: 'Undo last move', disabled: !ctl.log.length, on: { click: () => { ctl.undo(1); warn = false; msg = 'Last move undone.'; msgKind = ''; draw(); } } }), h('button', { class: 'secondary', text: 'New game', on: { click: newGame } }), h('button', { class: 'secondary', text: 'Review game', disabled: ctl.log.length < 2, on: { click: () => api.review({ ctl, names: names() }) } }), h('button', { class: 'secondary', text: 'Copy game text', disabled: !ctl.log.length, on: { click: () => copyText(ctx, gameText(ctl), (ok) => { msg = ok ? 'Game copied. You can paste it into Replay a game.' : 'Copy did not work.'; msgKind = ok ? 'good' : 'bad'; draw(); }) } })));
    panel.appendChild(h('h4', { text: 'Moves' })); panel.appendChild(viewer.moves);
  }
  function play() {
    if (ctl.view !== null) ctl.setView(null); const s = ctl.state, side = s.sideToMove, legal = ctl.legal(); const reply = replyBox.value;
    if (!reply.trim()) { msg = 'Paste the reply first.'; msgKind = 'bad'; return draw(); }
    const m = matchReply(s, legal, reply);
    if (m) { const note = E.toNotation(s, m); ctl.play(m); stat[side].ok++; warn = false; replyBox.value = ''; msg = nm[side] + ' played ' + note + '.'; msgKind = 'good'; ctx.sound.play('move'); }
    else { const ex = explainReply(s, reply); stat[side].bad++; warn = true; msg = 'Illegal from ' + nm[side] + ': "' + ex.claimed + '". ' + ex.why + ' Ask it to try again (the prompt now says so).'; msgKind = 'bad'; ctx.sound.play('error'); }
    draw();
  }
  function randomMove() { if (ctl.view !== null) ctl.setView(null); const legal = ctl.legal(); if (!legal.length) return; const s = ctl.state, side = s.sideToMove, m = legal[Math.floor(Math.random() * legal.length)]; const note = E.toNotation(s, m); ctl.play(m); warn = false; replyBox.value = ''; msg = 'Random move for ' + nm[side] + ': ' + note + '.'; msgKind = ''; draw(); }
  function newGame() { ctl = new GameController({ mode: 'pass' }); stat.w = { ok: 0, bad: 0 }; stat.b = { ok: 0, bad: 0 }; sent.w = false; sent.b = false; warn = false; replyBox.value = ''; msg = 'New game. Copy the prompt for White.'; msgKind = ''; draw(); }
  draw();
  return { el: h('div', { class: 'ar-layout' }, viewer.el, panel), destroy() {} };
}

function replayPane(ctx, api) {
  const { h, store } = ctx; let ctl = new GameController({ mode: 'pass' }), msg = 'Paste a move list and press Load.', msgKind = '', playing = false, token = 0, destroyed = false;
  const names = () => ({ w: 'White', b: 'Black' });
  const viewer = makeViewer(ctx, () => ctl, names, { onNav: () => { playing = false; token++; } });
  const box = h('textarea', { class: 'bigger', 'aria-label': 'Move list', spellcheck: 'false', placeholder: '1. Qf1-f2 f12-f10 2. ...' }); box.value = store.get('cp.replay.text', '');
  const panel = h('div', { class: 'panelbox' }), statusEl = h('p', { class: 'say', role: 'status' });
  function parse(text) {
    const lines = String(text).split(/\r?\n/); let start = null; const body = [];
    for (const ln of lines) { const m = ln.match(/^\s*Start:\s*(.+)$/i); if (m) { start = m[1].trim(); continue; } body.push(ln); }
    const tokens = body.join(' ').replace(/[`]/g, ' ').split(/\s+/).map((x) => x.replace(/^\d+\.+/, '').replace(/[,;]+$/, '').replace(/\.+$/, (d) => (/e\.p\.$/.test(x) ? d : ''))).filter((x) => x && !/^\d+\.*$/.test(x) && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
    return { start, tokens };
  }
  function load() {
    store.set('cp.replay.text', box.value); playing = false; token++;
    const { start, tokens } = parse(box.value); const g = new GameController({ mode: 'pass' });
    if (start) { try { g.states = [E.deserialize(start)]; } catch (e) { msg = 'The Start line could not be read: ' + e.message; msgKind = 'bad'; ctl = g; return draw(); } }
    let bad = null;
    for (let i = 0; i < tokens.length; i++) {
      const tok = stripMark(tokens[i]); const s = g.state; const legal = g.legal().filter((m) => cheapMatch(s, m, tok)); let found = null;
      for (const m of legal) { if (stripMark(E.toNotation(s, m)) === tok) { found = m; break; } }
      if (!found) for (const m of legal) { if (stripMark(E.toNotation(s, m)).toLowerCase() === tok.toLowerCase()) { found = m; break; } }
      if (!found) { bad = { i, tok, side: s.sideToMove, s }; break; }
      g.play(found);
    }
    ctl = g; const n = ctl.log.length;
    if (bad) { const ex = explainReply(bad.s, bad.tok); msg = 'Move ' + (Math.floor(bad.s.ply / 2) + 1) + ' by ' + SIDE_TAG[bad.side] + ' is illegal: "' + bad.tok + '". ' + ex.why + ' The replay stops here, after ' + n + ' good moves.'; msgKind = 'bad'; }
    else if (!n) { msg = 'No moves were found in that text.'; msgKind = 'bad'; }
    else { msg = 'Loaded ' + n + ' legal moves.'; msgKind = 'good'; }
    ctl.setView(0); draw();
  }
  async function play() {
    if (playing) { playing = false; token++; return draw(); } playing = true; const tk = ++token; draw();
    while (playing && tk === token && !destroyed) { const c = ctl, i = viewer.cur(); if (i >= c.states.length - 1) break; c.setView(i + 1); viewer.draw(); await sleep(800); }
    if (tk === token) { playing = false; draw(); }
  }
  function draw() {
    viewer.draw(); statusEl.textContent = msg + (resultText(ctl, names()) ? ' ' + resultText(ctl, names()) : ''); statusEl.className = 'say ' + msgKind;
    while (panel.firstChild) panel.removeChild(panel.firstChild);
    panel.appendChild(h('h3', { text: 'Replay a game' }));
    panel.appendChild(h('p', { class: 'muted', text: 'Paste a whole game, such as one an AI wrote or one from Copy game text. The replay stops at the first illegal move and tells you why.' }));
    panel.appendChild(box);
    panel.appendChild(h('div', { class: 'row wrap' }, h('button', { text: 'Load game', on: { click: load } }), h('button', { class: 'secondary', text: 'Review game', disabled: ctl.log.length < 2, on: { click: () => api.review({ ctl, names: names() }) } }),  h('button', { class: 'secondary', text: playing ? 'Pause' : 'Auto-play', disabled: ctl.states.length < 2, on: { click: play } })));
    panel.appendChild(statusEl); panel.appendChild(h('h4', { text: 'Moves' })); panel.appendChild(viewer.moves);
  }
  draw();
  return { el: h('div', { class: 'ar-layout' }, viewer.el, panel), destroy() { destroyed = true; playing = false; token++; } };
}

function arenaView(ctx, api) {
  const { h, store } = ctx; let pane = null, tab = store.get('cp.arena.tab', 'bvb');
  const body = h('div', {}), seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Arena mode' });
  const TABS = [['bvb', 'Bot vs bot'], ['ref', 'ChatGPT / Gemini referee'], ['replay', 'Replay a game']];
  function show(k) {
    if (pane && pane.destroy) pane.destroy(); tab = k; store.set('cp.arena.tab', k);
    pane = k === 'bvb' ? bvbPane(ctx, api) : k === 'ref' ? refPane(ctx, api) : replayPane(ctx, api);
    while (body.firstChild) body.removeChild(body.firstChild); body.appendChild(pane.el);
    while (seg.firstChild) seg.removeChild(seg.firstChild); for (const [kk, l] of TABS) seg.appendChild(h('button', { 'aria-pressed': String(kk === tab), text: l, on: { click: () => show(kk) } }));
  }
  show(tab);
  return { el: h('main', { class: 'page wide' }, h('div', {}, h('h1', { class: 'h-title', text: 'AI Arena' }), h('p', { class: 'h-sub', text: 'Watch bots fight, or referee a game between two AIs like ChatGPT and Gemini.' })), seg, body), destroy() { if (pane && pane.destroy) pane.destroy(); if (ctx.ai) ctx.ai.terminate(); } };
}

const PHRASE = { brilliant: 'brilliant', great: 'a great move', best: 'the best move', excellent: 'excellent', good: 'good', book: 'a book move', inaccuracy: 'an inaccuracy', mistake: 'a mistake', miss: 'a miss', blunder: 'a blunder', forced: 'forced', unknown: 'not analyzed' };
/* ---------------- Stockfish review hub ---------------- */
const KIT = __r("apps/web/src/gamekit.js");
function currentCoach() { return KIT.coachById('stockfish'); }
function stockfishView(ctx, api) {
  const { h, doc, store } = ctx, coach = KIT.coachById('stockfish');
  const mode = (title, description, key, piece, onClick) => h('button', { class: 'tile stockfish-mode', on: { click: () => { api.selectReviewer(); (onClick || (() => api.go(key)))(); } } }, h('div', { class: 'ti' }, pieceIcon(doc, piece, 'w', 30), h('strong', { text: title })), h('span', { class: 'sub', text: description }));
  const reviewLast = () => {
    const saved = store.get('cp.last.game', null);
    if (saved) { const r = gameFromText(saved); if (!r.error && r.ctl.log.length) return api.review({ ctl: r.ctl, names: { w: 'White', b: 'Black' } }); }
    store.set('cp.arena.tab', 'replay'); api.go('arena');
  };
  return { el: h('main', { class: 'page wide stockfish-page' },
    h('div', { class: 'stockfish-hero' }, KIT.coachAvatar(doc, coach, 104), h('div', {}, h('h1', { class: 'h-title', text: 'Stockfish review' }), h('p', { class: 'h-sub', text: 'One reviewer follows your Chess+ games with live move feedback, analysis, and post-game practice.' }), h('p', { class: 'muted', text: 'This is Chess+’s original analysis engine, not the official Stockfish engine or its source code. Analysis and ratings are estimates for this variant.' }))),
    h('div', { class: 'stockfish-options' }, h('strong', { text: 'Engine analysis, move ratings, and explanations are enabled when you start a game here.' }), h('span', { text: 'After a game, practice the engine’s strongest move from your biggest missed opportunity.' })),
    h('h2', { class: 'sec-title', text: 'Choose a mode' }),
    h('div', { class: 'stockfish-modes' },
      mode('Play a bot', 'Pick a character and let the reviewer explain your moves.', 'bots', 'A'),
      mode('Custom-strength game', 'Set a difficulty and play with feedback enabled.', 'aiSetup', 'Q'),
      mode('Pass and play', 'Two players, one device; get feedback after each move.', 'pass', 'P'),
      mode('Co-op vs computer', 'Team up and learn while the engine plays the other side.', 'coop', 'J'),
      mode('Play online', 'Local analysis on your moves; no rating is sent to a server.', 'online', 'Q'),
      mode('Practice board', 'Set up positions, explore moves and use the built-in bot.', 'practice', 'N'),
      mode('AI Arena', 'Watch Chess+ bots play and inspect their games.', 'arena', 'L'),
      mode('Custom-piece tutorial', 'Try each custom piece in a short interactive lesson.', 'tour', 'W'),
      mode('Review a game', 'Analyze your last game, or load a game to review.', 'review', 'K', reviewLast))) };
}
function profileView(ctx) {
  const { h, store } = ctx, profile = KIT.getLocalProfile(store);
  const name = h('input', { class: 'big', type: 'text', maxlength: 24, value: profile.name, 'aria-label': 'Display name' });
  const status = h('p', { class: 'say', role: 'status' });
  const history = profile.history.length ? h('ol', { class: 'profile-history' }, profile.history.slice(0, 12).map((g) => h('li', {}, h('strong', { text: g.outcome }), h('span', { text: ' vs ' + g.opponent + ' (' + g.opponentElo + ')' }), h('span', { class: 'profile-delta ' + (g.delta >= 0 ? 'up' : 'down'), text: (g.delta >= 0 ? '+' : '') + g.delta })))) : h('p', { class: 'muted', text: 'No bot games recorded yet. Finish a game against a bot to start your practice rating.' });
  return { el: h('main', { class: 'page wide profile-page' }, h('div', {}, h('h1', { class: 'h-title', text: 'Local profile' }), h('p', { class: 'h-sub', text: 'A guest account stored only in this browser. No password, email, cloud sync or global ranking.' })),
    h('div', { class: 'profile-grid' }, h('section', { class: 'panelbox profile-rating' }, h('span', { class: 'muted', text: 'Unofficial bot practice rating' }), h('strong', { class: 'profile-elo', text: String(profile.rating) }), h('span', { text: profile.stats.wins + ' wins · ' + profile.stats.draws + ' draws · ' + profile.stats.losses + ' losses' }), h('small', { class: 'muted', text: 'Approximate Elo-style estimate; only completed local games against bots count.' })),
      h('section', { class: 'panelbox profile-edit' }, h('h2', { text: 'Your name' }), h('label', { class: 'field' }, h('span', { text: 'Display name' }), name), h('button', { class: 'big', text: 'Save profile', on: { click: () => { const next = KIT.saveLocalProfile(store, { name: name.value }); store.set('cp.name', next.name); name.value = next.name; status.textContent = 'Saved on this device.'; } } }), status)),
    h('section', { class: 'panelbox profile-games' }, h('h2', { text: 'Recent bot games' }), history)) };
}

/* ---------------- load a whole game from text ---------------- */
function gameFromText(text) {
  const lines = String(text).split(/\r?\n/); let start = null; const body = [];
  for (const ln of lines) { const m = ln.match(/^\s*Start:\s*(.+)$/i); if (m) { start = m[1].trim(); continue; } body.push(ln); }
  const tokens = body.join(' ').replace(/[`]/g, ' ').split(/\s+/).map((x) => x.replace(/^\d+\.+/, '').replace(/[,;]+$/, '')).filter((x) => x && !/^\d+\.*$/.test(x) && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
  const g = new GameController({ mode: 'pass' }); if (start) g.states = [E.deserialize(start)];
  for (const raw of tokens) {
    const tok = stripMark(raw), s = g.state, legal = g.legal().filter((m) => cheapMatch(s, m, tok)); let found = null;
    for (const m of legal) { if (stripMark(E.toNotation(s, m)) === tok) { found = m; break; } }
    if (!found) for (const m of legal) { if (stripMark(E.toNotation(s, m)).toLowerCase() === tok.toLowerCase()) { found = m; break; } }
    if (!found) return { ctl: g, error: 'Move ' + (Math.floor(s.ply / 2) + 1) + ' "' + raw + '" is not legal.' };
    g.play(found);
  }
  return { ctl: g, error: null };
}

/* ---------------- game review ---------------- */
function reviewView(ctx, api, data) {
  const { h, doc } = ctx; const ctl = data.ctl; const names = data.names || { w: 'White', b: 'Black' }; const N = ctl.states.length;
  const R = new KIT.Rater(ctl); if (data.evals) for (const [i, e] of data.evals) R.evals.set(i, e);
  const an = new KIT.Analyzer({ makeWorker: ctx.makeWorker, mobile: !!ctx.mobile, timeMs: 500, allowMain: true });
  let phase = 'analyzing', step = -1, progress = 0, showBest = false, destroyed = false, flipped = !!data.flipped, summary = null;
  const bv = new BoardView(doc, { onSquare: () => {} }), evalBar = KIT.buildEvalBar(h), topStrip = h('div', { class: 'pstrip' }), botStrip = h('div', { class: 'pstrip' }), panel = h('div', { class: 'panel review-panel' });
  const ratingOf = (i) => R.ratingAt(i) || { key: 'unknown', loss: 0, wb: 50, wa: 50 };
  const cur = () => (step < 0 ? N - 1 : step + 1);
  const coach = () => currentCoach(ctx);
  const sideName = (s) => names[s] || SIDE_NAME[s];
  const biggestOpportunity = () => {
    const human = data.humanSides && data.humanSides.length === 1 ? data.humanSides[0] : null; let worst = null;
    for (let i = 0; i < ctl.log.length; i++) {
      const r = ratingOf(i), ev = R.getEval(i);
      if (!ev || !ev.best || r.loss <= 0 || ['best', 'brilliant', 'great', 'forced', 'book', 'unknown'].includes(r.key) || (human && ctl.log[i].side !== human)) continue;
      if (!worst || r.loss > worst.loss) worst = { ...r, i, move: ev.best };
    }
    return worst;
  };
  const practicePosition = (i) => {
    if (!ctl.states[i]) return;
    ctx.store.set('cp.pr.pos', E.serialize(ctl.states[i])); ctx.store.set('cp.pr.mode', 'rules'); api.go('practice');
  };
  function boardDraw() {
    const i = cur(), st = ctl.states[i]; let lh = null, badge = null, ghost = null, chk = null;
    if (step >= 0) { lh = hlAt(ctl, i); const r = ratingOf(step); const rr = KIT.RATINGS[r.key]; if (lh) badge = { sq: lh.launch !== undefined && lh.launch !== null ? lh.launch : lh.to, color: rr.color, sym: rr.sym };
      if (showBest) { const e0 = R.getEval(step); if (e0 && e0.best) { const sq = KIT.moveSquares(ctl.states[step], e0.best); if (sq) ghost = { from: sq.from, to: sq.to }; } } }
    try { if (E.inCheck(st)) chk = { king: E.kingSq(st, st.sideToMove) }; } catch (e) { chk = null; }
    bv.render({ state: st, flipped, coords: true, style: ctx.theme().highlightStyle, sel: null, marks: [], last: lh, check: chk, badge, ghost, anim: ctx.settings.anim !== 'off' });
    const cap = (() => { const out = { w: [], b: [] }; for (const p of st.pieces) if (p.dead) out[p.side].push(p.type); return out; })();
    const bottom = flipped ? 'b' : 'w', top = flipped ? 'w' : 'b';
    for (const [el, s] of [[topStrip, top], [botStrip, bottom]]) { while (el.firstChild) el.removeChild(el.firstChild); const o = s === 'w' ? 'b' : 'w'; el.className = 'pstrip'; el.appendChild(h('span', { class: 'pav' }, pieceIcon(doc, 'K', s, 26))); el.appendChild(h('strong', { class: 'pname', text: sideName(s) })); el.appendChild(h('span', { class: 'pcaps' }, cap[o].map((ty) => pieceIcon(doc, ty, o, 16)))); }
    let cp = R.cpAt(i), pend = false; if (cp === null) { pend = phase === 'analyzing'; } evalBar.update(cp, flipped, pend);
  }
  function graph() {
    const W = 320, H = 90, svg = svgEl(doc, 'svg', { viewBox: `0 0 ${W} ${H}`, class: 'evgraph', role: 'img', 'aria-label': 'Evaluation graph' });
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, fill: '#262522', rx: 6 }));
    const pts = []; for (let i = 0; i < N; i++) { const cp = R.cpAt(i); pts.push(cp === null ? (pts.length ? pts[pts.length - 1][1] : 50) : KIT.winPct(cp)); }
    const x = (i) => (N > 1 ? (i / (N - 1)) * W : 0), y = (p) => H - (p / 100) * H; let d = `M0 ${H}`; pts.forEach((p, i) => { d += ` L${x(i).toFixed(1)} ${y(p).toFixed(1)}`; }); d += ` L${W} ${H} Z`;
    svg.appendChild(svgEl(doc, 'path', { d, fill: '#f2f2f2', opacity: 0.92 })); svg.appendChild(svgEl(doc, 'line', { x1: 0, y1: H / 2, x2: W, y2: H / 2, stroke: '#81b64c', 'stroke-width': 1, opacity: 0.8 }));
    for (let i = 0; i < ctl.log.length; i++) { const r = R.ratingAt(i); if (r && (r.key === 'blunder' || r.key === 'brilliant' || r.key === 'mistake')) svg.appendChild(svgEl(doc, 'circle', { cx: x(i + 1), cy: y(pts[i + 1]), r: 3.2, fill: KIT.RATINGS[r.key].color, stroke: '#fff', 'stroke-width': 0.8 })); }
    if (step >= 0) svg.appendChild(svgEl(doc, 'line', { x1: x(step + 1), y1: 0, x2: x(step + 1), y2: H, stroke: '#ffd54a', 'stroke-width': 2 }));
    svg.addEventListener('click', (e) => { const r = svg.getBoundingClientRect(); if (!r || !r.width) return; const f = (e.clientX - r.left) / r.width; const i = Math.max(0, Math.min(N - 1, Math.round(f * (N - 1)))); if (phase === 'ready') { step = i === 0 ? -1 : i - 1; showBest = false; draw(); } });
    return svg;
  }
  function drawPanel() {
    while (panel.firstChild) panel.removeChild(panel.firstChild); const c = coach();
    panel.appendChild(h('div', { class: 'rv-head' }, KIT.coachAvatar(doc, c, 56), h('div', { class: 'rv-say' }, h('strong', { text: 'Stockfish review' }), h('span', { class: 'bubble', text: phase === 'analyzing' ? 'Give me a moment, I am studying the game... ' + progress + ' of ' + N : stepSay() }))));
    if (phase === 'analyzing') { panel.appendChild(h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': N, 'aria-valuenow': progress }, h('span', { style: { width: Math.round((progress / N) * 100) + '%' } }))); panel.appendChild(h('button', { class: 'secondary', text: 'Cancel', on: { click: () => { destroyed = true; an.destroy(); api.go('home'); } } })); return; }
    if (step < 0) {
      const sm = summary;
      panel.appendChild(h('div', { class: 'acc-row' }, ['w', 'b'].map((s) => h('div', { class: 'acc-card ' + s }, h('span', { class: 'acc-name', text: sideName(s) }), h('strong', { class: 'acc-num', text: sm[s].n ? sm[s].acc.toFixed(1) : '--' }), h('span', { class: 'muted', text: 'Accuracy' })))));
      panel.appendChild(graph());
      const tb = h('div', { class: 'rv-table', role: 'table', 'aria-label': 'Move ratings' });
      for (const k of KIT.RATING_ORDER) tb.appendChild(h('div', { class: 'rv-trow', role: 'row' }, h('span', { class: 'rv-w' , text: String(sm.w.counts[k] || 0) }), h('span', { class: 'rv-lab' }, KIT.badge(doc, k, 18), h('span', { text: KIT.RATINGS[k].label })), h('span', { class: 'rv-b', text: String(sm.b.counts[k] || 0) })));
      panel.appendChild(tb);
      const opportunity = biggestOpportunity();
      if (opportunity) panel.appendChild(h('div', { class: 'missed-practice' }, h('strong', { text: 'Turn one missed chance into practice' }), h('span', { text: 'Replay the position before ' + KIT.entryNotation(ctl, opportunity.i, 'short') + ' and try the engine’s top move: ' + KIT.shortNotation(ctl.states[opportunity.i], opportunity.move) + '.' }), h('button', { class: 'secondary', text: 'Practice this position', on: { click: () => practicePosition(opportunity.i) } })));
      panel.appendChild(h('button', { class: 'big', text: 'Start review', disabled: !ctl.log.length, on: { click: () => { step = 0; showBest = false; draw(); } } }));
      panel.appendChild(h('div', { class: 'row wrap' }, h('button', { class: 'secondary', text: 'Copy notation', on: { click: () => copyText(ctx, ctl.movesText(), () => {}) } }), h('button', { class: 'secondary', text: 'Back to menu', on: { click: () => { destroyed = true; an.destroy(); api.go('home'); } } })));
    } else {
      const r = ratingOf(step), e0 = R.getEval(step), rr = KIT.RATINGS[r.key], note = KIT.entryNotation(ctl, step, 'short'), side = ctl.log[step].side;
      panel.appendChild(h('div', { class: 'rv-move' }, KIT.badge(doc, r.key, 30), h('div', {}, h('strong', { class: 'rv-title', text: Math.floor(step / 2) + 1 + (side === 'w' ? '. ' : '... ') + note + ' is ' + PHRASE[r.key] }), h('div', { class: 'muted', text: rr.note + ' ' + sideName(side) + ' played it.' }))));
      const better = e0 && e0.best && !(r.key === 'best' || r.key === 'brilliant' || r.key === 'great' || r.key === 'forced' || r.key === 'book' || r.key === 'unknown') ? e0.best : null;
      if (better) panel.appendChild(h('div', { class: 'hint-box' }, h('span', { text: 'Best was ' }), h('strong', { text: KIT.shortNotation(ctl.states[step], better) }), h('button', { class: 'secondary', 'aria-pressed': String(showBest), text: showBest ? 'Hide arrow' : 'Show on board', on: { click: () => { showBest = !showBest; draw(); } } }), h('button', { class: 'secondary', text: 'Practice this position', on: { click: () => practicePosition(step) } })));
      panel.appendChild(h('div', { class: 'muted', text: 'Evaluation after this move: ' + KIT.evalText(R.cpAt(step + 1)) }));
      panel.appendChild(h('div', { class: 'mr-nav' }, [['\u00ab', 'Summary', () => { step = -1; showBest = false; draw(); }, false], ['\u2039', 'Previous move', () => { step = step - 1; showBest = false; draw(); }, step <= 0], ['\u203a', 'Next move', () => { step = Math.min(ctl.log.length - 1, step + 1); showBest = false; draw(); }, step >= ctl.log.length - 1], ['\u00bb', 'Last move', () => { step = ctl.log.length - 1; showBest = false; draw(); }, step >= ctl.log.length - 1]].map(([l, a, fn, dis]) => h('button', { class: 'secondary', 'aria-label': a, text: l, disabled: dis, on: { click: fn } }))));
      const reader = KIT.buildMoveReader(h, doc, ctl, { notation: ctx.settings.notation || 'short', ratingAt: (i) => ratingOf(i), showRatings: true, current: step + 1, onJump: (i) => { step = i - 1; showBest = false; draw(); } });
      panel.appendChild(h('div', { class: 'mr-scroll' }, reader)); panel.appendChild(h('button', { class: 'secondary', text: 'Back to summary', on: { click: () => { step = -1; showBest = false; draw(); } } }));
    }
  }
  function stepSay() {
    const c = coach();
    if (step < 0) { if (!summary) return ''; const hum = data.humanSides && data.humanSides.length === 1 ? data.humanSides[0] : null; const acc = hum ? summary[hum].acc : (summary.w.acc + summary.b.acc) / 2; const worst = biggestOpportunity();
      let s = KIT.coachSummaryLine(c, acc); if (worst) s += ' Your biggest slip was move ' + (Math.floor(worst.i / 2) + 1) + ', ' + KIT.entryNotation(ctl, worst.i, 'short') + '.'; return s; }
    const r = ratingOf(step); return KIT.coachLine(c, r.key, step);
  }
  function draw() { if (destroyed) return; boardDraw(); drawPanel(); }
  async function run() {
    for (let i = 0; i < N && !destroyed; i++) {
      if (!R.getEval(i)) { try { const r = await an.eval(ctl.states[i]); R.evals.set(i, { ...r, hash: ctl.states[i].hash }); } catch (e) { if (destroyed) return; R.evals.set(i, { cp: 0, failed: true, legalN: 0, cands: [], hash: ctl.states[i].hash }); } }
      progress = i + 1; if (destroyed) return; if (i % 3 === 0 || i === N - 1) draw();
    }
    if (destroyed) return; summary = KIT.summarize(ctl, ratingOf); phase = 'ready'; draw();
  }
  const onKey = (e) => { if (phase !== 'ready') return; if (e.key === 'ArrowRight') { if (step < ctl.log.length - 1) { step++; showBest = false; draw(); } } else if (e.key === 'ArrowLeft') { if (step >= 0) { step--; showBest = false; draw(); } } };
  if (doc.addEventListener) doc.addEventListener('keydown', onKey);
  const boardWrap = h('div', { class: 'board-wrap' }, bv.svg);
  const el = h('div', { class: 'game review' }, h('div', { class: 'stage' }, h('div', { class: 'boardcol' }, topStrip, h('div', { class: 'boardrow' }, evalBar.el, boardWrap), botStrip), panel));
  draw(); run();
  return { el, destroy() { destroyed = true; an.destroy(); if (doc.removeEventListener) doc.removeEventListener('keydown', onKey); } };
}

/* ---------------- feedback ---------------- */
const FB_TYPES = [['idea', 'Idea or feature request'], ['bug', 'Something is broken'], ['confusing', 'Something is confusing'], ['balance', 'A piece or bot feels unfair'], ['praise', 'Something I like']];
const FB_LABEL = Object.fromEntries(FB_TYPES);
const DECISIONS = [['new', 'New'], ['worth', 'Worth adding'], ['maybe', 'Maybe later'], ['no', 'Not now']];
const STOP = new Set('the a an and or but to of in on at for with is it this that be as are was i my me we you your can could would should please make want like add have has had not no yes so if when then than too very just more some any from by about into out up down game chess play playing'.split(' '));
const words = (s) => String(s).toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
const newId = () => 'fb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
const fbDate = (iso) => { try { return new Date(iso).toLocaleDateString(); } catch (e) { return ''; } };

function feedbackView(ctx, api) {
  const { h, store } = ctx; let type = 'idea', rating = 0, sentMsg = '', sentKind = '';
  const mine = () => store.get('cp.fb.mine', []);
  const text = h('textarea', { class: 'big', maxlength: 1500, 'aria-label': 'Your feedback', placeholder: 'What happened, or what would you like to see?' });
  const who = h('input', { type: 'text', maxlength: 60, 'aria-label': 'Your name (optional)', placeholder: 'Name (optional)', value: store.get('cp.fb.name', '') });
  const contact = h('input', { type: 'text', maxlength: 80, 'aria-label': 'How to reply (optional)', placeholder: 'Email or handle, only if you want a reply (optional)' });
  const body = h('div', { class: 'panelbox' }), list = h('div', { class: 'panelbox' });
  const where = () => { const s = api.current && api.current(); return s || ''; };
  async function submit() {
    const msg = text.value.trim(); if (msg.length < 5) { sentMsg = 'Please write a little more so we can understand.'; sentKind = 'bad'; return draw(); }
    const rec = { id: newId(), at: new Date().toISOString(), type, rating: rating || null, text: msg.slice(0, 1500), name: who.value.trim(), contact: contact.value.trim(), version: VERSION, screen: where() };
    store.set('cp.fb.name', rec.name); const all = mine(); all.unshift(rec); store.set('cp.fb.mine', all.slice(0, 200)); text.value = ''; rating = 0;
    let sent = false;
    if (FEEDBACK_ENDPOINT) { try { const r = await ctx.win.fetch(FEEDBACK_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...rec, message: rec.text }) }); sent = !!(r && r.ok); } catch (e) { sent = false; } }
    sentMsg = sent ? 'Thank you! Your feedback was sent.' : FEEDBACK_ENDPOINT ? 'Saved on this device, but it could not be sent right now. Use Copy or Download below to send it another way.' : 'Thank you! Saved on this device. To send it to the maker, use Copy or Download below and share it.'; sentKind = sent ? 'good' : '';
    rec.sent = sent; store.set('cp.fb.mine', mine().map((x) => (x.id === rec.id ? rec : x))); draw();
  }
  function draw() {
    while (body.firstChild) body.removeChild(body.firstChild);
    body.appendChild(h('h3', { text: 'Tell us what you think' }));
    body.appendChild(h('p', { class: 'muted', text: 'Every note is read. Feedback is collected, sorted and reviewed before anything is added. No account needed.' }));
    body.appendChild(h('label', { class: 'field' }, h('span', { text: 'What kind of feedback is it?' }), h('select', { 'aria-label': 'Feedback type', on: { change: (e) => { type = e.target.value; } } }, FB_TYPES.map(([v, l]) => h('option', { value: v, selected: v === type, text: l })))));
    body.appendChild(h('div', { class: 'field' }, h('span', { text: 'How are you finding Chess+? (optional)' }), h('div', { class: 'stars', role: 'group', 'aria-label': 'Rating from 1 to 5' }, [1, 2, 3, 4, 5].map((n) => h('button', { class: n <= rating ? 'on' : '', 'aria-pressed': String(n <= rating), 'aria-label': n + ' out of 5', text: String(n), on: { click: () => { rating = rating === n ? 0 : n; draw(); } } })))));
    body.appendChild(h('label', { class: 'field' }, h('span', { text: 'Your feedback' }), text));
    body.appendChild(h('label', { class: 'field' }, h('span', { text: 'Name' }), who)); body.appendChild(h('label', { class: 'field' }, h('span', { text: 'Contact' }), contact));
    body.appendChild(h('p', { class: 'muted', text: 'We store only what you type here. There is no tracking and no account.' }));
    body.appendChild(h('button', { class: 'big', text: 'Send feedback', on: { click: submit } }));
    if (sentMsg) body.appendChild(h('p', { class: 'say ' + sentKind, role: 'status', text: sentMsg }));
    while (list.firstChild) list.removeChild(list.firstChild); const all = mine();
    list.appendChild(h('h3', { text: 'Your feedback on this device (' + all.length + ')' }));
    if (!all.length) list.appendChild(h('p', { class: 'muted', text: 'Nothing yet.' }));
    else {
      list.appendChild(h('div', { class: 'row wrap' }, h('button', { class: 'secondary', text: 'Copy all', on: { click: () => copyText(ctx, JSON.stringify({ app: 'Chess+', version: VERSION, feedback: all }, null, 2), (ok) => { sentMsg = ok ? 'Copied. Send it to the maker.' : 'Copy did not work. Use Download.'; sentKind = ok ? 'good' : 'bad'; draw(); }) } }), h('button', { class: 'secondary', text: 'Download file', on: { click: () => download(ctx.doc, ctx.win, 'chess-plus-feedback.json', JSON.stringify({ app: 'Chess+', version: VERSION, feedback: all }, null, 2), 'application/json') } })));
      for (const f of all.slice(0, 8)) list.appendChild(h('div', { class: 'fb-item' }, h('div', { class: 'fb-meta' }, h('span', { class: 'chip', text: FB_LABEL[f.type] || f.type }), f.rating ? h('span', { class: 'chip', text: f.rating + '/5' }) : null, h('span', { class: 'muted', text: fbDate(f.at) + (f.sent ? ' · sent' : '') })), h('p', { text: f.text })));
    }
    list.appendChild(h('button', { class: 'link', text: 'Maker review page', on: { click: () => api.go('review') } }));
  }
  draw();
  return { el: h('main', { class: 'page wide' }, h('div', {}, h('h1', { class: 'h-title', text: 'Feedback' }), h('p', { class: 'h-sub', text: 'Help shape Chess+. Ideas, bugs and confusing moments are all welcome.' })), h('div', { class: 'fb-layout' }, body, list)) };
}

/* ---- maker review: compile, group, decide, export ---- */
function feedbackReviewView(ctx, api) {
  const { h, store } = ctx; let fType = 'all', fDecision = 'all', fWord = '', note = '';
  const imported = () => store.get('cp.fb.imported', []); const decisions = () => store.get('cp.fb.decisions', {});
  const everything = () => { const seen = new Set(), out = []; for (const f of [...store.get('cp.fb.mine', []), ...imported()]) { if (!f || !f.id || seen.has(f.id)) continue; seen.add(f.id); out.push(f); } out.sort((a, b) => String(b.at).localeCompare(String(a.at))); return out; };
  const decisionOf = (f) => (decisions()[f.id] && decisions()[f.id].d) || 'new';
  const importBox = h('textarea', { class: 'big', 'aria-label': 'Paste exported feedback', placeholder: 'Paste feedback exported by friends (the JSON from Copy all / Download).' });
  const fileIn = h('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'Open a feedback file' });
  const summary = h('div', { class: 'panelbox' }), listEl = h('div', { class: 'panelbox' }), importEl = h('div', { class: 'panelbox' });
  function importText(txt) {
    let data; try { data = JSON.parse(txt); } catch (e) { note = 'That is not valid JSON.'; return draw(); }
    const arr = Array.isArray(data) ? data : Array.isArray(data.feedback) ? data.feedback : null; if (!arr) { note = 'No feedback list found in that text.'; return draw(); }
    const cur = imported(); const have = new Set([...cur.map((x) => x.id), ...store.get('cp.fb.mine', []).map((x) => x.id)]); let added = 0;
    for (const f of arr) { if (f && typeof f.text === 'string' && f.text.trim()) { const id = f.id || newId(); if (have.has(id)) continue; have.add(id); cur.push({ id, at: f.at || new Date().toISOString(), type: FB_LABEL[f.type] ? f.type : 'idea', rating: f.rating || null, text: String(f.text).slice(0, 1500), name: String(f.name || '').slice(0, 60), contact: String(f.contact || '').slice(0, 80), version: f.version || '', screen: f.screen || '' }); added++; } }
    store.set('cp.fb.imported', cur); note = 'Imported ' + added + ' new item' + (added === 1 ? '' : 's') + '.'; importBox.value = ''; draw();
  }
  fileIn.addEventListener('change', () => { const f = fileIn.files && fileIn.files[0]; if (!f) return; const rd = new ctx.win.FileReader(); rd.onload = () => importText(String(rd.result)); rd.readAsText(f); });
  function themes(all) { const c = new Map(); for (const f of all) for (const w of new Set(words(f.text))) c.set(w, (c.get(w) || 0) + 1); return [...c.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 12); }
  function report(all) {
    const L = ['# Chess+ feedback report', '', 'Total items: ' + all.length, 'Average rating: ' + (all.filter((f) => f.rating).length ? (all.reduce((s, f) => s + (f.rating || 0), 0) / all.filter((f) => f.rating).length).toFixed(1) + ' / 5' : 'n/a'), ''];
    const th = themes(all); if (th.length) { L.push('Common words: ' + th.map(([w, n]) => w + ' (' + n + ')').join(', '), ''); }
    for (const [dv, dl] of DECISIONS) { const grp = all.filter((f) => decisionOf(f) === dv); if (!grp.length) continue; L.push('## ' + dl + ' (' + grp.length + ')', ''); for (const [tv, tl] of FB_TYPES) { const g2 = grp.filter((f) => f.type === tv); if (!g2.length) continue; L.push('### ' + tl, ''); for (const f of g2) L.push('- ' + f.text.replace(/\s+/g, ' ') + (f.rating ? ' [' + f.rating + '/5]' : '') + (decisions()[f.id] && decisions()[f.id].n ? ' (note: ' + decisions()[f.id].n + ')' : '') + ' (' + fbDate(f.at) + (f.name ? ', ' + f.name : '') + ')'); L.push(''); } }
    return L.join('\n');
  }
  function draw() {
    const all = everything(); const th = themes(all);
    while (summary.firstChild) summary.removeChild(summary.firstChild); summary.appendChild(h('h3', { text: 'Summary' }));
    const cnt = (fn) => all.filter(fn).length;
    summary.appendChild(h('div', { class: 'chipline' }, h('span', { class: 'chip', text: all.length + ' total' }), FB_TYPES.map(([v, l]) => h('span', { class: 'chip', text: cnt((f) => f.type === v) + ' ' + l.toLowerCase() })), DECISIONS.map(([v, l]) => h('span', { class: 'chip', text: cnt((f) => decisionOf(f) === v) + ' ' + l.toLowerCase() }))));
    if (th.length) { summary.appendChild(h('p', { class: 'muted', text: 'Words that come up more than once. Click one to filter.' })); summary.appendChild(h('div', { class: 'chipline' }, th.map(([w, n]) => h('button', { class: 'secondary', text: w + ' (' + n + ')', on: { click: () => { fWord = fWord === w ? '' : w; draw(); } } })))); }
    summary.appendChild(h('div', { class: 'row wrap' }, h('button', { text: 'Copy review report', on: { click: () => copyText(ctx, report(all), (ok) => { note = ok ? 'Report copied. Bring it to Lori for review.' : 'Copy did not work. Use Download.'; draw(); }) } }), h('button', { class: 'secondary', text: 'Download report', on: { click: () => download(ctx.doc, ctx.win, 'chess-plus-feedback-report.md', report(all), 'text/markdown') } }), h('button', { class: 'secondary', text: 'Download data (JSON)', on: { click: () => download(ctx.doc, ctx.win, 'chess-plus-feedback-all.json', JSON.stringify({ app: 'Chess+', version: VERSION, feedback: all, decisions: decisions() }, null, 2), 'application/json') } })));
    if (note) summary.appendChild(h('p', { class: 'say', role: 'status', text: note }));
    while (importEl.firstChild) importEl.removeChild(importEl.firstChild); importEl.appendChild(h('h3', { text: 'Add feedback from friends' }));
    importEl.appendChild(h('p', { class: 'muted', text: 'Friends can use Copy all or Download on the Feedback page and send it to you. Paste or open it here to merge it with yours.' })); importEl.appendChild(importBox); importEl.appendChild(h('div', { class: 'row wrap' }, h('button', { text: 'Import pasted text', on: { click: () => importText(importBox.value) } }), fileIn));
    while (listEl.firstChild) listEl.removeChild(listEl.firstChild); listEl.appendChild(h('h3', { text: 'All feedback' }));
    listEl.appendChild(h('div', { class: 'row wrap' }, h('label', { class: 'field inline' }, h('span', { text: 'Type' }), h('select', { 'aria-label': 'Filter by type', on: { change: (e) => { fType = e.target.value; draw(); } } }, [['all', 'All'], ...FB_TYPES].map(([v, l]) => h('option', { value: v, selected: v === fType, text: l })))), h('label', { class: 'field inline' }, h('span', { text: 'Decision' }), h('select', { 'aria-label': 'Filter by decision', on: { change: (e) => { fDecision = e.target.value; draw(); } } }, [['all', 'All'], ...DECISIONS].map(([v, l]) => h('option', { value: v, selected: v === fDecision, text: l })))), fWord ? h('button', { class: 'secondary', text: 'Clear word: ' + fWord, on: { click: () => { fWord = ''; draw(); } } }) : null));
    const shown = all.filter((f) => (fType === 'all' || f.type === fType) && (fDecision === 'all' || decisionOf(f) === fDecision) && (!fWord || words(f.text).includes(fWord)));
    if (!shown.length) listEl.appendChild(h('p', { class: 'muted', text: all.length ? 'Nothing matches those filters.' : 'No feedback yet. Submissions from the Feedback page appear here.' }));
    for (const f of shown) {
      const d = decisions()[f.id] || { d: 'new', n: '' };
      const noteIn = h('input', { type: 'text', maxlength: 160, value: d.n || '', placeholder: 'Your note (optional)', 'aria-label': 'Note for this item', on: { change: (e) => { const m = decisions(); m[f.id] = { d: decisionOf(f), n: e.target.value }; store.set('cp.fb.decisions', m); } } });
      listEl.appendChild(h('div', { class: 'fb-item' }, h('div', { class: 'fb-meta' }, h('span', { class: 'chip', text: FB_LABEL[f.type] || f.type }), f.rating ? h('span', { class: 'chip', text: f.rating + '/5' }) : null, h('span', { class: 'muted', text: fbDate(f.at) + (f.name ? ' · ' + f.name : '') + (f.contact ? ' · ' + f.contact : '') })), h('p', { text: f.text }),
        h('div', { class: 'row wrap' }, h('div', { class: 'seg', role: 'group', 'aria-label': 'Decision' }, DECISIONS.map(([v, l]) => h('button', { 'aria-pressed': String(decisionOf(f) === v), text: l, on: { click: () => { const m = decisions(); m[f.id] = { d: v, n: (m[f.id] && m[f.id].n) || '' }; store.set('cp.fb.decisions', m); draw(); } } }))), noteIn)));
    }
  }
  draw();
  return { el: h('main', { class: 'page wide' }, h('div', {}, h('h1', { class: 'h-title', text: 'Feedback review' }), h('p', { class: 'h-sub', text: 'For the maker. Sort, decide, and export. Nothing here changes the game by itself.' })), h('div', { class: 'fb-layout' }, summary, importEl, listEl)) };
}

return Object.assign({}, { stockfishView, profileView, reviewView, feedbackReviewView, gameFromText, installDefs, shell, homeView, botsView, botGame, practiceView, arenaView, feedbackView, BOTS, botById, VERSION });

  };
}
