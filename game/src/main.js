// Lexicon Forge: boot and the one loop. The game moves between three
// screens — how-to-play, the forge, and the round's end — and the clock
// ticks once a second while the forge is open.
//
// ?shot=start|play|end stages that scene instead of running the loop,
// paints it once and sets window.__shotReady for a screenshot.
import { createRound, currentPuzzle, forgePair, rackFor, tickClock } from './forge.js';
import { ACTION_FORGE, ACTION_RESTART, ACTION_START, createInput } from './input.js';
import { createRenderer, draw, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const root = document.getElementById('app');
const renderer = createRenderer(root);
const status = document.getElementById('status');
const input = createInput();

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : (Date.now() % 2147483647);
let random = seededRandom(seed);

let round = createRound();
let rack = [];
let screen = SCREEN_TITLE;
let lastTick = 0;

function announce(message) {
  status.textContent = message;
}

function newRack() {
  const puzzle = currentPuzzle(round);
  rack = puzzle ? rackFor(puzzle, random) : [];
}

function startGame() {
  round = createRound();
  random = seededRandom(seed);
  newRack();
  screen = SCREEN_PLAY;
  lastTick = performance.now();
  announce('Playing. Forge all eight words before the clock runs out.');
  draw(renderer, screen, round, rack, callbacks);
}

function endGame() {
  screen = SCREEN_OVER;
  announce(`Round over. Final score ${round.score}.`);
  draw(renderer, screen, round, rack, callbacks);
}

function pick(fragment) {
  if (screen !== SCREEN_PLAY || round.over) return;
  const at = round.picked.indexOf(fragment);
  if (at >= 0) round.picked.splice(at, 1);
  else if (round.picked.length < 2) round.picked.push(fragment);
  else round.picked = [round.picked[1], fragment];
  draw(renderer, screen, round, rack, callbacks);
}

function forge() {
  if (screen !== SCREEN_PLAY || round.over || round.picked.length < 2) return;
  const made = forgePair(round, round.picked[0], round.picked[1]);
  if (made) announce(round.message);
  if (round.over) {
    endGame();
    return;
  }
  if (made && made.kind === 'target') newRack();
  draw(renderer, screen, round, rack, callbacks);
}

const callbacks = {
  onStart: startGame,
  onRestart: startGame,
  onPick: pick,
  onForge: forge,
};

function runShot(name) {
  const scene = stageShot(name);
  round = scene.round;
  const puzzle = currentPuzzle(round);
  // The shot rack keeps the puzzle's written order, so the tiles never move.
  rack = puzzle ? [...puzzle.fragments] : [];
  screen = scene.screen;
  announce(scene.screen === SCREEN_TITLE ? 'Lexicon Forge. Press Space or click to start.' : round.message);
  draw(renderer, screen, round, rack, callbacks);
  window.__shotReady = true;
}

function runGame() {
  draw(renderer, screen, round, rack, callbacks);
  announce('Lexicon Forge. Press Space or click to start.');
  function frame(now) {
    requestAnimationFrame(frame);
    const actions = input.takeActions();
    if (actions & ACTION_START && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_RESTART && screen === SCREEN_OVER) startGame();
    else if (actions & ACTION_FORGE) forge();
    const pickedIndex = input.takePickedIndex();
    if (pickedIndex >= 1 && pickedIndex <= rack.length) pick(rack[pickedIndex - 1]);
    if (screen === SCREEN_PLAY && !round.over && now - lastTick >= 1000) {
      lastTick = now;
      if (tickClock(round)) endGame();
      else draw(renderer, screen, round, rack, callbacks);
    }
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
