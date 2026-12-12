export function register(defs, __r) {
  defs["apps/web/src/strings.js"] = function () {
// All user-visible strings live here (single resource file for future translation).
const STRINGS = {
  'app.title': 'Chess+', 'app.tagline': 'A 12×14 chess variant with seven custom pieces',
  'menu.ai': 'Play the computer', 'menu.pass': 'Pass and play', 'menu.coop': 'Co-op vs computer', 'menu.online': 'Play a friend online', 'menu.guide': 'Piece & rules guide', 'menu.themes': 'Colors and settings', 'menu.back': 'Back',
  'ai.level': 'Estimated Elo', 'ai.levelNote': 'Nominal scale set by self-play calibration. It does not match any human rating.', 'ai.color': 'Your color', 'ai.white': 'White', 'ai.black': 'Black', 'ai.random': 'Random', 'ai.start': 'New game',
  'ai.thinking': 'Computer is thinking…', 'ai.cancel': 'Cancel', 'ai.hint': 'Hint', 'ai.hintLabel': 'Engine hint',
  'game.undo': 'Undo', 'game.flip': 'Flip board', 'game.resign': 'Resign', 'game.offerDraw': 'Offer draw', 'game.newGame': 'New game', 'game.copyFen': 'Copy position text', 'game.download': 'Download moves', 'game.menu': 'Menu', 'game.threat': 'Threat map', 'game.coords': 'Coordinates', 'game.confirmMove': 'Confirm moves', 'game.autoFlip': 'Auto-flip each turn', 'game.passDevice': 'Pass the device',
  'game.swap': 'Swap', 'game.unload': 'Unload', 'game.launch': 'Launch?', 'game.skip': 'Skip', 'game.launchHere': 'Launch to', 'game.promote': 'Promote to', 'game.cancel': 'Cancel', 'game.help': '?',
  'game.review': 'Reviewing an earlier position', 'game.returnLive': 'Return to live game', 'game.whatHappened': 'What just happened?',
  'game.yourTurn': 'Your move', 'game.whiteToMove': 'White to move', 'game.blackToMove': 'Black to move', 'game.check': 'Check', 'game.checkmate': 'Checkmate', 'game.stalemate': 'Stalemate: draw', 'game.draw': 'Draw',
  'game.wins': '{side} wins', 'game.noMoves': 'This piece has no legal move right now.', 'game.pickSquare': 'Pick a highlighted square.',
  'panel.moves': 'Moves', 'panel.log': 'What happened', 'panel.status': 'Special pieces', 'panel.captured': 'Captured',
  'status.popeReady': 'Pope {sq}: swap ready', 'status.popeUsed': 'Pope {sq}: swap used', 'status.jugLoaded': 'Juggernaut {sq} carries {piece}', 'status.jugEmpty': 'Juggernaut {sq}: empty', 'status.wallLocked': 'Brick Wall {sq}: locked this turn', 'status.wallFree': 'Brick Wall {sq}: free',
  'castle.blocked': 'Castling is unavailable: pieces in the way on {squares}.', 'castle.rights': 'Castling is unavailable: the King or Rook has already moved.', 'castle.inCheck': 'Castling is unavailable: the King is in check.', 'castle.attacked': 'Castling is unavailable: the King would pass through or land on an attacked square.',
  'reason.NOT_YOUR_TURN': "It is not that side's turn.", 'reason.NO_PIECE': 'There is no piece on that square.',
  'reason.WALL_NEAR_KING': 'A Brick Wall cannot move next to the enemy King.', 'reason.WALL_LOCKED': 'This Brick Wall moved last turn and must wait one turn.', 'reason.WALL_UNCAPTURABLE': 'Brick Walls can never be captured.',
  'reason.SWAP_USED': 'This Pope has already used its Miracle Swap.', 'reason.LEAVES_KING_IN_CHECK': 'That would leave your King in check.', 'reason.FRIENDLY_OCCUPIED': 'A friendly piece is on that square.',
  'reason.PAWN_GEOMETRY': 'Pawns move straight forward and capture diagonally forward.', 'reason.NOT_A_LEGAL_MOVE_FOR_PIECE': 'That piece cannot move there.', 'reason.NOT_STARTED': 'The game has not started.', 'reason.SPECTATOR': 'Spectators cannot move.', 'reason.ILLEGAL_MOVE': 'That move is not legal.', 'reason.BAD_MOVE': 'That move could not be read.',
  'reason.learn': 'Learn why', 'rule.link': 'Rule {id}',
  'online.create': 'Create room', 'online.name': 'Display name', 'online.time': 'Time control', 'online.none': 'No clock', 'online.spectators': 'Allow spectators', 'online.link': 'Invite link', 'online.copy': 'Copy', 'online.share': 'Share', 'online.waiting': 'Waiting for your friend to join…', 'online.join': 'Join game', 'online.connected': 'Connected', 'online.disconnected': 'Opponent disconnected', 'online.claim': 'Claim win', 'online.rematch': 'Rematch (swap colors)', 'online.chat': 'Chat', 'online.send': 'Send', 'online.draw.offered': 'Opponent offers a draw', 'online.accept': 'Accept', 'online.decline': 'Decline', 'online.takeback': 'Request takeback', 'online.takeback.asked': 'Opponent asks to take back a move', 'online.reconnecting': 'Reconnecting…', 'online.noServer': 'Online play needs the Chess+ server. Open the app from the server address.', 'online.roomGone': 'This room does not exist or has expired.',
  'coop.open': 'Open: either teammate can move', 'coop.confirm': 'Propose and confirm: one proposes, the other confirms', 'coop.propose': 'Proposed move', 'coop.confirmBtn': 'Confirm', 'coop.reject': 'Reject', 'coop.mode': 'Team mode',
  'settings.theme': 'Theme', 'settings.preset': 'Presets', 'settings.custom': 'Custom colors', 'settings.duplicate': 'Duplicate and edit', 'settings.reset': 'Reset', 'settings.export': 'Export theme', 'settings.import': 'Import theme', 'settings.anim': 'Animation', 'settings.animOff': 'Off', 'settings.animFast': 'Fast', 'settings.animNormal': 'Normal', 'settings.sound': 'Sound', 'settings.volume': 'Volume', 'settings.pieceScale': 'Piece size', 'settings.highlight': 'Highlight style', 'settings.tips': 'Show tips', 'settings.contrast': 'Contrast checks', 'settings.contrastOk': 'All checks pass', 'settings.save': 'Save as new theme',
  'coach.pope': 'Your Pope can swap once. Select it, then tap Swap.', 'coach.ballista': 'A Ballista can strike a piece exactly 3 squares away. Look for the crosshair.', 'coach.launch': 'A piece that lands next to your Ballista can be launched 2 more squares. Tap Launch or Skip.', 'coach.jug': 'Pieces can climb into your empty Juggernaut, or it can scoop them up. Look for the box icon.', 'coach.dismiss': 'Got it',
  'guide.title': 'Piece & Rules Guide', 'guide.quick': 'Quick start', 'guide.pieces': 'Pieces', 'guide.mechanics': 'Mechanics', 'guide.lessons': 'Lessons', 'guide.edge': 'Can I…?', 'guide.rules': 'Full rules', 'guide.cheat': 'Cheat sheet', 'guide.practice': 'Practice board', 'guide.print': 'Print', 'guide.try': 'Try it', 'guide.hint': 'Hint', 'guide.reset': 'Reset', 'guide.watch': 'Watch', 'guide.done': 'Lesson complete', 'guide.next': 'Next lesson', 'guide.flags': 'Interaction flags', 'guide.watchOut': 'Watch out', 'guide.count': 'Per side',
  'flag.promo': 'Promotion target', 'flag.carry': 'Carried by Juggernaut', 'flag.catapult': 'Catapultable', 'flag.swap': 'Pope-swappable', 'flag.yes': 'Yes', 'flag.no': 'No',
  'a11y.board': 'Chess+ board, 12 files by 14 ranks. Use arrow keys to move, Enter to select.', 'a11y.empty': 'empty', 'a11y.moved': '{side} played {notation}', 'a11y.selected': 'Selected {piece} on {sq}', 'a11y.skip': 'Skip to board',
  'end.rematch': 'Play again', 'end.review': 'Review game', 'end.title': 'Game over', 'misc.close': 'Close', 'misc.ok': 'OK', 'misc.yes': 'Yes', 'misc.no': 'No',
};
const t = (key, vars = {}) => { let s = STRINGS[key]; if (s === undefined) return key; for (const [k, v] of Object.entries(vars)) s = s.replaceAll('{' + k + '}', String(v)); return s; };
const PIECE_TEXT = {
  K: { blurb: 'Steps 1 square in any direction.', watch: 'Castling needs a cleared lane: 5 or 6 files to the Rooks. Squares hit by Ballista shots and catapults count as attacked.' },
  Q: { blurb: 'Slides any distance in any of 8 directions.', watch: 'Strong, but a Ballista can hit it from exactly 3 squares away over other pieces.' },
  R: { blurb: 'Slides any distance along ranks and files.', watch: 'Brick Walls block its path like any piece, but cannot be captured.' },
  B: { blurb: 'Slides any distance diagonally.', watch: 'Stays on one color of square.' },
  N: { blurb: 'Jumps in an L shape over anything.', watch: 'Jumps over Brick Walls too.' },
  P: { blurb: 'Steps 1 forward; captures 1 diagonally forward. From its starting rank it may advance 1, 2 or 3.', watch: 'After a 2- or 3-square advance an enemy Pawn may capture it en passant on any square it passed, next turn only.' },
  W: { blurb: 'Moves like a Rook but cannot capture or give check. It can never be captured.', watch: 'It cannot move next to the enemy King, and the same Brick Wall cannot move two turns in a row.' },
  H: { blurb: 'Moves like a Bishop. Once per game, swap places with a friendly piece it can see along a line.', watch: 'The swap uses your whole turn. A used Pope has no pip on its badge.' },
  A: { blurb: 'Steps or captures 1 square in any direction. Can leap over an adjacent Pawn, either color.', watch: 'The leaped Pawn is never captured. Only Pawns can be leaped.' },
  J: { blurb: 'Slides like a Rook while empty. Loaded, it steps 1 square like a King.', watch: 'Capturing a loaded Juggernaut removes its passenger too. Unloading costs a full turn.' },
  L: { blurb: 'Steps 1 square orthogonally. Or strikes a piece exactly 3 squares away in a straight line without moving.', watch: 'Pieces in between do not block the shot, but a Brick Wall does. Pieces landing beside it can be launched 2 squares.' },
  S: { blurb: 'Moves 1 or 2 squares diagonally, leaping over one piece.', watch: 'It never captures the piece it leaps.' },
  V: { blurb: 'Moves like a Knight, plus a 1-square non-capturing step straight forward.', watch: 'It cannot be promoted to.' },
};

return Object.assign({}, { "STRINGS": STRINGS, "t": t, "PIECE_TEXT": PIECE_TEXT });
  };
}
