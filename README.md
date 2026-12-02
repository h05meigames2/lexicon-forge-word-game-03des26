[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/h05meigames2/lexicon-forge-word-game-03des26/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/h05meigames2/lexicon-forge-word-game-03des26/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Lexicon Forge

Entry for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100 pool).

## The game

Forge compound words from broken fragments. Each round gives you eight clues and 150 seconds on the clock. Every clue comes with a rack of six word fragments — click two, strike the anvil, and forge the compound word the clue describes: SUN + FLOWER, FIRE + FLY, BOOK + WORM.

**The twist:** the rack hides bonus words. A pair that is a real compound but not the clue's answer — SUNLIGHT on the SUNFLOWER rack, FIREWOOD on the FIREFLY rack, BOOKMARK on the BOOKWORM rack — pays +60 points and stays in your collection while the clue waits. Spotting the extra words is where the points live.

- A right pair forges the word: +100 points, times your combo (up to x4).
- A bonus word: +60 points, the clue stays open, and the combo is untouched.
- A dud: −5 seconds and your combo breaks.
- Forge all 8 words before the clock runs out to finish the round.

## How to play

Serve `game/` with any static server (or run `node serve.ts`) and open `game/index.html` in desktop Chrome. No install, no network.

- Mouse: click fragments and buttons.
- Keyboard: `1`–`6` picks a fragment, `Enter` forges, `Space` starts, `R` restarts.

## Files

- `game/index.html` — the page
- `game/style.css` — the forge look (system fonts only)
- `game/src/config.js` — the eight puzzles and the scoring rules
- `game/src/forge.js` — the forge rules (target, bonus, dud)
- `game/src/render.js` — everything the player sees
- `game/src/input.js` — the keyboard
- `game/src/shots.js` — the three screenshot scenes
- `game/src/main.js` — boot and the game loop
- `main.ts` — hands the game in as a make.fun dossier
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit

## License

MIT — see [LICENSE](LICENSE).
