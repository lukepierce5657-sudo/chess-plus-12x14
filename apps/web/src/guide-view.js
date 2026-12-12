export function register(defs, __r) {
  defs["apps/web/src/guide-view.js"] = function () {
const E = __r("packages/engine/src/index.js");
const { t, PIECE_TEXT } = __r("apps/web/src/strings.js");
const { BoardView } = __r("apps/web/src/board.js");
const { MoveInput } = __r("apps/web/src/input.js");
const { LESSONS, RULES, loadLesson, checkMove } = __r("apps/web/src/guide-data.js");
const { pieceCard, pieceIcon } = __r("apps/web/src/game-view.js");
const { NAMES } = __r("apps/web/src/pieces.js");
const { TYPE_ORDER } = __r("packages/engine/src/index.js");

function markList(input, st) {
  const out = []; if (input.sel === null || !input.opts) return out; const o = input.opts;
  for (const sq of input.targets) { let type = 'move'; if (input.mode === 'swap') type = 'swap'; else if (input.mode === 'unload') type = 'unload'; else if (o.strikes.has(sq)) type = 'strike'; else if (o.loads.has(sq)) type = 'load'; else if (o.castles.has(sq)) type = 'castle'; else if (st.board[sq] >= 0) type = 'capture'; out.push({ sq, type }); }
  if (input.pending && input.pending.type === 'launch') out.push({ sq: input.pending.landing, type: 'launch' });
  return out;
}
/** Show -> Try -> Check lesson on the real engine. */
function lessonBoard(ctx, lesson, { onDone, compact = false } = {}) {
  const { h, doc } = ctx; let st = loadLesson(lesson), done = false, msg = lesson.intro, hintIdx = 0, demo = false;
  const box = h('div', { class: 'lesson' }); const msgEl = h('p', { class: 'lesson-msg', role: 'status' }); const bar = h('div', { class: 'prompt', hidden: true }); const acts = h('div', { class: 'actions' });
  const input = new MoveInput({ state: () => st, legal: () => E.legalMoves(st), side: () => (done || demo ? null : st.sideToMove) });
  const bv = new BoardView(doc, { onSquare: (sq) => click(sq) });
  const redraw = () => {
    const ctlSide = lesson.side; bv.render({ state: st, flipped: ctlSide === 'b', coords: true, style: ctx.theme().highlightStyle, sel: input.sel, marks: markList(input, st), anim: ctx.settings.anim !== 'off' });
    msgEl.textContent = msg; while (bar.firstChild) bar.removeChild(bar.firstChild); bar.hidden = true; const p = input.pending;
    if (p && p.type === 'launch') { bar.hidden = false; bar.appendChild(h('strong', { text: t('game.launch') })); bar.appendChild(h('button', { text: t('game.launch'), on: { click: () => answer(input.answerLaunch(true)) } })); bar.appendChild(h('button', { class: 'secondary', text: t('game.skip'), on: { click: () => answer(input.answerLaunch(false)) } })); }
    if (p && p.type === 'promo') { bar.hidden = false; bar.appendChild(h('strong', { text: t('game.promote') })); for (const m of p.moves) bar.appendChild(h('button', { class: 'promo', on: { click: () => answer(input.answerPromo(m.promo)) } }, pieceIcon(doc, m.promo, st.sideToMove, 30), h('span', { text: NAMES[m.promo] }))); }
    while (acts.firstChild) acts.removeChild(acts.firstChild);
    if (input.hasSwap) acts.appendChild(h('button', { class: 'tog' + (input.mode === 'swap' ? ' on' : ''), disabled: !input.opts.swapAvailable, text: t('game.swap'), on: { click: () => { input.setMode('swap'); redraw(); } } }));
    if (input.hasUnload) acts.appendChild(h('button', { class: 'tog' + (input.mode === 'unload' ? ' on' : ''), text: t('game.unload'), on: { click: () => { input.setMode('unload'); redraw(); } } }));
    acts.appendChild(h('button', { class: 'secondary', text: t('guide.watch'), disabled: done, on: { click: watch } })); acts.appendChild(h('button', { class: 'secondary', text: t('guide.hint'), disabled: done, on: { click: () => { msg = lesson.hints[Math.min(hintIdx++, lesson.hints.length - 1)]; redraw(); } } })); acts.appendChild(h('button', { class: 'secondary', text: t('guide.reset'), on: { click: reset } }));
    if (done && onDone) acts.appendChild(h('button', { text: t('guide.next'), on: { click: onDone } }));
  };
  function reset() { st = loadLesson(lesson); input.clear(); done = false; demo = false; hintIdx = 0; msg = lesson.intro; redraw(); }
  function apply(move) {
    const r = checkMove(lesson, st, move);
    if (r.ok) { st = E.applyUnchecked(st, move); done = true; msg = t('guide.done') + '. ' + lesson.success; ctx.sound.play('special'); ctx.markLesson && ctx.markLesson(lesson.id); }
    else { msg = (r.allowed ? '' : 'Not quite. ') + (lesson.hints[0] || ''); ctx.sound.play('error'); st = loadLesson(lesson); }
    input.clear(); redraw();
  }
  function answer(r) { if (r && r.type === 'move') apply(r.move); else redraw(); }
  function click(sq) { const r = input.click(sq); if (r.type === 'move') return apply(r.move); if (r.type === 'illegal') { const why = r.reason; msg = (t('reason.' + why.code) !== 'reason.' + why.code ? t('reason.' + why.code) : t('reason.ILLEGAL_MOVE')) + (why.rule ? ' (' + why.rule + ')' : ''); } redraw(); }
  function watch() { demo = true; const legal = E.legalMoves(st); const m = legal.find((x) => lesson.allowedMoves.includes(E.toNotation(st, x))); if (!m) return; msg = 'Watch: ' + E.toNotation(st, m); st = E.applyUnchecked(st, m); redraw(); setTimeout(() => { st = loadLesson(lesson); demo = false; msg = lesson.intro; redraw(); }, 1600); }
  box.appendChild(h('h3', { text: lesson.title })); box.appendChild(msgEl); box.appendChild(h('div', { class: 'board-wrap small' }, bv.svg)); box.appendChild(bar); box.appendChild(acts); box.appendChild(h('p', { class: 'rules-tags' }, lesson.rules.map((r) => h('span', { class: 'tag', title: RULES[r] ? RULES[r].title : '', text: r }))));
  redraw(); return { el: box, reset };
}
function practiceBoard(ctx) {
  const { h, doc } = ctx; const map = new Map(); let side = 'w', tool = { type: 'K', side: 'w' }, st = null; const out = h('div', { class: 'practice' });
  const letters = 'abcdefghijkl';
  const build = () => { const rows = []; for (let r = 14; r >= 1; r--) { let row = '', run = 0; for (let f = 0; f < 12; f++) { const v = map.get(letters[f] + r); if (!v) { run++; continue; } if (run) { row += run; run = 0; } row += v; } if (run) row += run; rows.push(row); } return rows.join('/') + ' ' + side + ' - - 0 1 -'; };
  const input = new MoveInput({ state: () => st, legal: () => E.legalMoves(st), side: () => st.sideToMove });
  const bv = new BoardView(doc, { onSquare: (sq) => click(sq) }); const fen = h('input', { type: 'text', readonly: true, 'aria-label': 'Position text', class: 'fen' });
  function refresh() { try { st = E.deserialize(build()); } catch { return; } fen.value = E.serialize(st); bv.render({ state: st, flipped: false, coords: true, style: ctx.theme().highlightStyle, sel: input.sel, marks: markList(input, st), anim: false }); }
  function click(sq) {
    if (tool.type === 'erase') { map.delete(E.sqName(sq)); input.clear(); return refresh(); }
    if (tool.type === 'select') { input.click(sq); return refresh(); }
    const ch = tool.side === 'w' ? tool.type : tool.type.toLowerCase(); map.set(E.sqName(sq), ch); input.clear(); refresh();
  }
  const palette = h('div', { class: 'palette', role: 'toolbar', 'aria-label': 'Pieces' });
  const setTool = (x) => { tool = x; for (const b of palette.childNodes) b.setAttribute('aria-pressed', String(b.dataset && b.getAttribute('data-k') === x.type + x.side)); };
  for (const s of ['w', 'b']) for (const ty of TYPE_ORDER) palette.appendChild(h('button', { class: 'pal', 'data-k': ty + s, title: (s === 'w' ? 'White ' : 'Black ') + NAMES[ty], on: { click: () => setTool({ type: ty, side: s }) } }, pieceIcon(doc, ty, s, 26)));
  palette.appendChild(h('button', { text: 'Move pieces', on: { click: () => setTool({ type: 'select', side: 'w' }) } })); palette.appendChild(h('button', { text: 'Erase', on: { click: () => setTool({ type: 'erase', side: 'w' }) } }));
  palette.appendChild(h('button', { text: 'Side to move: White', on: { click: (e) => { side = side === 'w' ? 'b' : 'w'; e.target.textContent = 'Side to move: ' + (side === 'w' ? 'White' : 'Black'); input.clear(); refresh(); } } }));
  palette.appendChild(h('button', { text: 'Clear', on: { click: () => { map.clear(); input.clear(); refresh(); } } }));
  palette.appendChild(h('button', { text: 'Start position', on: { click: () => { map.clear(); const s0 = E.newGame(); for (const p of s0.pieces) map.set(E.sqName(p.sq), p.side === 'w' ? p.type : p.type.toLowerCase()); refresh(); } } }));
  out.appendChild(h('p', { text: 'Place any pieces, switch to Move pieces, and select a piece to see its legal moves from the real engine. Copy the position text below.' })); out.appendChild(palette); out.appendChild(h('div', { class: 'board-wrap small' }, bv.svg)); out.appendChild(fen);
  map.set('a1', 'K'); map.set('l14', 'k'); refresh(); return out;
}
function guideView(ctx, { onExit }) {
  const { h, doc } = ctx; const root = h('div', { class: 'guide' }); const body = h('div', { class: 'guide-body' }); let tab = 'quick', lessonIdx = 0, tourIndex = -1, tourComplete = false;
  const courseLessons = LESSONS;
  const tourLessons = ['piece', 'mechanic', 'edge'].flatMap((group) => courseLessons.filter((lesson) => lesson.group === group));
  const chapterFor = (lesson) => lesson.group === 'piece'
    ? { title: 'Chapter 1 · Meet the pieces', text: 'Learn the full roster one move at a time, using the real Chess+ board.' }
    : lesson.group === 'mechanic'
      ? { title: 'Chapter 2 · Signature moves', text: 'Try the special actions that make Chess+ different from standard chess.' }
      : { title: 'Chapter 3 · Tricky situations', text: 'Practice checks, defenses, and edge cases before they surprise you in a game.' };
  const TABS = [['quick', 'guide.quick'], ['pieces', 'guide.pieces'], ['lessons', 'guide.lessons'], ['edge', 'guide.edge'], ['rules', 'guide.rules'], ['cheat', 'guide.cheat'], ['practice', 'guide.practice']];
  const nav = h('nav', { class: 'tabs', 'aria-label': t('guide.title') });
  function show(name, arg) {
    tab = name; while (body.firstChild) body.removeChild(body.firstChild); for (const b of nav.childNodes) b.setAttribute('aria-current', b.getAttribute('data-tab') === name ? 'page' : 'false');
    if (name === 'quick') {
      if (tourIndex >= 0 && tourIndex < tourLessons.length) {
        const lesson = tourLessons[tourIndex];
        const advance = () => { tourIndex++; if (tourIndex >= tourLessons.length) { tourIndex = -1; tourComplete = true; } show('quick'); };
        const chapter = chapterFor(lesson), completed = tourLessons.filter((item) => ctx.lessonDone(item.id)).length;
        const controls = h('div', { class: 'row wrap' });
        if (tourIndex > 0) controls.appendChild(h('button', { class: 'secondary', text: 'Previous mission', on: { click: () => { tourIndex--; show('quick'); } } }));
        controls.appendChild(h('button', { class: 'secondary', text: tourIndex === tourLessons.length - 1 ? 'Finish academy' : 'Skip this mission', on: { click: advance } }));
        controls.appendChild(h('button', { class: 'secondary', text: 'Leave academy', on: { click: () => { tourIndex = -1; show('quick'); } } }));
        body.appendChild(h('section', { class: 'piece-tour academy' },
          h('div', { class: 'academy-heading' }, h('span', { class: 'tag', text: chapter.title }), h('span', { class: 'muted', text: 'Mission ' + (tourIndex + 1) + ' of ' + tourLessons.length })),
          h('p', { class: 'academy-blurb', text: chapter.text }),
          h('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Academy lessons completed', 'aria-valuemin': 0, 'aria-valuemax': tourLessons.length, 'aria-valuenow': completed }, h('span', { style: { width: Math.round((completed / tourLessons.length) * 100) + '%' } })),
          h('p', { class: 'muted academy-score', text: 'Missions cleared: ' + completed + ' · Solve each board to save your progress.' }),
          lessonBoard(ctx, lesson, { onDone: advance }).el, controls));
      } else {
        const courseFinished = tourLessons.every((lesson) => ctx.lessonDone(lesson.id));
        const section = h('section', {}, h('h2', { text: 'Chess+ Academy' }), h('p', { class: 'h-sub', text: 'A guided, hands-on course covering every piece, special move, and tricky rule.' }), h('ol', { class: 'steps' }, [
          'The board has 12 files (a to l) and 14 ranks (1 to 14). White starts on ranks 1 to 3 and moves first.', 'Win by checkmating the enemy King. Stalemate and repetition are draws.', 'Tap a piece, then a highlighted square. A dot is a move, a ring is a capture.', 'A crosshair is a Ballista strike. A box icon is a Juggernaut load. A two-way arrow is a Pope swap.', 'After a piece lands next to your Ballista you may be asked: Launch? You can always Skip.', 'Every special rule is explained in the Lessons tab, on the real engine.'].map((x) => h('li', { text: x }))));
        if (tourComplete) section.appendChild(h('p', { class: 'say good', role: 'status', text: courseFinished ? 'Academy complete! Every mission is cleared, and your progress is saved on this device.' : 'You reached the end of the course. Unsolved missions remain available in Lessons.' }));
        section.appendChild(h('div', { class: 'row wrap' }, h('button', { text: tourComplete ? 'Replay the academy' : 'Start the Chess+ Academy', on: { click: () => { tourIndex = 0; tourComplete = false; show('quick'); } } }), h('button', { class: 'secondary', text: t('guide.lessons'), on: { click: () => show('lessons') } })));
        body.appendChild(section);
      }
    }
    else if (name === 'pieces') { const grid = h('div', { class: 'cards' }); for (const ty of TYPE_ORDER) { const c = pieceCard(ctx, ty); const l = courseLessons.find((x) => x.piece === ty); if (l) c.appendChild(h('button', { text: t('guide.try'), on: { click: () => show('lessons', l.id) } })); grid.appendChild(c); } body.appendChild(h('section', {}, h('h2', { text: t('guide.pieces') }), grid)); }
    else if (name === 'lessons') { if (arg) lessonIdx = Math.max(0, courseLessons.findIndex((x) => x.id === arg)); const list = h('ol', { class: 'lesson-list' }, courseLessons.map((l, i) => h('li', {}, h('button', { class: 'link' + (i === lessonIdx ? ' cur' : '') + (ctx.lessonDone(l.id) ? ' done' : ''), text: (ctx.lessonDone(l.id) ? '✓ ' : '') + l.title, on: { click: () => { lessonIdx = i; show('lessons'); } } })))); const l = courseLessons[lessonIdx]; body.appendChild(h('section', { class: 'lessons' }, h('h2', { text: t('guide.lessons') }), h('div', { class: 'lesson-layout' }, list, lessonBoard(ctx, l, { onDone: () => { lessonIdx = Math.min(courseLessons.length - 1, lessonIdx + 1); show('lessons'); } }).el))); }
    else if (name === 'edge') { body.appendChild(h('section', {}, h('h2', { text: t('guide.edge') }), h('ul', { class: 'edge' }, [...courseLessons.filter((l) => l.group === 'edge'), ...Object.entries(RULES).map(([id, r]) => ({ id: 'rule-' + id, title: 'Can I…? ' + id + ': ' + r.title, ruleId: id }))].map((l) => h('li', {}, h('button', { class: 'link', text: l.title, on: { click: () => (l.ruleId ? show('rules', l.ruleId) : show('lessons', l.id)) } })))))); }
    else if (name === 'rules') body.appendChild(h('section', {}, h('h2', { text: t('guide.rules') }), Object.entries(RULES).map(([id, r]) => h('article', { id: 'rule-' + id }, h('h3', { text: id + ' · ' + r.title }), r.text.map((x) => h('p', {}, h('span', { class: 'tag', text: id }), ' ' + x))))));
    else if (name === 'cheat') body.appendChild(h('section', { class: 'cheat' }, h('h2', { text: t('guide.cheat') }), h('button', { class: 'noprint', text: t('guide.print'), on: { click: () => ctx.win.print && ctx.win.print() } }), h('table', {}, h('tbody', {}, TYPE_ORDER.map((ty) => h('tr', {}, h('th', { text: NAMES[ty] + ' ×' + E.PIECES[ty].count }), h('td', { text: PIECE_TEXT[ty].blurb }))))), h('ul', {}, Object.entries(RULES).map(([id, r]) => h('li', {}, h('strong', { text: id + ' ' + r.title + ': ' }), r.text[0])))));
    else if (name === 'practice') body.appendChild(h('section', {}, h('h2', { text: t('guide.practice') }), practiceBoard(ctx)));
    if (arg && name === 'rules') { const el = doc.getElementById && doc.getElementById('rule-' + arg); el && el.scrollIntoView && el.scrollIntoView(); }
  }
  for (const [k, lab] of TABS) nav.appendChild(h('button', { 'data-tab': k, text: t(lab), on: { click: () => show(k) } }));
  root.appendChild(h('header', { class: 'bar' }, h('button', { class: 'secondary', text: t('menu.back'), on: { click: onExit } }), h('h1', { text: t('guide.title') }))); root.appendChild(nav); root.appendChild(body);
  show('quick'); return { el: root, show, startTour() { tourIndex = 0; tourComplete = false; show('quick'); } };
}

return Object.assign({}, { "lessonBoard": lessonBoard, "practiceBoard": practiceBoard, "guideView": guideView });
  };
}
