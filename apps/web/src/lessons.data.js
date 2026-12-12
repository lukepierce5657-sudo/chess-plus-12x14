export function register(defs) {
  defs["apps/web/src/lessons.json"] = () => ({ default: [
 {
  "id": "move-king",
  "group": "piece",
  "piece": "K",
  "title": "The King",
  "intro": "The King steps one square in any direction. Move it to e5.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3K8/12/12/12 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "e5"
  },
  "allowedMoves": [
   "Kd4-e5"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": []
 },
 {
  "id": "move-queen",
  "group": "piece",
  "piece": "Q",
  "title": "The Queen",
  "intro": "The Queen slides any distance in 8 directions. Slide it to g7.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3Q8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "g7"
  },
  "allowedMoves": [
   "Qd4-g7"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": []
 },
 {
  "id": "move-rook",
  "group": "piece",
  "piece": "R",
  "title": "The Rook",
  "intro": "The Rook slides along ranks and files. Slide it to d9.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3R8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "d9"
  },
  "allowedMoves": [
   "Rd4-d9"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": []
 },
 {
  "id": "move-bishop",
  "group": "piece",
  "piece": "B",
  "title": "The Bishop",
  "intro": "The Bishop slides diagonally. Go to g7.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3B8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "g7"
  },
  "allowedMoves": [
   "Bd4-g7"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": []
 },
 {
  "id": "move-knight",
  "group": "piece",
  "piece": "N",
  "title": "The Knight",
  "intro": "The Knight jumps in an L. Jump to e6.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3N8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "e6"
  },
  "allowedMoves": [
   "Nd4-e6"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": []
 },
 {
  "id": "move-pawn",
  "group": "piece",
  "piece": "P",
  "title": "The Pawn",
  "intro": "Pawns capture one square diagonally forward. Capture on e6.",
  "position": "11k/12/12/12/12/12/12/12/4p7/3P8/12/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "e6"
  },
  "allowedMoves": [
   "d5xe6"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": [
   "R1"
  ]
 },
 {
  "id": "move-wall",
  "group": "piece",
  "piece": "W",
  "title": "The Brick Wall",
  "intro": "The Brick Wall slides like a Rook but never captures. Slide it to d9.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3W8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "d9"
  },
  "allowedMoves": [
   "Wd4-d9"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": [
   "R10"
  ]
 },
 {
  "id": "move-pope",
  "group": "piece",
  "piece": "H",
  "title": "The Pope",
  "intro": "The Pope moves like a Bishop. Go to g7.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3H8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "g7"
  },
  "allowedMoves": [
   "Hd4-g7"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": [
   "R8"
  ]
 },
 {
  "id": "move-assassin",
  "group": "piece",
  "piece": "A",
  "title": "The Assassin",
  "intro": "The Assassin steps one square in any direction. Step to e5.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3A8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "e5"
  },
  "allowedMoves": [
   "Ad4-e5"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": [
   "R6"
  ]
 },
 {
  "id": "move-juggernaut",
  "group": "piece",
  "piece": "J",
  "title": "The Juggernaut",
  "intro": "An empty Juggernaut slides like a Rook. Slide to d10.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3J8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "d10"
  },
  "allowedMoves": [
   "Jd4-d10"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": [
   "R7"
  ]
 },
 {
  "id": "move-ballista",
  "group": "piece",
  "piece": "L",
  "title": "The Ballista step",
  "intro": "The Ballista steps one square straight (not diagonally). Step to d5.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3L8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "d5"
  },
  "allowedMoves": [
   "Ld4-d5"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": [
   "R5"
  ]
 },
 {
  "id": "move-scout",
  "group": "piece",
  "piece": "S",
  "title": "The Scout",
  "intro": "The Scout moves 1 or 2 squares diagonally. Go two squares to f6.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3S8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "f6"
  },
  "allowedMoves": [
   "Sd4-f6"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": [
   "R3"
  ]
 },
 {
  "id": "move-vanguard",
  "group": "piece",
  "piece": "V",
  "title": "The Vanguard Knight",
  "intro": "It jumps like a Knight, and can also step one square straight forward. Step to d5.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3V8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "d5"
  },
  "allowedMoves": [
   "Vd4-d5"
  ],
  "hints": [
   "Select the piece, then tap a highlighted square."
  ],
  "success": "Nicely done.",
  "rules": [
   "R11"
  ]
 },
 {
  "id": "pawn-three-step",
  "group": "mechanic",
  "title": "Pawn opening: 1, 2 or 3 squares",
  "intro": "From its starting rank (rank 3 for White) a Pawn may advance 1, 2 or 3 squares. Advance the d-Pawn three squares.",
  "position": "11k/12/12/12/12/12/12/12/12/12/12/3P8/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "d6"
  },
  "allowedMoves": [
   "d3-d6"
  ],
  "hints": [
   "The squares it passes over must be empty.",
   "Tap d6."
  ],
  "success": "Three squares in one go.",
  "rules": [
   "R1"
  ]
 },
 {
  "id": "en-passant-3",
  "group": "mechanic",
  "title": "En passant after a 3-square advance",
  "intro": "White just advanced d3 to d6, passing d4 and d5. Your Pawn on c5 may capture it by landing on d4.",
  "position": "11k/12/12/12/12/12/12/12/3P8/2p9/12/12/12/K11 b - d4,d5:d6 0 1 -",
  "side": "b",
  "goal": {
   "type": "capture",
   "square": "d4"
  },
  "allowedMoves": [
   "c5-d4e.p."
  ],
  "hints": [
   "Move the c5 Pawn diagonally forward to the empty square d4.",
   "You can only do this right now."
  ],
  "success": "En passant! The Pawn on d6 is removed.",
  "rules": [
   "R2"
  ]
 },
 {
  "id": "castling",
  "group": "mechanic",
  "title": "Castling on 12 files",
  "intro": "The King moves 2 squares toward a Rook and the Rook lands beside it. Castle toward the l-file Rook.",
  "position": "11k/12/12/12/12/12/12/12/12/12/12/12/12/6K4R w L - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "i1"
  },
  "allowedMoves": [
   "O-O"
  ],
  "hints": [
   "Select the King and tap i1."
  ],
  "success": "Castled: King on i1, Rook on h1.",
  "rules": [
   "R9",
   "R13"
  ]
 },
 {
  "id": "promotion",
  "group": "mechanic",
  "title": "Promotion",
  "intro": "A Pawn reaching the far rank promotes to a Queen, Rook, Bishop, Knight, Assassin, Ballista or Scout. Promote to a Queen.",
  "position": "11k/3P8/12/12/12/12/12/12/12/12/12/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "promote"
  },
  "allowedMoves": [
   "d13-d14=Q+"
  ],
  "hints": [
   "Step to d14, then pick a piece."
  ],
  "success": "A new Queen.",
  "rules": [
   "R12"
  ]
 },
 {
  "id": "wall-invincible",
  "group": "mechanic",
  "title": "Brick Walls cannot be captured",
  "intro": "You are Black. Your Rook cannot take the White Wall on d5. Slide it down to d6, right beside the Wall.",
  "position": "11k/12/12/12/12/3r8/12/12/12/3W8/12/12/12/K11 b - - 0 1 -",
  "side": "b",
  "goal": {
   "type": "moveTo",
   "square": "d6"
  },
  "allowedMoves": [
   "Rd9-d6"
  ],
  "hints": [
   "The Wall is not offered as a capture."
  ],
  "success": "The Wall stands firm.",
  "rules": [
   "R10"
  ]
 },
 {
  "id": "wall-anti-griefing",
  "group": "mechanic",
  "title": "Walls keep away from the King",
  "intro": "A Wall may not move next to the enemy King. Slide the Wall to e7. Notice f7, g7 and h7 are not offered.",
  "position": "12/12/12/12/12/12/6k5/3W8/12/12/12/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "e7"
  },
  "allowedMoves": [
   "Wd7-e7"
  ],
  "hints": [
   "Squares beside the enemy King are blocked."
  ],
  "success": "Also remember: the same Wall cannot move two turns in a row.",
  "rules": [
   "R10"
  ]
 },
 {
  "id": "pope-swap",
  "group": "mechanic",
  "title": "Pope Miracle Swap",
  "intro": "Once per game a Pope can swap with a friendly piece it can see. Select the Pope, tap Swap, then pick the Rook.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3H2R5/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "swap"
  },
  "allowedMoves": [
   "Hd4<>Rg4"
  ],
  "hints": [
   "Tap the Swap toggle, then the Rook on g4."
  ],
  "success": "The Pope and Rook traded places.",
  "rules": [
   "R8"
  ]
 },
 {
  "id": "pope-single-use",
  "group": "edge",
  "title": "A Pope swaps only once",
  "intro": "This Pope already used its swap, so the Swap toggle is off. Move the Rook instead.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3H'2R5/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "g8"
  },
  "allowedMoves": [
   "Rg4-g8"
  ],
  "hints": [
   "Select the Pope: swap targets are not offered."
  ],
  "success": "Right: one swap per Pope per game.",
  "rules": [
   "R8"
  ]
 },
 {
  "id": "assassin-leap",
  "group": "mechanic",
  "title": "Assassin Pawn-Leap",
  "intro": "The Assassin can leap over an adjacent Pawn and capture beyond it. Capture the Rook on d6.",
  "position": "11k/12/12/12/12/12/12/12/3r8/3p8/3A8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "capture",
   "square": "d6"
  },
  "allowedMoves": [
   "Ad4xd6"
  ],
  "hints": [
   "The Pawn on d5 is not captured."
  ],
  "success": "Leaped and captured.",
  "rules": [
   "R6"
  ]
 },
 {
  "id": "jug-load",
  "group": "mechanic",
  "title": "Juggernaut: loading",
  "intro": "An empty Juggernaut can slide onto a friendly piece to pick it up. Load the Queen.",
  "position": "11k/12/12/12/12/12/3Q8/12/12/12/3J8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "load"
  },
  "allowedMoves": [
   "Jd4^Qd8"
  ],
  "hints": [
   "Look for the box icon on the Queen."
  ],
  "success": "The Queen is aboard.",
  "rules": [
   "R7"
  ]
 },
 {
  "id": "jug-unload",
  "group": "mechanic",
  "title": "Juggernaut: carry and unload",
  "intro": "A loaded Juggernaut steps like a King. Unloading costs a full turn. Unload the Rook onto e5.",
  "position": "11k/12/12/12/12/12/12/12/12/12/3J(R)8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "unload"
  },
  "allowedMoves": [
   "Jd4ve5"
  ],
  "hints": [
   "Select the Juggernaut, tap Unload, pick e5."
  ],
  "success": "The Rook is dropped beside the Juggernaut.",
  "rules": [
   "R7"
  ]
 },
 {
  "id": "jug-captured",
  "group": "edge",
  "title": "What if a loaded Juggernaut is captured?",
  "intro": "You are Black. Capture the loaded Juggernaut on d4 and watch both pieces vanish.",
  "position": "11k/12/12/12/12/12/3r8/12/12/12/3J(Q)8/12/12/K11 b - - 0 1 -",
  "side": "b",
  "goal": {
   "type": "capture",
   "square": "d4"
  },
  "allowedMoves": [
   "Rd8xd4"
  ],
  "hints": [
   "Slide the Rook down the file."
  ],
  "success": "Juggernaut and passenger both captured.",
  "rules": [
   "R7"
  ]
 },
 {
  "id": "ballista-strike",
  "group": "mechanic",
  "title": "Firing a Ballista",
  "intro": "A Ballista strikes a piece exactly 3 squares away without moving. Fire at the Pawn on d7.",
  "position": "11k/12/12/12/12/12/12/3p8/12/12/L1P9/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "capture",
   "square": "d7"
  },
  "allowedMoves": [
   "La4*d7"
  ],
  "hints": [
   "The target must be exactly 3 squares away.",
   "Pieces in between do not block the shot."
  ],
  "success": "Strike! The Ballista fires without moving.",
  "rules": [
   "R5"
  ]
 },
 {
  "id": "wall-blocks-strike",
  "group": "edge",
  "title": "A Brick Wall blocks a strike",
  "intro": "The Wall on d5 blocks the shot at d7. Fire at the open target on g7 instead.",
  "position": "11k/12/12/12/12/12/12/3p2p5/12/3W8/3L8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "capture",
   "square": "g7"
  },
  "allowedMoves": [
   "Ld4*g7"
  ],
  "hints": [
   "Only g7 is offered as a target."
  ],
  "success": "Walls block shots; other pieces do not.",
  "rules": [
   "R5",
   "R10"
  ]
 },
 {
  "id": "catapult",
  "group": "mechanic",
  "title": "Catapult launch",
  "intro": "Land the Bishop on d4 beside your Ballista, then launch it two squares to capture the Queen on f6.",
  "position": "11k/12/12/12/12/12/12/12/5q6/4L7/12/12/1B10/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "capture",
   "square": "f6"
  },
  "allowedMoves": [
   "Bb2-d4~xf6"
  ],
  "hints": [
   "Tap d4, then choose Launch."
  ],
  "success": "Launched and captured.",
  "rules": [
   "R4"
  ]
 },
 {
  "id": "scout-leap",
  "group": "mechanic",
  "title": "Scout leap",
  "intro": "A Scout can leap over one piece, even a Wall. Leap over the Wall to g6.",
  "position": "11k/12/12/12/12/12/12/12/12/5W6/4S7/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "g6"
  },
  "allowedMoves": [
   "Se4-g6"
  ],
  "hints": [
   "Two squares diagonally."
  ],
  "success": "The Wall was not captured.",
  "rules": [
   "R3"
  ]
 },
 {
  "id": "vanguard-step",
  "group": "mechanic",
  "title": "Vanguard step",
  "intro": "The Vanguard Knight can step straight forward, but cannot capture that way. Step to d5.",
  "position": "11k/12/12/12/12/12/12/12/3r8/12/3V8/12/12/K11 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "moveTo",
   "square": "d5"
  },
  "allowedMoves": [
   "Vd4-d5"
  ],
  "hints": [
   "One square forward."
  ],
  "success": "A quiet step forward.",
  "rules": [
   "R11"
  ]
 },
 {
  "id": "stalemate-draw",
  "group": "edge",
  "title": "Stalemate is a draw",
  "intro": "Black has only a King and no legal move. Playing Qb12 here would not win: it is stalemate, a draw. Try it and see.",
  "position": "k11/12/2K9/12/12/12/12/12/12/1Q10/12/12/12/12 w - - 0 1 -",
  "side": "w",
  "goal": {
   "type": "stalemate"
  },
  "allowedMoves": [
   "Qb5-b12"
  ],
  "hints": [
   "Slide the Queen up the b-file to b12."
  ],
  "success": "Stalemate: the game is drawn. Look for checkmate instead.",
  "rules": [
   "R14"
  ]
 }
] });
}
