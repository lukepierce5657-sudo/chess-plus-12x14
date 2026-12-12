import { requireModule } from '../src/registry.js';

const E = requireModule('packages/engine/src/index.js');
const { chooseMove } = requireModule('packages/ai/src/index.js');
const { GameController } = requireModule('apps/web/src/controller.js');
const totalGames = Math.max(1, Number(process.argv[2]) || 1000);
const maxPlies = 80;
const maxNodes = 100;
const timeMs = 20;
const pairings = [[300, 600], [900, 1100], [1400, 1650], [1800, 2100]];
const results = pairings.map(([lower, higher]) => ({ lower, higher, games: 0, lowerWins: 0, draws: 0, higherWins: 0, capped: 0, plies: 0 }));

for (let game = 0; game < totalGames; game++) {
  const bucket = Math.min(pairings.length - 1, Math.floor(game * pairings.length / totalGames));
  const tally = results[bucket], [lower, higher] = pairings[bucket];
  const lowerSide = game % 2 === 0 ? 'w' : 'b';
  const ctl = new GameController({ mode: 'pass', seed: (0xC0FFEE + game) >>> 0 });
  while (!ctl.over && ctl.log.length < maxPlies) {
    const side = ctl.state.sideToMove, elo = side === lowerSide ? lower : higher;
    const pick = chooseMove(ctl.state, { elo, seed: (0x9E3779B9 ^ (game * 131 + ctl.log.length)) >>> 0, timeMs, maxNodes });
    ctl.play(pick.move);
  }
  tally.games++;
  tally.plies += ctl.log.length;
  if (!ctl.over) { tally.capped++; continue; }
  const result = ctl.result || (() => { const status = ctl.status(); return status.winner ? { winner: status.winner } : { draw: true }; })();
  if (!result.winner) tally.draws++;
  else if (result.winner === lowerSide) tally.lowerWins++;
  else tally.higherWins++;
}

console.log(JSON.stringify({ engine: 'Chess+ original AI; no Stockfish', games: totalGames, settings: { maxPlies, maxNodes, timeMs, pairings }, results: results.map((r) => {
  const completed = r.games - r.capped;
  return { ...r, completed, averagePlies: Number((r.plies / r.games).toFixed(1)), lowerScore: completed ? Number(((r.lowerWins + r.draws / 2) / completed).toFixed(3)) : null };
}) }, null, 2));