// Lexicon Forge: everything the player sees. The renderer owns the DOM:
// the how-to-play title screen, the forge itself, and the round's end.
// It paints from a round object and never touches the rules in forge.js.
import { PUZZLE_COUNT, ROUND_SECONDS, rankFor } from './config.js';
import { currentPuzzle } from './forge.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function mmss(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Build the whole page once; later calls only repaint the live parts. */
export function createRenderer(root) {
  root.innerHTML = '';
  const app = el('div', 'app');
  const topbar = el('header', 'topbar');
  const brand = el('div', 'brand', 'LEXICON FORGE');
  const timer = el('div', 'timer', mmss(ROUND_SECONDS));
  const score = el('div', 'score', 'SCORE 0');
  const combo = el('div', 'combo', 'COMBO x1');
  topbar.append(brand, timer, score, combo);
  const stage = el('main', 'stage');
  app.append(topbar, stage);
  root.append(app);
  return { app, topbar, timer, score, combo, stage };
}

function howToPlay(stage, onStart) {
  stage.innerHTML = '';
  const panel = el('section', 'panel howto');
  panel.append(
    el('h1', 'title', 'LEXICON FORGE'),
    el('p', 'tagline', 'Forge compound words from broken fragments.'),
    el('p', 'twist', 'THE TWIST — every word you need is in pieces. Two fragments make one word, but the rack hides BONUS words too: spot a second real compound on the same rack and the forge pays extra for it.'),
  );
  const rules = el('ol', 'rules');
  for (const line of [
    'Read the clue, then click TWO fragments on the rack.',
    'Click FORGE (or press Enter) to strike the anvil.',
    'A right pair forges the word: +100 points, times your combo.',
    'A different real compound is a BONUS word: +60 points, clue stays open.',
    'A dud costs 5 seconds and breaks your combo.',
    `Forge all ${PUZZLE_COUNT} words before the ${mmss(ROUND_SECONDS)} clock runs out.`,
  ]) rules.append(el('li', '', line));
  panel.append(rules);
  const controls = el('p', 'controls', 'CONTROLS — Mouse: click fragments and buttons. Keyboard: 1–6 picks a fragment, Enter forges, R restarts.');
  const start = el('button', 'big-button', 'START FORGING');
  start.addEventListener('click', onStart);
  panel.append(controls, start);
  stage.append(panel);
}

function playScreen(renderer, round, rack, onPick, onForge) {
  const { stage, timer, score, combo } = renderer;
  stage.innerHTML = '';
  timer.textContent = mmss(round.secondsLeft);
  timer.classList.toggle('low', round.secondsLeft <= 30);
  score.textContent = `SCORE ${round.score}`;
  combo.textContent = `COMBO x${Math.max(1, round.combo)}`;
  const puzzle = currentPuzzle(round);
  const panel = el('section', 'panel play');
  const head = el('div', 'puzzle-head');
  head.append(
    el('span', 'puzzle-no', `WORD ${Math.min(round.puzzleIndex + 1, PUZZLE_COUNT)} / ${PUZZLE_COUNT}`),
    el('span', 'clue-label', 'CLUE'),
  );
  const clue = el('p', 'clue', puzzle ? puzzle.clue : 'All words forged!');
  const anvil = el('div', 'anvil');
  const slotA = el('div', 'slot', round.picked[0] ?? '—');
  const slotB = el('div', 'slot', round.picked[1] ?? '—');
  slotA.classList.toggle('filled', Boolean(round.picked[0]));
  slotB.classList.toggle('filled', Boolean(round.picked[1]));
  const plus = el('span', 'plus', '+');
  const forgeButton = el('button', 'forge-button', 'FORGE');
  forgeButton.disabled = round.picked.length < 2;
  forgeButton.addEventListener('click', onForge);
  anvil.append(slotA, plus, slotB, forgeButton);
  const rackRow = el('div', 'rack');
  rack.forEach((fragment, index) => {
    const tile = el('button', 'tile', fragment);
    tile.dataset.index = String(index + 1);
    if (round.picked.includes(fragment)) tile.classList.add('picked');
    tile.addEventListener('click', () => onPick(fragment));
    rackRow.append(tile);
  });
  const feedback = el('p', `feedback ${round.messageKind}`, round.message);
  const collection = el('div', 'collection');
  const forged = [...round.forged, ...round.bonusFound];
  collection.append(el('span', 'collection-label', 'FORGED: '));
  collection.append(document.createTextNode(forged.length ? forged.join('  ·  ') : 'nothing yet — strike the anvil!'));
  panel.append(head, clue, anvil, rackRow, feedback, collection);
  stage.append(panel);
}

function overScreen(renderer, round, onRestart) {
  const { stage, timer, score, combo } = renderer;
  stage.innerHTML = '';
  timer.textContent = mmss(round.secondsLeft);
  score.textContent = `SCORE ${round.score}`;
  combo.textContent = `COMBO x${Math.max(1, round.combo)}`;
  const panel = el('section', 'panel over');
  const accuracy = round.attempts ? Math.round((round.correct / round.attempts) * 100) : 0;
  const bonus = round.bonusFound.length ? `  Bonus: ${round.bonusFound.join(', ')}` : '';
  panel.append(
    el('h1', 'title', round.won ? 'ROUND COMPLETE!' : 'TIME\'S UP!'),
    el('p', 'rank', `RANK: ${rankFor(round.score)}`),
    el('p', 'final-score', `FINAL SCORE  ${round.score}`),
  );
  const stats = el('dl', 'stats');
  const rows = [
    ['Words forged', `${round.forged.length} / ${PUZZLE_COUNT}`],
    ['Bonus words found', String(round.bonusFound.length)],
    ['Best combo', `x${Math.max(1, round.bestCombo)}`],
    ['Forge accuracy', `${accuracy}% (${round.correct} of ${round.attempts})`],
    ['Time left', mmss(round.secondsLeft)],
  ];
  for (const [term, value] of rows) {
    stats.append(el('dt', '', term), el('dd', '', value));
  }
  panel.append(stats);
  const forged = el('p', 'forged-list', `Forged: ${round.forged.length ? round.forged.join(', ') : '—'}${bonus}`);
  const again = el('button', 'big-button', 'FORGE AGAIN');
  again.addEventListener('click', onRestart);
  panel.append(forged, again);
  stage.append(panel);
}

/** Paint the current screen from the round. Callbacks wire the buttons. */
export function draw(renderer, screen, round, rack, callbacks) {
  renderer.topbar.classList.toggle('hidden', screen === SCREEN_TITLE);
  if (screen === SCREEN_TITLE) howToPlay(renderer.stage, callbacks.onStart);
  else if (screen === SCREEN_PLAY) playScreen(renderer, round, rack, callbacks.onPick, callbacks.onForge);
  else overScreen(renderer, round, callbacks.onRestart);
}
