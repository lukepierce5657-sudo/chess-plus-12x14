export function register(defs, __r) {
  defs["apps/web/src/gamekit.js"] = function () {
// The game uses one reviewer so move feedback stays consistent across modes.
const { svgEl } = __r("apps/web/src/board.js");

const COACHES = [
  { id: 'gotham', name: 'GothamChess (Levy Rozman)', inspired: 'Inspired by GothamChess', kicker: 'THE COMMENTATOR', blurb: 'Sees the tactic, spots the blunder, then turns it into a headline.', bg: '#3b6fd8', skin: '#e9b48f', hair: 'short', hairColor: '#3a2a20', beard: true, shirt: '#1f2a44', gear: 'headset', mouth: 'grin',
    lines: {
      brilliant: ['Wait, WHAT? That is a brilliant move! Chat, clip it!', 'Absolutely disgusting in the best way. Brilliant!'],
      great: ['Oh that is a great move. Only move, and you found it.', 'Great move! Quietly strong.'],
      best: ['Best move. Clean and simple.', 'Yep, that is the engine move. Easy.'],
      excellent: ['Excellent. Almost perfect.', 'Very solid. I like it.'],
      good: ['Good move. Nothing flashy.', 'Fine. It works.'],
      book: ['Book move. Classic opening stuff.', 'Opening theory, nice.'],
      inaccuracy: ['Hmm, a small slip. Not the end of the world.', 'That is an inaccuracy. We move on.'],
      mistake: ['Oh no. That is a mistake.', 'Bro, why? That is a mistake.'],
      miss: ['You missed it! The win was right there!', 'A miss. Painful.'],
      blunder: ['BLUNDER! Oh no, no, no, no!', 'That is a full blunder. I cannot watch.'],
      forced: ['Forced. Only one legal move.', 'Nothing else to play.'],
      unknown: ['I have not looked at that one yet.', 'Still thinking about that move.'] },
    say: { start: 'Alright, let us play some Chess+. Watch your Ballistas!', win: 'Absolutely clean win. Take a bow.', lose: 'Tough loss, but now we learn. Review time.', draw: 'A draw. Nobody blundered enough to lose.', hi: 'You played really well. Almost no blunders!', mid: 'Solid game with a couple of wobbles.', low: 'Lots of blunders in this one. Ouch, but fixable.' } },
  { id: 'magnus', name: 'Magnus Carlsen', inspired: 'Inspired by Magnus Carlsen', kicker: 'THE ENDGAME HUNTER', blurb: 'Quiet confidence, ruthless endgames, and no move wasted.', bg: '#2f8f6b', skin: '#f0c7a5', hair: 'short', hairColor: '#b58a50', beard: false, shirt: '#2b2f3a', gear: 'none', mouth: 'smirk',
    lines: {
      brilliant: ['Not bad. Actually, quite good.', 'Brilliant. I would have played it too.'],
      great: ['Good find.', 'Great. That was the move.'],
      best: ['Best. Obviously.', 'Correct.'],
      excellent: ['Excellent. Fine.', 'Close to best. Fine.'],
      good: ['Okay.', 'It is fine.'],
      book: ['Book. Standard.', 'Known. Next.'],
      inaccuracy: ['A bit loose.', 'Slightly inaccurate.'],
      mistake: ['That was a mistake.', 'Hm. Why?'],
      miss: ['You missed a win. Happens.', 'Missed it.'],
      blunder: ['That is a blunder.', 'Well. That loses.'],
      forced: ['Forced.', 'No choice.'],
      unknown: ['Not sure yet.', 'Unclear.'] },
    say: { start: 'Let us see what you have got.', win: 'Good game. You played well.', lose: 'You lost. It happens. Look at the review.', draw: 'Draw. Fine.', hi: 'Very accurate. Impressive.', mid: 'Decent. Some imprecise moves.', low: 'Too many errors. Be more careful.' } },
  { id: 'hikaru', name: 'Hikaru Nakamura', inspired: 'Inspired by Hikaru Nakamura', kicker: 'THE SPEEDRUNNER', blurb: 'Fast tactics, sharp calculation, and competitive streamer energy.', bg: '#c2412d', skin: '#e8b793', hair: 'short', hairColor: '#1a1a1a', beard: false, shirt: '#111111', gear: 'cap', mouth: 'smirk',
    lines: {
      brilliant: ['Okay, that is actually sick. Brilliant.', 'Wow. Did not see that coming. Brilliant.'],
      great: ['Nice. That was the only move.', 'Great. Fast and clean.'],
      best: ['Best move. Obviously.', 'Yep, engine move.'],
      excellent: ['Excellent. Keep it rolling.', 'Strong. Almost the best.'],
      good: ['Fine. Keep up the speed.', 'Good enough.'],
      book: ['Book. Yawn.', 'Theory. Move faster.'],
      inaccuracy: ['Eh. Slow down a bit.', 'Sloppy.'],
      mistake: ['Mistake. You can do better than that.', 'Oof. Mistake.'],
      miss: ['You just missed a free win. Come on.', 'Missed it. Wow.'],
      blunder: ['Blunder! I cannot believe that.', 'That is a blunder. Painful.'],
      forced: ['Forced, nothing to do.', 'One move only.'],
      unknown: ['Checking that one.', 'No read yet.'] },
    say: { start: 'Let us go. No time to waste.', win: 'Easy win. GG.', lose: 'You lost. Run it back.', draw: 'A draw. Boring, but okay.', hi: 'That was clean. Few errors.', mid: 'Not bad. A few slips.', low: 'Too many blunders. Tighten up.' } },
  { id: 'kasparov', name: 'Coach Kasparov', inspired: 'Inspired by Garry Kasparov', blurb: 'Intense and attacking. Wants initiative, hates passive play.', bg: '#6b4aa5', skin: '#e3b08d', hair: 'short', hairColor: '#2a2a2a', beard: false, shirt: '#222222', gear: 'tie', mouth: 'serious',
    lines: {
      brilliant: ['A stunning sacrifice. Initiative is everything.', 'Brilliant. Bold and correct.'],
      great: ['A great move. Pressure keeps growing.', 'Great. You seized the initiative.'],
      best: ['The strongest continuation.', 'Best. Precisely.'],
      excellent: ['Excellent. Keep up the pressure.', 'A very good move.'],
      good: ['Acceptable. But think bigger.', 'Solid. Not ambitious.'],
      book: ['Known theory. Study it.', 'The opening, as expected.'],
      inaccuracy: ['A small concession of the initiative.', 'Inaccurate. Be sharper.'],
      mistake: ['A mistake. The initiative has passed.', 'That is a serious error.'],
      miss: ['You let the win slip away.', 'A missed chance. Never hesitate.'],
      blunder: ['A catastrophic blunder.', 'This is a disaster.'],
      forced: ['Forced. No alternative.', 'The only move.'],
      unknown: ['I am still calculating.', 'Not yet evaluated.'] },
    say: { start: 'Attack, and never retreat without a reason.', win: 'A convincing victory. Well played.', lose: 'A defeat teaches more than a victory. Review it.', draw: 'A draw. You did not push hard enough.', hi: 'Excellent precision. You played like a fighter.', mid: 'Good fighting spirit, some inaccuracies.', low: 'Too many errors. Calculate more deeply.' } },
  { id: 'judit', name: 'Coach Judit', inspired: 'Inspired by Judit Polgar', blurb: 'Patient teacher who explains the idea behind every move. Fearless attacker.', bg: '#d1558a', skin: '#f1c9a8', hair: 'long', hairColor: '#4a2c1a', beard: false, shirt: '#7a2b4f', gear: 'none', mouth: 'smile',
    lines: {
      brilliant: ['Wonderful! A beautiful sacrifice.', 'Brilliant. That took courage.'],
      great: ['A great move. You saw the key idea.', 'Great! It is the only good move.'],
      best: ['The best move. Well done.', 'Perfect, that is the top choice.'],
      excellent: ['Excellent. Very close to best.', 'A fine, accurate move.'],
      good: ['A good move. There was something a bit stronger.', 'Good. Keep going.'],
      book: ['A classic opening move.', 'Known theory. Good start.'],
      inaccuracy: ['A small inaccuracy. Look for something sharper.', 'Not quite. You can find better.'],
      mistake: ['A mistake, but do not worry. Learn from it.', 'That was a mistake. See what changed?'],
      miss: ['You missed a chance. Check for tactics first.', 'A missed opportunity. It happens.'],
      blunder: ['A blunder. Take a breath and keep playing.', 'That one hurts, but it is a lesson.'],
      forced: ['Forced. No other legal move.', 'The only move.'],
      unknown: ['I will check that one soon.', 'Not analyzed yet.'] },
    say: { start: 'Have fun. Look for tactics and trust your ideas.', win: 'Well played! You earned that win.', lose: 'Good fight. Let us see what to learn.', draw: 'A fair draw. A good, hard game.', hi: 'Very accurate, congratulations!', mid: 'A good game with a few things to fix.', low: 'Many mistakes, but that is how we learn.' } },
  { id: 'rosen', name: 'Coach Rosen', inspired: 'Inspired by Eric Rosen', blurb: 'Cheerful and encouraging. Loves a risky idea and a good laugh.', bg: '#e0a21b', skin: '#edc09b', hair: 'short', hairColor: '#6a4a2a', beard: false, shirt: '#2f7d4f', gear: 'glasses', mouth: 'grin',
    lines: {
      brilliant: ['Ha! That is a gorgeous sacrifice. Brilliant!', 'You are cooking! Brilliant!'],
      great: ['Great move! Love it.', 'Nice! That is great.'],
      best: ['Best move! Nicely done.', 'Right on target.'],
      excellent: ['Excellent! So close to best.', 'Very nice.'],
      good: ['Good move, friend.', 'A good one.'],
      book: ['Book move. Nice and healthy.', 'Standard, but good.'],
      inaccuracy: ['Oops, a tiny slip. No worries.', 'Slight inaccuracy. Keep smiling.'],
      mistake: ['Oh, a mistake. It happens to everyone!', 'Hmm, that one was off.'],
      miss: ['So close! There was a win there.', 'A miss. Next time!'],
      blunder: ['Oh no, a blunder! Shake it off.', 'Whoops, big blunder. You will bounce back.'],
      forced: ['Forced move. Easy.', 'Only one choice.'],
      unknown: ['Looking at it now.', 'No verdict yet.'] },
    say: { start: 'Let us have fun and try some wild ideas!', win: 'Great win! That was fun to watch.', lose: 'Tough one, but you tried good stuff!', draw: 'A draw. Still a good game!', hi: 'Super clean game. Great job!', mid: 'Nice game with a few oopsies.', low: 'Lots of oopsies, but plenty to learn from!' } },
  { id: 'stockfish', name: 'Stockfish', inspired: 'Original Chess+ analysis engine', kicker: 'THE REVIEWER', blurb: 'Calm, concrete analysis—clear about what it knows and what it does not.', bg: '#3a4660', kind: 'fish', skin: '#6fb7e8', shirt: '#3a4660',
    lines: {
      brilliant: ['Sacrifice detected. Evaluation holds. Brilliant.', 'Unexpected. Correct. Brilliant.'],
      great: ['Only move found. Great.', 'Critical move. Evaluation preserved.'],
      best: ['Top engine choice.', 'Move matches the best line.'],
      excellent: ['Evaluation loss: negligible.', 'Near optimal.'],
      good: ['Acceptable. Small evaluation change.', 'Playable.'],
      book: ['Opening move recognized.', 'Within standard development.'],
      inaccuracy: ['Inaccuracy. Evaluation dropped.', 'Suboptimal.'],
      mistake: ['Mistake. Significant evaluation drop.', 'Error detected.'],
      miss: ['Winning chance not taken.', 'Opportunity missed. Calculated.'],
      blunder: ['Blunder. Evaluation collapsed.', 'Critical error.'],
      forced: ['Forced. One legal move.', 'No alternatives.'],
      unknown: ['Calculating.', 'No evaluation yet.'] },
    say: { start: 'Systems ready. Begin when you are.', win: 'Result: win. Accuracy acknowledged.', lose: 'Result: loss. Review the errors.', draw: 'Result: draw.', hi: 'Accuracy: high. Few errors.', mid: 'Accuracy: moderate. Some errors.', low: 'Accuracy: low. Many errors.' } },
  { id: 'mittens', name: 'Mittens', inspired: 'Inspired by Mittens the chess cat', blurb: 'A very serious cat who judges every move. Mostly meows.', bg: '#8a6fd1', kind: 'cat', skin: '#d9d9de', shirt: '#8a6fd1',
    lines: {
      brilliant: ['Meeeow! Brilliant! Mittens is amazed.', 'Purrrr. That was brilliant.'],
      great: ['Mrrrow! A great move.', 'Meow! Great!'],
      best: ['Meow. Best.', 'Purr. The best move.'],
      excellent: ['Mew. Excellent.', 'Purr. Very nice.'],
      good: ['Meow. Good enough.', 'Mew. Fine.'],
      book: ['Meow. Book move.', 'Mew. Opening stuff.'],
      inaccuracy: ['Mew... a little off.', 'Hiss. Slight inaccuracy.'],
      mistake: ['Hiss! A mistake.', 'Mrow. That was bad.'],
      miss: ['Mrrow! You missed the win!', 'Meow... so close.'],
      blunder: ['HISSSS! Blunder!', 'Meeeow! Terrible blunder.'],
      forced: ['Meow. Forced.', 'Mew. Only one move.'],
      unknown: ['Mew? Not sure yet.', 'Meow. Thinking.'] },
    say: { start: 'Meow. Let us play. Watch the Ballistas.', win: 'Purrrr. A win. Treats please.', lose: 'Mew. A loss. Mittens is disappointed.', draw: 'Meow. A draw. Mittens naps.', hi: 'Purrrr. Very accurate.', mid: 'Meow. Not bad.', low: 'Hisss. Too many mistakes.' } },
].filter((c) => c.id === 'stockfish');
const coachById = (id) => COACHES.find((c) => c.id === id) || COACHES[0];

let avatarSequence = 0;
function coachAvatar(doc, c, size = 64) {
  if (c.id === 'stockfish') {
    const img = doc.createElement('img');
    img.src = (doc.defaultView && doc.defaultView.__STOCKFISH_IMAGE__) || '/stockfish-icon.png';
    img.alt = 'Stockfish fish icon';
    img.width = size; img.height = size; img.className = 'coach-av stockfish-avatar';
    return img;
  }
  const s = svgEl(doc, 'svg', { viewBox: '0 0 100 100', width: size, height: size, class: 'coach-av', 'aria-hidden': 'true' });
  const add = (tag, a, parent = s) => { const e = svgEl(doc, tag, a); parent.appendChild(e); return e; };
  const gid = 'coach-art-' + (++avatarSequence), defs = add('defs', {});
  const grad = (name, a, b) => { const g = add('linearGradient', { id: gid + '-' + name, x1: '0', y1: '0', x2: '1', y2: '1' }, defs); add('stop', { offset: '0%', 'stop-color': a }, g); add('stop', { offset: '100%', 'stop-color': b }, g); return 'url(#' + gid + '-' + name + ')'; };
  const ink = '#182638';

  const bg = c.id === 'gotham' ? grad('bg', '#65c9e8', '#3853b8') : c.id === 'magnus' ? grad('bg', '#b9ebd2', '#278265') : grad('bg', '#ffb248', '#d7373f');
  add('circle', { cx: 50, cy: 50, r: 50, fill: bg });
  add('circle', { cx: 50, cy: 50, r: 43, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.4, opacity: .45 });

  if (c.id === 'gotham') {
    add('path', { d: 'M8 32L18 37M87 26L94 18M84 82L95 78', stroke: '#e9fbff', 'stroke-width': 3, 'stroke-linecap': 'round' });
    add('path', { d: 'M13 100Q15 70 50 72Q85 70 89 100Z', fill: '#152444', stroke: ink, 'stroke-width': 2 });
    add('path', { d: 'M38 75L50 88L62 75L58 100H42Z', fill: '#3b6fd8' });
    add('rect', { x: 20, y: 37, width: 60, height: 43, rx: 20, fill: '#34241f' });
    add('path', { d: 'M28 47Q28 24 52 23Q75 24 73 49L69 66Q64 78 50 78Q35 76 30 64Z', fill: '#e7b08b', stroke: ink, 'stroke-width': 1.8 });
    add('path', { d: 'M25 47Q22 20 49 17Q77 17 78 43Q69 35 59 34Q47 38 38 33Q31 38 25 47Z', fill: '#2a211e', stroke: ink, 'stroke-width': 2 });
    add('path', { d: 'M31 59Q34 76 49 79Q65 78 70 60L67 72Q61 87 49 87Q36 84 31 72Z', fill: '#392923' });
    add('path', { d: 'M36 49L46 48M57 48L67 49', stroke: '#31231f', 'stroke-width': 3.2, 'stroke-linecap': 'round' });
    add('ellipse', { cx: 41, cy: 54, rx: 3.2, ry: 4, fill: '#fff' }); add('ellipse', { cx: 62, cy: 54, rx: 3.2, ry: 4, fill: '#fff' });
    add('circle', { cx: 42, cy: 54, r: 1.8, fill: ink }); add('circle', { cx: 63, cy: 54, r: 1.8, fill: ink });
    add('path', { d: 'M42 68Q50 62 59 68Q55 77 48 76Z', fill: '#fff', stroke: '#8d4a3e', 'stroke-width': 1.5 });
    add('path', { d: 'M20 44Q20 26 36 22M80 44Q80 26 64 22', fill: 'none', stroke: '#171d2c', 'stroke-width': 4 });
    add('rect', { x: 15, y: 42, width: 9, height: 18, rx: 4, fill: '#171d2c' }); add('rect', { x: 76, y: 42, width: 9, height: 18, rx: 4, fill: '#171d2c' });
    add('path', { d: 'M81 63L90 67L82 71', fill: 'none', stroke: '#171d2c', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    add('circle', { cx: 82, cy: 63, r: 7, fill: '#fff', stroke: '#1d3161', 'stroke-width': 2 }); add('path', { d: 'M82 59V65M82 68V68.5', stroke: '#1d3161', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  } else if (c.id === 'magnus') {
    add('path', { d: 'M12 100Q15 71 50 72Q85 71 88 100Z', fill: '#263440', stroke: ink, 'stroke-width': 2 });
    add('path', { d: 'M30 78L49 91L69 77L64 100H35Z', fill: '#e9eee1' });
    add('path', { d: 'M45 82L50 77L55 82L53 89H47Z', fill: '#c79b42' });
    add('path', { d: 'M27 43Q29 19 51 18Q73 20 74 44L70 66Q65 80 50 81Q35 79 30 65Z', fill: '#f0c6a5', stroke: ink, 'stroke-width': 1.8 });
    add('path', { d: 'M25 46Q20 22 43 16Q57 11 69 21Q77 27 75 44Q68 38 63 32Q53 37 43 30Q36 39 25 46Z', fill: '#b88645', stroke: ink, 'stroke-width': 2 });
    add('path', { d: 'M30 32Q39 17 56 19M48 28Q60 21 70 29', fill: 'none', stroke: '#e8c47e', 'stroke-width': 3, 'stroke-linecap': 'round' });
    add('path', { d: 'M34 49Q40 52 46 49M57 49Q63 46 68 49', fill: 'none', stroke: '#5d442d', 'stroke-width': 2 });
    add('ellipse', { cx: 41, cy: 55, rx: 2.4, ry: 3.2, fill: ink }); add('ellipse', { cx: 63, cy: 54, rx: 2.4, ry: 3.2, fill: ink });
    add('path', { d: 'M51 54L48 63L53 64', fill: 'none', stroke: '#b67a62', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
    add('path', { d: 'M44 70Q53 72 61 67', fill: 'none', stroke: '#7c493b', 'stroke-width': 2.4, 'stroke-linecap': 'round' });
    add('path', { d: 'M74 17L77 10L80 17L87 20L80 23L77 30L74 23L67 20Z', fill: '#f7e59c', stroke: '#fff4c4', 'stroke-width': 1 });
  } else {
    add('path', { d: 'M11 100Q14 70 50 72Q86 70 90 100Z', fill: '#171b23', stroke: ink, 'stroke-width': 2 });
    add('path', { d: 'M18 88L40 79L50 94L60 79L83 88L88 100H12Z', fill: '#cc3437' });
    add('path', { d: 'M46 82L50 92L54 82', fill: 'none', stroke: '#f5f0e8', 'stroke-width': 2.2 });
    add('path', { d: 'M29 43Q29 21 50 20Q72 20 73 44L70 64Q65 78 50 80Q35 78 30 64Z', fill: '#d7a17e', stroke: ink, 'stroke-width': 1.8 });
    add('path', { d: 'M25 43Q22 25 39 19Q57 10 72 24L78 42L69 38L65 30L58 35L46 28L37 39Z', fill: '#14171c', stroke: ink, 'stroke-width': 2 });
    add('path', { d: 'M27 34Q43 27 61 31L74 36L73 42Q53 36 28 42Z', fill: '#eb3b42', stroke: ink, 'stroke-width': 1.5 });
    add('path', { d: 'M35 49L46 52M56 52L67 48', stroke: '#201b1a', 'stroke-width': 3, 'stroke-linecap': 'round' });
    add('ellipse', { cx: 41, cy: 56, rx: 2.5, ry: 3.6, fill: ink }); add('ellipse', { cx: 62, cy: 55, rx: 2.5, ry: 3.6, fill: ink });
    add('path', { d: 'M51 55L48 63L53 64', fill: 'none', stroke: '#a76b55', 'stroke-width': 1.7, 'stroke-linecap': 'round' });
    add('path', { d: 'M43 69Q52 74 62 66', fill: 'none', stroke: '#7e3a34', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
    add('path', { d: 'M82 24L74 39H83L75 53', fill: 'none', stroke: '#fff1aa', 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  }
  return s;
}

// ---------------------------------------------------------------------------------------------
// Game kit: notation, evaluation, live analysis, move ratings, and small UI builders.
// ---------------------------------------------------------------------------------------------
const E = __r("packages/engine/src/index.js");
const { pieceGroup, NAMES } = __r("apps/web/src/pieces.js");
const { chooseMove } = __r("packages/ai/src/index.js");
const { AIClient } = __r("apps/web/src/ai-client.js");
const MATE = 100000;

const RATINGS = {
  brilliant: { label: 'Brilliant', sym: '!!', color: '#1baca6', note: 'A strong sacrifice that works.' },
  great: { label: 'Great', sym: '!', color: '#5c8bb0', note: 'A critical move that keeps your edge.' },
  best: { label: 'Best', sym: '\u2605', color: '#96bc4b', note: 'The top move in the position.' },
  excellent: { label: 'Excellent', sym: '\u2713', color: '#7fb54a', note: 'Almost as good as the best.' },
  good: { label: 'Good', sym: '\u2713', color: '#9db38b', note: 'A reasonable move.' },
  book: { label: 'Book', sym: 'B', color: '#a88865', note: 'A normal opening move.' },
  inaccuracy: { label: 'Inaccuracy', sym: '?!', color: '#f7c631', note: 'A small slip.' },
  mistake: { label: 'Mistake', sym: '?', color: '#e58f2a', note: 'This gives up a lot.' },
  miss: { label: 'Miss', sym: '\u2715', color: '#ee6b5b', note: 'You missed a chance to win more.' },
  blunder: { label: 'Blunder', sym: '??', color: '#ca3431', note: 'A very costly error.' },
  forced: { label: 'Forced', sym: '\u2192', color: '#8a8a8a', note: 'Only one legal move.' },
  unknown: { label: 'Unknown', sym: '\u2026', color: '#7a7a7a', note: 'Not analyzed.' },
};
const RATING_ORDER = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'];
const LOUD = new Set(['brilliant', 'great', 'inaccuracy', 'mistake', 'miss', 'blunder']);

const clampCp = (cp) => Math.max(-3000, Math.min(3000, cp));
function winPct(cp) { if (cp >= 90000) return 100; if (cp <= -90000) return 0; return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clampCp(cp))) - 1); }
const cpWhite = (state, cp) => (state.sideToMove === 'w' ? cp : -cp);
function evalText(cpW) {
  if (cpW === null || cpW === undefined) return '';
  if (Math.abs(cpW) >= 90000) { const n = Math.max(1, Math.ceil((MATE - Math.abs(cpW)) / 2)); return (cpW > 0 ? 'M' : '-M') + n; }
  const v = cpW / 100; return (v > 0 ? '+' : '') + v.toFixed(1);
}
const accuracyOf = (wb, wa) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, wb - wa)) - 3.1669));

/* ---------------- small drawing helpers ---------------- */
function icon(doc, type, side, size = 20) {
  const s = svgEl(doc, 'svg', { viewBox: '0 0 100 100', width: size, height: size, class: 'icon', 'aria-hidden': 'true' }); s.appendChild(pieceGroup(doc, type, side)); return s;
}
function badge(doc, key, size = 18) {
  const r = RATINGS[key] || RATINGS.unknown; const s = svgEl(doc, 'svg', { viewBox: '0 0 40 40', width: size, height: size, class: 'rbadge', role: 'img', 'aria-label': r.label });
  s.appendChild(svgEl(doc, 'circle', { cx: 20, cy: 20, r: 19, fill: r.color })); const t = svgEl(doc, 'text', { x: 20, y: 27, 'text-anchor': 'middle', fill: '#fff', 'font-size': r.sym.length > 1 ? 20 : 24, 'font-weight': 900, 'font-family': 'Arial, sans-serif' }); t.textContent = r.sym; s.appendChild(t); return s;
}

/* ---------------- notation ---------------- */
const fileCh = (sq) => String.fromCharCode(97 + E.fileOf(sq)), rankCh = (sq) => String(E.rankOf(sq) + 1);
/** Short algebraic notation (Qf4, Nxe5, exd5, O-O). Special actions keep their clear forms. */
function shortNotation(st, m) {
  const long = E.toNotation(st, m); const suf = /[+#]$/.test(long) ? long.slice(-1) : '';
  const P = st.pieces, B = st.board, at = (sq) => (B[sq] >= 0 ? P[B[sq]] : null);
  if (m.kind === 'castle') return long;
  if (m.kind === 'move') {
    const p = at(m.from); if (!p) return long; const cap = !!m.enPassant || !!at(m.to); let dis = '';
    if (p.type !== 'P') {
      const others = E.legalMoves(st).filter((x) => x.kind === 'move' && x.to === m.to && x.from !== m.from && x.launchTo === m.launchTo && x.promo === m.promo && at(x.from) && at(x.from).type === p.type && at(x.from).side === p.side);
      if (others.length) { const sf = others.some((o) => E.fileOf(o.from) === E.fileOf(m.from)), sr = others.some((o) => E.rankOf(o.from) === E.rankOf(m.from)); dis = !sf ? fileCh(m.from) : !sr ? rankCh(m.from) : fileCh(m.from) + rankCh(m.from); }
    } else if (cap) dis = fileCh(m.from);
    let s = (p.type === 'P' ? '' : p.type) + dis + (cap ? 'x' : '') + E.sqName(m.to) + (m.enPassant ? ' e.p.' : '');
    if (m.launchTo !== undefined) s += '~' + (at(m.launchTo) ? 'x' : '') + E.sqName(m.launchTo);
    if (m.promo) s += '=' + m.promo; return s + suf;
  }
  if (m.kind === 'strike') return 'L' + (E.legalMoves(st).filter((x) => x.kind === 'strike' && x.target === m.target && x.from !== m.from).length ? fileCh(m.from) : '') + '*' + E.sqName(m.target) + suf;
  return long;
}
const entryNotation = (ctl, i, mode) => { const l = ctl.log[i]; if (!l) return ''; if (mode === 'long') return l.notation; if (!l._short) { try { l._short = shortNotation(ctl.states[i], l.move); } catch (e) { l._short = l.notation; } } return l._short; };
/** The piece type that moved (for the figurine icon). */
function movedType(ctl, i) { const l = ctl.log[i]; if (!l) return null; const m = l.move, st = ctl.states[i]; if (m.kind === 'move') { const id = st.board[m.from]; return id >= 0 ? st.pieces[id].type : null; } if (m.kind === 'strike') return 'L'; if (m.kind === 'swap') return 'H'; if (m.kind === 'load' || m.kind === 'unload') return 'J'; if (m.kind === 'castle') return 'K'; return null; }
/** from/to squares of a move, for drawing an arrow. */
function moveSquares(st, m) {
  const P = st.pieces;
  switch (m.kind) { case 'move': return { from: m.from, to: m.launchTo !== undefined ? m.launchTo : m.to }; case 'strike': return { from: m.from, to: m.target }; case 'swap': return { from: P[m.pope].sq, to: P[m.target].sq };
    case 'load': return m.by === 'piece' ? { from: P[m.passenger].sq, to: P[m.jug].sq } : { from: P[m.jug].sq, to: P[m.passenger].sq }; case 'unload': return { from: P[m.jug].sq, to: m.to };
    case 'castle': { const k = P[st.kingId[st.sideToMove]].sq; return { from: k, to: k + 2 * (m.wing === 'A' ? -1 : 1) }; } }
  return null;
}

/* ---------------- analysis ---------------- */
class Analyzer {
  constructor({ makeWorker, mobile = false, timeMs = 500, allowMain = false } = {}) {
    this.timeMs = timeMs; this.dead = false; this.cache = new Map();
    const fb = allowMain ? (state, o) => { const r = chooseMove(state, o); return { move: r.move, info: r.info, cands: r.candidates }; } : null;
    this.client = new AIClient(makeWorker || (() => { throw new Error('no worker'); }), { mobile, fallback: fb, graceMs: 8000 });
  }
  async eval(state) {
    const key = state.hash; if (this.cache.has(key)) return this.cache.get(key);
    const legal = E.legalMoves(state); let res;
    if (!legal.length) res = { cp: E.inCheck(state) ? -MATE : 0, terminal: true, legalN: 0, cands: [] };
    else if (E.getStatus(state, legal).kind === 'draw') res = { cp: 0, terminal: true, legalN: legal.length, cands: [] };
    else if (legal.length === 1) { const r2 = await this.eval(E.applyUnchecked(state, legal[0])); res = { cp: -r2.cp, best: legal[0], legalN: 1, cands: [] }; }
    else { const r = await this.client.search(state, { elo: 2100, seed: 1, timeMs: this.timeMs }); res = { cp: r.info.scoreCp, best: r.move, cands: r.cands || [], depth: r.info.depth, legalN: legal.length }; }
    if (!this.dead) this.cache.set(key, res); return res;
  }
  destroy() { this.dead = true; try { this.client.terminate(); } catch (e) { /* ignore */ } }
}
function isSacrifice(st, mv) {
  if (mv.kind !== 'move') return false; const p = st.pieces[st.board[mv.from]]; if (!p) return false; const val = E.PIECES[p.type].value; if (val < 300) return false;
  const dest = mv.launchTo !== undefined ? mv.launchTo : mv.to; const after = E.applyUnchecked(st, mv);
  const gained = ((after.last && after.last.captured) || []).reduce((a, c) => a + (E.PIECES[c.type].value || 0), 0);
  const hit = E.legalMoves(after).some((r) => (r.kind === 'move' && !r.enPassant && (r.to === dest || r.launchTo === dest)) || (r.kind === 'strike' && r.target === dest));
  return hit && (val - gained) >= 250;
}
/** Rate move i. ev0 = eval of the position before it, ev1 = eval after it. */
function classify(ctl, i, ev0, ev1, prevKey) {
  const s0 = ctl.states[i], mv = ctl.log[i].move; const cp0 = ev0.cp, cp1 = -ev1.cp; const wb = winPct(cp0), wa = winPct(cp1); const loss = Math.max(0, wb - wa);
  if (ev0.legalN === 1) return { key: 'forced', loss: 0, wb, wa, cp0, cp1 };
  const playedBest = ev0.best && E.moveKey(ev0.best) === E.moveKey(mv); let key;
  if (playedBest) key = 'best'; else if (loss <= 2) key = 'excellent'; else if (loss <= 5) key = 'good'; else if (loss <= 10) key = 'inaccuracy'; else if (loss <= 20) key = 'mistake'; else key = 'blunder';
  if ((key === 'inaccuracy' || key === 'mistake') && (prevKey === 'mistake' || prevKey === 'blunder') && loss >= 5) key = 'miss';
  if (key === 'best' || key === 'excellent') {
    const gap = ev0.cands && ev0.cands.length > 1 ? ev0.cands[0] - ev0.cands[1] : 0;
    let sac = false; try { sac = isSacrifice(s0, mv); } catch (e) { sac = false; }
    if (sac && loss <= 2 && wb <= 88 && wa >= 40) key = 'brilliant';
    else if (key === 'best' && gap >= 150 && wb > 15 && wb < 92) key = 'great';
  }
  if (i < 6 && loss <= 5 && key !== 'brilliant' && key !== 'great') key = 'book';
  return { key, loss, wb, wa, cp0, cp1 };
}

class Rater {
  constructor(ctl) { this.ctl = ctl; this.evals = new Map(); this.rcache = new Map(); }
  getEval(i) { const e = this.evals.get(i); const st = this.ctl.states[i]; return e && st && e.hash === st.hash ? e : null; }
  ratingAt(i) {
    const ctl = this.ctl; if (i < 0 || i >= ctl.log.length) return null; const e0 = this.getEval(i), e1 = this.getEval(i + 1); if (!e0 || !e1) return null;
    if (e0.failed || e1.failed) return { key: 'unknown', loss: 0, wb: 50, wa: 50 };
    const prev = i >= 1 ? this.ratingAt(i - 1) : null; const k = ctl.states[i].hash + '>' + ctl.states[i + 1].hash + '<' + (prev ? prev.key : '-'); if (this.rcache.has(k)) return this.rcache.get(k);
    const r = classify(ctl, i, e0, e1, prev ? prev.key : null); this.rcache.set(k, r); return r;
  }
  /** White-perspective centipawns for position i (or null). */
  cpAt(i) { const e = this.getEval(i); return e && !e.failed ? cpWhite(this.ctl.states[i], e.cp) : null; }
}
class LiveAnalysis extends Rater {
  constructor(ctx, ctl, { onUpdate, timeMs } = {}) {
    super(ctl); this.onUpdate = onUpdate || (() => {}); this.running = false; this.dead = false; this.failed = false; this.fails = 0;
    this.an = new Analyzer({ makeWorker: ctx.makeWorker, mobile: !!ctx.mobile, timeMs: timeMs || (ctx.mobile ? 300 : 450) });
    this.off = ctl.on(() => this.kick()); this.kick();
  }
  newestMissing() { for (let i = this.ctl.states.length - 1; i >= 0; i--) if (!this.getEval(i)) return i; return -1; }
  kick() { if (this.running || this.dead || this.failed) return; if (this.newestMissing() < 0) return; this.running = true; this.loop(); }
  async loop() {
    try {
      for (;;) {
        const i = this.newestMissing(); if (i < 0 || this.dead) break; const st = this.ctl.states[i]; let r;
        try { r = await this.an.eval(st); this.fails = 0; } catch (e) { if (this.dead) return; this.fails++; if (this.fails >= 2) { this.failed = true; this.onUpdate(); break; } continue; }
        if (this.dead) return; if (this.ctl.states[i] !== st) continue; this.evals.set(i, { ...r, hash: st.hash }); this.onUpdate();
      }
    } finally { this.running = false; }
    if (!this.dead && !this.failed) this.kick();
  }
  destroy() { this.dead = true; if (this.off) this.off(); this.an.destroy(); }
}
function createLive(ctx, ctl, opts) { return new LiveAnalysis(ctx, ctl, opts); }

/** Per-side accuracy and rating counts for a finished list of ratings. */
function summarize(ctl, ratingOf) {
  const out = { w: { acc: 0, n: 0, counts: {} }, b: { acc: 0, n: 0, counts: {} } };
  for (let i = 0; i < ctl.log.length; i++) { const r = ratingOf(i); const s = ctl.log[i].side; if (!r) continue; out[s].counts[r.key] = (out[s].counts[r.key] || 0) + 1; if (r.key !== 'forced') { out[s].acc += accuracyOf(r.wb, r.wa); out[s].n++; } }
  for (const s of ['w', 'b']) out[s].acc = out[s].n ? out[s].acc / out[s].n : 0;
  return out;
}

/* ---------------- UI builders ---------------- */
function buildEvalBar(h) {
  const white = h('div', { class: 'ev-w' }), lbl = h('div', { class: 'ev-lbl', text: '0.0' });
  const el = h('div', { class: 'evalbar', role: 'img', 'aria-label': 'Evaluation bar' }, white, lbl);
  return { el, update(cpW, flipped, pending) {
    const pct = cpW === null || cpW === undefined ? 50 : winPct(cpW); white.style.setProperty('height', pct.toFixed(1) + '%');
    el.className = 'evalbar' + (flipped ? ' flip' : '') + (cpW !== null && cpW !== undefined && cpW < 0 ? ' blk' : '') + (pending ? ' pending' : '');
    lbl.textContent = cpW === null || cpW === undefined ? '' : evalText(cpW); el.setAttribute('aria-label', 'Evaluation ' + (cpW === null || cpW === undefined ? 'not ready' : evalText(cpW)));
  } };
}
/** Two-column move table: number | White | Black. */
function buildMoveReader(h, doc, ctl, { notation = 'short', ratingAt = null, showRatings = true, current = 0, onJump }) {
  const wrap = h('div', { class: 'mr', role: 'table', 'aria-label': 'Moves' });
  wrap.appendChild(h('div', { class: 'mr-row mr-head', role: 'row' }, h('span', { class: 'mr-n', text: '#' }), h('span', { text: 'White' }), h('span', { text: 'Black' })));
  const cell = (i) => {
    if (i >= ctl.log.length) return h('span', { class: 'mr-c empty' });
    const type = movedType(ctl, i), side = ctl.log[i].side; let txt = entryNotation(ctl, i, notation); const fig = notation !== 'long' && type && txt.startsWith(type) && type !== 'P';
    if (fig) txt = txt.slice(1); const r = showRatings && ratingAt ? ratingAt(i) : null;
    return h('button', { class: 'mr-c' + (current === i + 1 ? ' cur' : ''), 'aria-label': (side === 'w' ? 'White ' : 'Black ') + entryNotation(ctl, i, 'long') + (r ? ', ' + RATINGS[r.key].label : ''), 'aria-current': current === i + 1 ? 'true' : null, on: { click: () => onJump(i + 1) } }, fig ? icon(doc, type, side, 18) : null, h('span', { class: 'mr-t', text: txt }), r && r.key !== 'unknown' ? badge(doc, r.key, 16) : null);
  };
  for (let i = 0; i < ctl.log.length; i += 2) wrap.appendChild(h('div', { class: 'mr-row', role: 'row' }, h('span', { class: 'mr-n', text: String(Math.floor(i / 2) + 1) + '.' }), cell(i), cell(i + 1)));
  return wrap;
}
function coachLine(coach, key, seed = 0) { const arr = (coach.lines[key] || coach.lines.unknown); return arr[Math.abs(seed) % arr.length]; }
function coachSummaryLine(coach, acc) { return acc >= 85 ? coach.say.hi : acc >= 65 ? coach.say.mid : coach.say.low; }
function coachMoveIndex(log, end, { mode, humanSide } = {}) {
  for (let i = Math.min(end, log.length) - 1; i >= 0; i--) {
    const entry = log[i];
    if ((mode === 'ai' || mode === 'coop') && entry.fromAi) continue;
    if (humanSide && entry.side !== humanSide) continue;
    return i;
  }
  return -1;
}

const PROFILE_KEY = 'cp.profile';
function getLocalProfile(store) {
  const saved = store.get(PROFILE_KEY, null), stats = saved && saved.stats && typeof saved.stats === 'object' ? saved.stats : {};
  return { version: 1, name: typeof (saved && saved.name) === 'string' && saved.name.trim() ? saved.name.trim().slice(0, 24) : 'Guest', rating: Number.isFinite(saved && saved.rating) ? Math.max(100, Math.min(3000, Math.round(saved.rating))) : 1000,
    stats: { games: Number(stats.games) || 0, wins: Number(stats.wins) || 0, draws: Number(stats.draws) || 0, losses: Number(stats.losses) || 0 }, history: Array.isArray(saved && saved.history) ? saved.history : [] };
}
function saveLocalProfile(store, updates = {}) {
  const current = getLocalProfile(store), name = typeof updates.name === 'string' ? updates.name.trim().slice(0, 24) || 'Guest' : current.name;
  const next = { ...current, name };
  store.set(PROFILE_KEY, next);
  return next;
}
function recordLocalResult(store, { gameId, humanSide, result, opponentElo = 1000 }) {
  if (!gameId || (humanSide !== 'w' && humanSide !== 'b') || !result) return null;
  const profile = getLocalProfile(store);
  if (profile.history.some((g) => g.id === gameId)) return profile;
  const score = result.winner ? (result.winner === humanSide ? 1 : 0) : 0.5;
  const expected = 1 / (1 + Math.pow(10, ((Number(opponentElo) || 1000) - profile.rating) / 400));
  const delta = Math.round(24 * (score - expected)), outcome = score === 1 ? 'Win' : score === 0.5 ? 'Draw' : 'Loss';
  const stats = { ...profile.stats, games: profile.stats.games + 1, wins: profile.stats.wins + (score === 1 ? 1 : 0), draws: profile.stats.draws + (score === 0.5 ? 1 : 0), losses: profile.stats.losses + (score === 0 ? 1 : 0) };
  const history = [{ id: String(gameId), outcome, opponent: 'Computer', opponentElo: Math.round(Number(opponentElo) || 1000), delta, at: Date.now() }, ...profile.history].slice(0, 100);
  const next = { ...profile, rating: Math.max(100, Math.min(3000, profile.rating + delta)), stats, history };
  store.set(PROFILE_KEY, next);
  return next;
}
return Object.assign({}, { RATINGS, RATING_ORDER, LOUD, COACHES, coachById, coachAvatar, winPct, cpWhite, evalText, accuracyOf, icon, badge, shortNotation, entryNotation, movedType, moveSquares, Analyzer, Rater, LiveAnalysis, createLive, classify, summarize, buildEvalBar, buildMoveReader, coachLine, coachSummaryLine, coachMoveIndex, getLocalProfile, saveLocalProfile, recordLocalResult, MATE });

  };
}
