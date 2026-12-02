// Lexicon Forge: the screenshot scenes behind ?shot=start|play|end.
// Each scene plays the real rules forward from a fresh round, so the
// frame is what a short game really looks like, and the same seed always
// gives the same frame. The rack order is fixed here (no shuffle) so the
// tiles sit in the same places on every render.
import { PUZZLES } from './config.js';
import { createRound, forgePair, tickClock } from './forge.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Play one puzzle perfectly: forge its target pair straight away. */
function forgeTarget(round) {
  const puzzle = PUZZLES[round.puzzleIndex];
  forgePair(round, puzzle.target[0], puzzle.target[1]);
}

/**
 * Set a fresh round to the named scene and return the screen to draw.
 * start: the how-to-play screen. play: three words forged, one bonus
 * found, the fourth clue open with two fragments picked. end: all eight
 * words forged, the round complete with its final score.
 */
export function stageShot(name) {
  const round = createRound();
  if (name !== 'play' && name !== 'end') return { screen: SCREEN_TITLE, round };
  // Three clean forges build the combo to x3.
  forgeTarget(round);
  forgeTarget(round);
  forgeTarget(round);
  // A bonus word on the fourth rack (FIREFLY's rack), before its target is forged.
  forgePair(round, 'FIRE', 'WOOD');
  // Let 13 seconds of the clock run down so the timer reads 02:17.
  for (let i = 0; i < 13; i += 1) tickClock(round);
  if (name === 'play') {
    // Two fragments picked on the fourth clue, the anvil half full.
    round.picked = ['FIRE', 'FLY'];
    round.message = 'FIRE + FLY on the anvil — strike it!';
    round.messageKind = 'hint';
    return { screen: SCREEN_PLAY, round };
  }
  // The end scene: forge the rest, then stop the clock with time to spare.
  forgeTarget(round);
  forgeTarget(round);
  forgeTarget(round);
  forgeTarget(round);
  forgeTarget(round);
  return { screen: SCREEN_OVER, round };
}
