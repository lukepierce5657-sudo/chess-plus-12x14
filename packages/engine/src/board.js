export function register(defs, __r) {
  defs["packages/engine/src/board.js"] = function () {
// Board geometry: 12 files (a-l) x 14 ranks, padded mailbox (stride 16, 2 border columns, 4 border rows).
const FILES = 12, RANKS = 14, STRIDE = 16, BORDER_ROWS = 4, BORDER_COLS = 2;
const BOARD_SIZE = STRIDE * (RANKS + 2 * BORDER_ROWS);
const EMPTY = -1, SENTINEL = -2;
const sqOf = (f, r) => (r + BORDER_ROWS) * STRIDE + f + BORDER_COLS;
const fileOf = (s) => (s & 15) - BORDER_COLS;
const rankOf = (s) => (s >> 4) - BORDER_ROWS;
const sqName = (s) => String.fromCharCode(97 + fileOf(s)) + (rankOf(s) + 1);
function sqFromName(n) {
  if (typeof n !== 'string' || !/^[a-l]([1-9]|1[0-4])$/.test(n)) return -1;
  return sqOf(n.charCodeAt(0) - 97, parseInt(n.slice(1), 10) - 1);
}
const N = 16, S = -16, E = 1, W = -1, NE = 17, NW = 15, SE = -15, SW = -17;
const ORTH = [N, S, E, W], DIAG = [NE, NW, SE, SW], ALL8 = [N, S, E, W, NE, NW, SE, SW];
const KNIGHT = [33, 31, -31, -33, 18, 14, -14, -18];
const KNIGHT_LEG = { 33: 16, 31: 16, '-31': -16, '-33': -16, 18: 1, 14: -1, '-14': 1, '-18': -1 };
const adjacent = (a, b) => { const d = Math.abs(a - b); return d === 1 || d === 15 || d === 16 || d === 17; };
const startRank = (side) => (side === 'w' ? 2 : 11);   // zero-based: rank 3 / rank 12
const promoRank = (side) => (side === 'w' ? 13 : 0);   // rank 14 / rank 1
const fwdOf = (side) => (side === 'w' ? N : S);
const opp = (side) => (side === 'w' ? 'b' : 'w');
function freshBoard() {
  const b = new Int16Array(BOARD_SIZE).fill(SENTINEL);
  for (let r = 0; r < RANKS; r++) for (let f = 0; f < FILES; f++) b[sqOf(f, r)] = EMPTY;
  return b;
}

return Object.assign({}, { "sqFromName": sqFromName, "freshBoard": freshBoard, "FILES": FILES, "RANKS": RANKS, "STRIDE": STRIDE, "BORDER_ROWS": BORDER_ROWS, "BORDER_COLS": BORDER_COLS, "BOARD_SIZE": BOARD_SIZE, "EMPTY": EMPTY, "SENTINEL": SENTINEL, "sqOf": sqOf, "fileOf": fileOf, "rankOf": rankOf, "sqName": sqName, "N": N, "S": S, "E": E, "W": W, "NE": NE, "NW": NW, "SE": SE, "SW": SW, "ORTH": ORTH, "DIAG": DIAG, "ALL8": ALL8, "KNIGHT": KNIGHT, "KNIGHT_LEG": KNIGHT_LEG, "adjacent": adjacent, "startRank": startRank, "promoRank": promoRank, "fwdOf": fwdOf, "opp": opp });
  };
}
