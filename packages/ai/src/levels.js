export function register(defs, __r) {
  defs["packages/ai/src/levels.js"] = function () {
// Section 8.4 anchor tiers. Parameters between anchors are interpolated (depth rounded, time geometric).
const TIERS = [
  { elo: 100, name: 'Novice', depth: 1, ms: 50, q: 0, noise: 400, randomP: 0.5, K: 1, T: 0, blunder: 0, awStrike: 0, awSwap: 0, special: 0.3 },
  { elo: 300, name: 'Beginner', depth: 1, ms: 100, q: 0, noise: 300, randomP: 0.25, K: 1, T: 0, blunder: 0, awStrike: 0, awSwap: 0, special: 0.5 },
  { elo: 500, name: 'Casual', depth: 2, ms: 150, q: 0, noise: 220, randomP: 0, K: 6, T: 150, blunder: 0, awStrike: 0.25, awSwap: 0.1, special: 0.8 },
  { elo: 800, name: 'Improver', depth: 3, ms: 250, q: 2, noise: 220, randomP: 0, K: 5, T: 140, blunder: 0.22, awStrike: 0.4, awSwap: 0.2, special: 1 },
  { elo: 1100, name: 'Intermediate', depth: 4, ms: 400, q: 4, noise: 130, randomP: 0, K: 4, T: 90, blunder: 0.13, awStrike: 0.8, awSwap: 0.5, special: 1 },
  { elo: 1400, name: 'Advanced', depth: 5, ms: 700, q: 6, noise: 60, randomP: 0, K: 3, T: 40, blunder: 0.04, awStrike: 0.95, awSwap: 0.95, special: 1 },
  { elo: 1700, name: 'Expert', depth: 6, ms: 1000, q: 8, noise: 30, randomP: 0, K: 2, T: 20, blunder: 0.015, awStrike: 1, awSwap: 1, special: 1 },
  { elo: 1900, name: 'Master', depth: 7, ms: 2000, q: 8, noise: 12, randomP: 0, K: 1, T: 0, blunder: 0.005, awStrike: 1, awSwap: 1, special: 1 },
  { elo: 2100, name: 'Full strength', depth: 12, ms: 3000, q: 10, noise: 3, randomP: 0, K: 1, T: 0, blunder: 0, awStrike: 1, awSwap: 1, special: 1, variety: true },
];
const clampElo = (e) => Math.max(100, Math.min(2100, Math.round((Number(e) || 1100) / 50) * 50));
function tierName(elo) { let n = TIERS[0].name; for (const t of TIERS) if (elo >= t.elo) n = t.name; return n; }
function levelParams(eloIn) {
  const elo = clampElo(eloIn); let i = 0;
  while (i < TIERS.length - 2 && elo >= TIERS[i + 1].elo) i++;
  const a = TIERS[i], b = TIERS[i + 1], f = Math.max(0, Math.min(1, (elo - a.elo) / (b.elo - a.elo)));
  const lin = (k) => a[k] + (b[k] - a[k]) * f;
  return { elo, name: tierName(elo), depth: Math.round(lin('depth')), ms: Math.round(a.ms * Math.pow(b.ms / a.ms, f)), q: Math.round(lin('q')),
    noise: lin('noise'), randomP: lin('randomP'), K: Math.max(1, Math.round(lin('K'))), T: lin('T'), blunder: lin('blunder'),
    awStrike: lin('awStrike'), awSwap: lin('awSwap'), special: lin('special'), variety: elo >= 2100 };
}

return Object.assign({}, { "tierName": tierName, "levelParams": levelParams, "TIERS": TIERS, "clampElo": clampElo });
  };
}
