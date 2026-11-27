# TOO HOT TO TROT! — Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Fslrm123/turkey-run-game-01-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Fslrm123/turkey-run-game-01-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Entry for the make.fun bounty [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01).
Built by [@faisal005104](https://make.fun/r/3v2j7j85) — join make.fun with referral code `3v2j7j85`: https://make.fun/r/3v2j7j85

## The game

You are the turkey. Thanksgiving is coming and the farmer wants you in the oven.
Run through three stages and escape out the kitchen window:

1. **Farmyard Day** — jump fences and hay bales, collect corn.
2. **Cornfield Night** — stealth: the farmer sweeps a flashlight; crouch in the
   corn stalks to hide before the SPOTTED meter fills.
3. **The Kitchen** — dodge the oven flames and falling carving knives, then
   reach the open window.

The farmer patrols, chases and searches. Three hearts, sprint stamina, score
for corn and near-misses, best score saved locally.

## Controls

- ← → / A D — move · ↑ / W / Space — jump (coyote time + jump buffering)
- ↓ / S — crouch / hide in corn · Shift — sprint · P / Esc — pause
- Mouse — click PLAY / RESTART buttons

## Run it

Static files, no build step, no network: open `game/index.html` in a desktop
browser, or serve locally with `node serve.ts` (http://localhost:8080).

## Hand-in

`node main.ts` copies `game/` + `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.

MIT licensed. Original code, art drawn with canvas, sounds synthesized with WebAudio.
