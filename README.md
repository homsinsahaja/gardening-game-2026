# Sunpetal Acres — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/homsinsahaja/gardening-game-2026/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/homsinsahaja/gardening-game-2026/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An entry in [make.fun's "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) — a cozy 2D gardening game in a little valley that turns through four seasons. Tend twenty beds, grow four crops on different schedules, and earn 250 coins before summer ends to win the Harvest Festival.

## How to play

Open `game/index.html` in a desktop browser (Chrome). No server needed, no
network requests — everything is local.

- **1–4** pick a seed (Sunpetal, Moonberry, Ember Tomato, Golden Pumpkin) · **click a bed** to plant it
- **W** watering can · **click a crop** to water it — crops only grow on days they were watered
- **E** harvest hand · **click a ripe crop** (glowing READY) to pick it into your basket
- **H** hoe · **click a weed or a wilted crop** to clear the bed
- **N** end the day · **B** seed shop · **S** sell the whole basket · **P** pause · **M** sound

## The garden

Each crop pays off on its own schedule: Sunpetals are fast and cheap, Moonberries
ripen over three days, Ember Tomatoes want high summer, and Golden Pumpkins take
five days but pay 45 coins — plant them early in autumn. A crop grows a full stage
a watered day in its own season, half as fast out of season, and barely at all in
winter. Two dry days wilt it. Rain waters the whole garden for free. Overnight,
weeds sprout in empty beds and block them until hoed.

The season calendar on the right tracks all four seasons, five days each, with
today's cell lit. The seed inventory shows what you own and what each seed costs
and sells for; the harvest basket totals what a sale is worth. Earn 250 coins and
the village throws the Harvest Festival — then keep growing for the best harvest.

## What's inside

- `game/index.html` — canvas, HUD and screens
- `game/src/` — the game, plain ES modules:
  - `config.js` — crops, seasons, weather, tuning, layout
  - `random.js` — seeded random (same seed, same garden)
  - `input.js` — keyboard and mouse, reduced to actions
  - `world.js` — plots, crops, water, weeds, seasons, shop, day cycle
  - `render.js` — canvas drawing: beds, growth stages, gardener, calendar, inventory
  - `audio.js` — synthesized WebAudio blips, no audio files
  - `shots.js` — staged screenshot scenes played through the real rules
  - `main.js` — boot, the one loop, screens
- `screenshots/` — four real renders of the game's own code (summer cover, spring, autumn, festival)
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — `node serve.ts` serves `game/` on http://localhost:8080

## Screenshots

`?shot=summer|spring|autumn|festival&seed=1` stages each scene deterministically
(see `shots.json`); the screenshots in `screenshots/` were taken from those scenes
in headless Chrome at 1280×720.
