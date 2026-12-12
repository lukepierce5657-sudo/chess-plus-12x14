# Chess+

Chess+ is a Vite app with the original rules engine, AI search, board UI, an interactive Academy, bots, practice studio, arena, feedback and online-room client split into source modules. Stockfish is the sole game reviewer; the app uses the 2010-2020 Stockfish icon by Klein Maetschke from Wikimedia Commons, licensed under GPL-3.0. Attribution and the license text are included in `public/`.

## Run locally

Requires Node.js 18+.

```powershell
npm install
npm run dev
```

Run `npm run build` for a static production build, `npm run build:standalone` for a self-contained HTML file at `dist/Chess-Plus-download.html`, `npm test` for focused regressions, and `npm run preview` to serve it locally. `npm run simulate` runs 1,000 deterministic, bounded Chess+ self-play games across four strength pairings. Ply-capped games are excluded from the observed win rate; if no games finish naturally, no strength estimate is reported. Online rooms still require the separate Node WebSocket server; all local game modes work without it.

## Project layout

- `apps/web/src/` — app UI, guide, game controller, themes, and extras.
- `packages/engine/src/` — shared Chess+ rules engine.
- `packages/ai/src/` — search, evaluation and estimated-Elo tiers.
- `public/worker.js` — browser AI worker bundle, kept separate from the UI thread.
- `public/stockfish-icon.png` — Stockfish image with attribution and GPL-3.0 license alongside it.
- `src/main.js` — Vite entry that registers the original modules.

The local profile and practice ratings are stored only in this browser. They are not global, federation, or human-calibrated ratings. The Chess+ engine uses original search/evaluation code; it is not the Stockfish engine and does not include Stockfish source.

Game settings include three hint-reveal levels, an adjustable computer reply delay, scalable board labels, and a color-blind-safe theme with ring-shaped highlights. Game review can turn the engine's strongest alternative into a replayable practice position.
## Downloads

- [Standalone HTML](downloads/Chess-Plus-download.html) � self-contained; open it in a modern browser.
- [Vite source ZIP](downloads/chess-plus-vite-accessible.zip) � source bundle with the Stockfish icon attribution and GPL-3.0 license.

