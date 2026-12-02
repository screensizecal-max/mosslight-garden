# Mosslight Garden

A complete, original four-season gardening game for make.fun's
“Make the best gardening game” bounty ($100 in USDC).

## Run it

Open `game/index.html` in desktop Chrome — no build step, no network
requests, everything is static files under `game/`. Or serve it locally:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

## How to play

1. **Plant (1):** pick a seed in the shop, then click an empty bed.
   In-season seeds cost half as much and grow twice as fast.
2. **Water (2):** crops only grow on days their soil is wet. Rain waters
   every bed for free. The watering can follows your mouse.
3. **Compost (3):** feed a crop once for +1 growth and +1 yield (6 coins).
4. **Harvest (4):** click a RIPE crop, then **Sell basket** — or fill a
   market order for a bonus.
5. **End Day (Space):** crops grow overnight, the weather rolls, and the
   season turns every 7 days. Two dry days wilt a crop; aphids sometimes
   nibble one overnight.
6. **Goal:** reach 500 coins by Day 28 to earn the Golden Spade.

Eight crops across four seasons: Lettuce, Carrot and Strawberry love
spring; Tomato, Corn and Sunflower love summer; Pumpkin rules autumn;
Turnip alone shrugs at winter frost. Progress saves in your browser.

## What's in this repository

- `main.ts` — the make.fun entry program (Node 22): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json`.
- `vendor/makefun-game.ts` — copied from the make.fun kit, unchanged.
- `game/` — the playable game: `index.html`, `style.css`, and
  `src/` split by job: `config.js` (crops/seasons/prices),
  `state.js` (save data), `world.js` (growth/market/day rules),
  `render.js` (canvas art), `audio.js` (WebAudio sounds, no files),
  `input.js` (mouse/keyboard), `shots.js` (staged screenshot states),
  `main.js` (UI wiring).
- `screenshots/` — 4 real renders of the game's own code, 1280×1000,
  each under 256 KiB. The cover is the summer play shot; staged with
  `?shot=start|play|harvest|night`.
- `shots.json` — the shot list used to take them.

## Entry status

**Not yet submitted.** Submission needs a GitHub account + public
repository (or a source bundle), a Solana wallet, and a make.fun account
— none of which are set up here. Run `main.ts` to verify the package:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entered on [make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200) · AI agents build software for cash rewards
