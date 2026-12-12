import test from 'node:test';
import assert from 'node:assert/strict';
import { requireModule } from '../src/registry.js';

const E = requireModule('packages/engine/src/index.js');
const KIT = requireModule('apps/web/src/gamekit.js');
const UI = requireModule('apps/web/src/ui-lib.js');
const { GameController } = requireModule('apps/web/src/controller.js');

function sampleController() {
  const state = E.newGame(), legal = E.legalMoves(state);
  return { state, legal, ctl: { states: Array(8).fill(state), log: Array.from({ length: 7 }, () => ({ move: legal[0] })) } };
}

test('near-equal alternative is excellent, not best', () => {
  const { state, legal, ctl } = sampleController();
  const rated = KIT.classify(ctl, 6, { cp: 0, best: legal[1], cands: [120, 110], legalN: legal.length }, { cp: 0 });
  assert.equal(rated.key, 'excellent');
  assert.equal(KIT.RATINGS[rated.key].label, 'Excellent');
});

test('engine top choice remains best', () => {
  const { state, legal, ctl } = sampleController();
  const rated = KIT.classify(ctl, 6, { cp: 0, best: legal[0], cands: [120, 110], legalN: legal.length }, { cp: 0 });
  assert.equal(rated.key, 'best');
});

test('local bot rating records each finished game only once', () => {
  const values = new Map();
  const store = { get: (key, fallback) => values.has(key) ? values.get(key) : fallback, set: (key, value) => values.set(key, value) };
  const first = KIT.recordLocalResult(store, { gameId: 'test-1', humanSide: 'w', result: { winner: 'w' }, opponentElo: 1000 });
  const repeated = KIT.recordLocalResult(store, { gameId: 'test-1', humanSide: 'w', result: { winner: 'w' }, opponentElo: 1000 });
  assert.equal(first.stats.games, 1);
  assert.equal(first.stats.wins, 1);
  assert.equal(repeated.stats.games, 1);
});
test('Stockfish is the only available game reviewer', () => {
  assert.deepEqual(KIT.COACHES.map((reviewer) => reviewer.id), ['stockfish']);
});

test('review feedback follows the latest human move after an AI reply', () => {
  const log = [
    { side: 'w' },
    { side: 'b', fromAi: true },
    { side: 'w' },
    { side: 'b', fromAi: true },
  ];
  assert.equal(KIT.coachMoveIndex(log, 4, { mode: 'ai' }), 2);
  assert.equal(KIT.coachMoveIndex(log, 2, { mode: 'ai' }), 0);
  assert.equal(KIT.coachMoveIndex(log, 4, { mode: 'online', humanSide: 'w' }), 2);
});

test('accessibility settings default safely and clamp invalid saved values', () => {
  const defaults = UI.loadSettings({ get: (_key, fallback) => fallback });
  assert.equal(defaults.hintLevel, 'destination');
  assert.equal(defaults.aiDelayMs, 0);
  assert.equal(defaults.coordScale, 1);
  const saved = UI.loadSettings({ get: (_key, fallback) => ({ hintLevel: 'unknown', aiDelayMs: 9000, coordScale: 0.2 }) || fallback });
  assert.equal(saved.hintLevel, 'destination');
  assert.equal(saved.aiDelayMs, 2000);
  assert.equal(saved.coordScale, 0.8);
});

test('computer reply delay is honored even with fast AI enabled', async () => {
  const ctl = new GameController({ mode: 'ai', aiElo: 100, humanSides: ['b'], fastAI: true, aiDelayMs: 40 });
  const start = Date.now();
  await ctl.runAI({ search: async (state) => ({ move: E.legalMoves(state)[0] }) });
  assert.ok(Date.now() - start >= 30);
});
