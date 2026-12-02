// Lexicon Forge: the forge's constants and its eight puzzles.
// Every puzzle is one compound word to forge from two fragments, plus the
// bonus compounds a sharp smith can spot on the same rack. The fragments
// are shuffled per puzzle at play time, so the rack never looks the same
// twice; the shot scenes use the fixed order below so a render repeats.
export const ROUND_SECONDS = 150;
export const PUZZLE_COUNT = 8;
export const BASE_POINTS = 100;
export const BONUS_POINTS = 60;
export const WRONG_PENALTY_SECONDS = 5;
export const MAX_COMBO = 4;

/** A fragment is one half of a compound word; a pair is two fragment ids. */
/** Whether two picked fragments are the same unordered pair, either way round. */
export function samePair(a, b) {
  return (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
}
export const PUZZLES = [
  {
    id: 'sunflower',
    clue: 'A tall flower that turns its face to follow the sun.',
    target: ['SUN', 'FLOWER'],
    fragments: ['SUN', 'FLOWER', 'MOON', 'LIGHT', 'SEED', 'RAIN'],
    bonus: [['SUN', 'LIGHT'], ['MOON', 'LIGHT']],
  },
  {
    id: 'butterfly',
    clue: 'A painted-wing insect that was once a caterpillar.',
    target: ['BUTTER', 'FLY'],
    fragments: ['BUTTER', 'FLY', 'HONEY', 'BEE', 'WING', 'NET'],
    bonus: [['HONEY', 'BEE']],
  },
  {
    id: 'rainbow',
    clue: 'A coloured arc that appears in the sky after rain.',
    target: ['RAIN', 'BOW'],
    fragments: ['RAIN', 'BOW', 'CLOUD', 'STORM', 'DROP', 'SKY'],
    bonus: [['RAIN', 'DROP'], ['RAIN', 'CLOUD']],
  },
  {
    id: 'firefly',
    clue: 'A little beetle that glows in the dark.',
    target: ['FIRE', 'FLY'],
    fragments: ['FIRE', 'FLY', 'WORK', 'BUG', 'LIGHT', 'WOOD'],
    bonus: [['FIRE', 'WOOD'], ['FIRE', 'WORK']],
  },
  {
    id: 'starfish',
    clue: 'A five-armed creature that lives on the sea floor.',
    target: ['STAR', 'FISH'],
    fragments: ['STAR', 'FISH', 'SHELL', 'SAND', 'SEA', 'WAVE'],
    bonus: [['SEA', 'SHELL']],
  },
  {
    id: 'moonlight',
    clue: 'The pale light that falls from the night sky.',
    target: ['MOON', 'LIGHT'],
    fragments: ['MOON', 'LIGHT', 'STAR', 'BEAM', 'SHINE', 'NIGHT'],
    bonus: [['STAR', 'LIGHT'], ['MOON', 'BEAM'], ['NIGHT', 'LIGHT']],
  },
  {
    id: 'blackberry',
    clue: 'A dark, sweet fruit that grows on a thorny bush.',
    target: ['BLACK', 'BERRY'],
    fragments: ['BLACK', 'BERRY', 'BLUE', 'THORN', 'JAM', 'BUSH'],
    bonus: [['BLUE', 'BERRY']],
  },
  {
    id: 'bookworm',
    clue: 'Someone who reads all the time, nose always in a book.',
    target: ['BOOK', 'WORM'],
    fragments: ['BOOK', 'WORM', 'PAGE', 'MARK', 'SHELF', 'STORY'],
    bonus: [['BOOK', 'MARK'], ['BOOK', 'SHELF'], ['STORY', 'BOOK']],
  },
];

/** The smith's rank at the end of a round, by final score. */
export function rankFor(score) {
  if (score >= 3200) return 'MASTER SMITH';
  if (score >= 2400) return 'JOURNEYMAN SMITH';
  if (score >= 1600) return 'APPRENTICE SMITH';
  if (score >= 800) return 'HAMMER HAND';
  return 'FIRST SPARKS';
}
