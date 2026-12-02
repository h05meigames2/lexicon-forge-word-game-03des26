// Lexicon Forge: the forge itself. Pure rules, no DOM: a round is eight
// puzzles against the clock, and every forge attempt is judged here — a
// target compound, a bonus compound, or a dud that costs time and the combo.
import {
  BASE_POINTS,
  BONUS_POINTS,
  MAX_COMBO,
  PUZZLES,
  PUZZLE_COUNT,
  ROUND_SECONDS,
  WRONG_PENALTY_SECONDS,
  samePair,
} from './config.js';

export const FORGE_TARGET = 'target';
export const FORGE_BONUS = 'bonus';
export const FORGE_DUD = 'dud';

/** A fresh round: puzzles in order, the clock full, nothing forged yet. */
export function createRound() {
  return {
    puzzleIndex: 0,
    secondsLeft: ROUND_SECONDS,
    score: 0,
    combo: 0,
    bestCombo: 0,
    forged: [],
    bonusFound: [],
    attempts: 0,
    correct: 0,
    over: false,
    won: false,
    picked: [],
    message: 'Pick two fragments, then strike the anvil.',
    messageKind: 'hint',
  };
}

/** The puzzle the smith is forging now, or null when the round is done. */
export function currentPuzzle(round) {
  return round.puzzleIndex < PUZZLE_COUNT ? PUZZLES[round.puzzleIndex] : null;
}

/** The fragments on the rack, shuffled with the round's own random source. */
export function rackFor(puzzle, random) {
  const rack = [...puzzle.fragments];
  for (let i = rack.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [rack[i], rack[j]] = [rack[j], rack[i]];
  }
  return rack;
}

/**
 * Strike the anvil with the two picked fragments. Returns what the forge
 * made: a target compound (advances the puzzle, grows the combo), a bonus
 * compound (points, the puzzle stays open) or a dud (time lost, combo gone).
 */
export function forgePair(round, first, second) {
  const puzzle = currentPuzzle(round);
  if (!puzzle || round.over) return null;
  if (first === second) {
    round.message = 'Two different fragments make a word — pick another one.';
    round.messageKind = 'hint';
    return null;
  }
  const pair = [first, second];
  round.attempts += 1;
  round.picked = [];
  if (samePair(pair, puzzle.target)) {
    round.combo = Math.min(round.combo + 1, MAX_COMBO);
    round.bestCombo = Math.max(round.bestCombo, round.combo);
    const points = BASE_POINTS * round.combo;
    round.score += points;
    round.correct += 1;
    const word = puzzle.target.join('');
    round.forged.push(word);
    round.message = `FORGED! ${word} — +${points} points (combo x${round.combo}).`;
    round.messageKind = 'good';
    round.puzzleIndex += 1;
    if (round.puzzleIndex >= PUZZLE_COUNT) {
      round.over = true;
      round.won = true;
      round.message = `All ${PUZZLE_COUNT} words forged! The round is complete.`;
    }
    return { kind: FORGE_TARGET, word, points };
  }
  const bonus = puzzle.bonus.find((pairing) => samePair(pair, pairing));
  if (bonus) {
    const word = bonus.join('');
    if (round.bonusFound.includes(word)) {
      round.message = `${word} is already in the collection — forge something new.`;
      round.messageKind = 'hint';
      return { kind: FORGE_BONUS, word, points: 0, repeat: true };
    }
    round.score += BONUS_POINTS;
    round.bonusFound.push(word);
    round.message = `BONUS WORD! ${word} — +${BONUS_POINTS} points. The clue still waits.`;
    round.messageKind = 'good';
    return { kind: FORGE_BONUS, word, points: BONUS_POINTS };
  }
  round.combo = 0;
  round.secondsLeft = Math.max(0, round.secondsLeft - WRONG_PENALTY_SECONDS);
  round.message = `${first}${second} is no word — the forge cools. -${WRONG_PENALTY_SECONDS}s.`;
  round.messageKind = 'bad';
  if (round.secondsLeft <= 0) {
    round.over = true;
    round.message = 'Time ran out! The forge goes cold.';
  }
  return { kind: FORGE_DUD, word: first + second, points: 0 };
}

/** One second of the clock. Returns true when the round just ended. */
export function tickClock(round) {
  if (round.over) return false;
  round.secondsLeft -= 1;
  if (round.secondsLeft <= 0) {
    round.secondsLeft = 0;
    round.over = true;
    round.message = 'Time ran out! The forge goes cold.';
    return true;
  }
  return false;
}
