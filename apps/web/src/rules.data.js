export function register(defs) {
  defs["apps/web/src/rules.json"] = () => ({ default: {
 "R1": {
  "title": "Pawn starting rank",
  "text": [
   "Any Pawn standing on its own starting rank (rank 3 for White, rank 12 for Black) may advance 1, 2 or 3 squares, however it got there.",
   "A Pawn never moves sideways or backward and captures only diagonally forward."
  ]
 },
 "R2": {
  "title": "En passant",
  "text": [
   "After a Pawn advances 2 or 3 squares, an enemy Pawn may capture it on the very next turn by moving diagonally forward onto any square it passed over.",
   "The advanced Pawn is removed. The right expires if unused.",
   "A 1-step advance, a catapulted Pawn, a swapped Pawn or an unloaded Pawn never creates an en passant target."
  ]
 },
 "R3": {
  "title": "Scout",
  "text": [
   "A Scout moves 1 or 2 squares diagonally. On a 2-step it may leap over any single piece, including a Brick Wall, and never captures it.",
   "It may capture on its landing square, but may not land on a friendly piece or a Brick Wall."
  ]
 },
 "R4": {
  "title": "Catapult",
  "text": [
   "When a piece (not a King or Brick Wall) ends a normal move beside one of your Ballistas, it may be launched exactly 2 squares further in the direction it just moved, jumping the middle square.",
   "The landing square must be empty or hold an enemy piece, which is captured. One launch per turn, and a launched piece cannot launch again.",
   "Castling, swaps, loading, unloading and strikes never trigger a launch."
  ]
 },
 "R5": {
  "title": "Ballista strike and step",
  "text": [
   "A Ballista steps 1 square straight (it may capture by stepping).",
   "Or it strikes an enemy piece exactly 3 squares away in any of 8 directions without moving. Pieces in between do not block the shot, but a Brick Wall on either middle square does.",
   "A strike on a loaded Juggernaut removes the Juggernaut and its passenger."
  ]
 },
 "R6": {
  "title": "Assassin",
  "text": [
   "An Assassin steps or captures to any of the 8 adjacent squares.",
   "Pawn-Leap: if the adjacent square holds a Pawn (either color), it may land on the square directly beyond if that is empty or holds an enemy piece. The leaped Pawn is never captured."
  ]
 },
 "R7": {
  "title": "Juggernaut",
  "text": [
   "An empty Juggernaut slides like a Rook. Loaded, it steps or captures 1 square in any direction.",
   "It loads a friendly piece either by sliding onto it or by that piece moving onto it. It never carries a King, Brick Wall or another Juggernaut.",
   "Unloading costs a full turn: the passenger lands on an empty adjacent square.",
   "Capturing a loaded Juggernaut removes its passenger too. A passenger keeps its own state."
  ]
 },
 "R8": {
  "title": "Pope Miracle Swap",
  "text": [
   "Once per Pope per game, a Pope may swap places with a friendly non-King piece on one of its 8 lines with nothing in between.",
   "A loaded Juggernaut swaps together with its passenger. The swap is not a capture and triggers no launch.",
   "A swapped Brick Wall may not end beside the enemy King, and the swap counts as moving that Wall."
  ]
 },
 "R9": {
  "title": "Attacks and check",
  "text": [
   "A square is attacked if an enemy action could capture a piece standing there. This includes Pawn diagonals, jumps, slides, Assassin steps and leaps, Scout moves, Ballista steps and strikes, Juggernaut moves and catapult launches.",
   "Brick Walls attack nothing and never give check.",
   "A King may not castle out of, through or into an attacked square.",
   "Checkmate: in check with no legal turn, including when the only defenses are swaps, unloads or launches."
  ]
 },
 "R10": {
  "title": "Brick Wall",
  "text": [
   "A Brick Wall is an impassable, uncapturable obstacle. Sliders and strikes cannot pass it; jumpers can.",
   "It may not move or be swapped onto a square next to the enemy King.",
   "A Wall that moved or was swapped on your previous turn may not move or be swapped this turn.",
   "It can never be carried, catapulted, captured or promoted to."
  ]
 },
 "R11": {
  "title": "Vanguard Knight",
  "text": [
   "A Vanguard Knight moves and captures like a Knight, and may step 1 square straight forward onto an empty square. The step cannot capture."
  ]
 },
 "R12": {
  "title": "Arrival and promotion",
  "text": [
   "A Pawn that ends any turn on its far rank (by a move, capture, launch, swap or unload) promotes immediately.",
   "Choose a Queen, Rook, Bishop, Knight, Assassin, Ballista or Scout. Promotions are not capped."
  ]
 },
 "R13": {
  "title": "Turn structure and legality",
  "text": [
   "A turn is exactly one of: a move or capture (optionally followed by one launch); castling; a Ballista strike; a Pope swap; a Juggernaut load or unload. You may not pass.",
   "A turn is legal only if your King is not in check afterward."
  ]
 },
 "R14": {
  "title": "Draws and endings",
  "text": [
   "Stalemate: not in check and no legal turn. Draw.",
   "Threefold repetition of the same full position (including Pope flags, Juggernaut cargo, Wall locks and castling rights). Draw.",
   "Fifty-move rule: 100 plies with no Pawn move, capture or promotion. Draw.",
   "Insufficient material: only King v King, or Kings and Brick Walls only. Draw."
  ]
 }
} });
}
