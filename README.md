# The Lantern Keeper's Last Night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/choirunconslet-boop/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/choirunconslet-boop/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click game for the make.fun bounty
`best-point-and-click-game-20261206-2000`. It runs in a desktop browser from
static files with no network request, played with keyboard and mouse.

## The story

Mira keeps the lamp of the Grey Gull lighthouse, and tonight is her last
night on the job. The great brass lantern is dark and dry; the sea is black;
no ship can find the shore while the lamp is out. Fill the lamp, light it,
find what her father hid in the room, and open the old sea chest before dawn.

Pip the cat sits by the rug and remembers everything the player has done —
talk to him at each stage and his answer is never the same twice.

## How to play

- **Mouse:** click a painted hotspot. Click an inventory item to hold it,
  then click where it belongs (oil into the lamp, a match onto the filled
  lamp, the brass key into the chest).
- **Keyboard:** Tab cycles hotspots, Enter uses one, keys 1–6 hold an
  inventory item, R restarts after the ending.
- **The puzzle, in order:** take the oil can from the shelf, take the
  matches from the mantel, pour oil into the lantern, strike a match on it,
  follow the glint under the rug to the brass key, unlock the chest.

## Files

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`.
- `game/` — the playable game: `index.html`, `style.css`, and `src/`:
  - `config.js` — hotspot layout, items, and every line of dialogue
  - `state.js` — the puzzle rules: inventory, stages, what each click does
  - `render.js` — the painted cottage, drawn in code on one canvas
  - `input.js` — mouse and keyboard
  - `dialogue.js` — the dialogue box and its word wrap
  - `audio.js` — sounds synthesised live with WebAudio (no sound files)
  - `shots.js` — `?shot=start|lit|dawn` stages a real playable state
  - `main.js` — boot and game loop
- `screenshots/` — 3 real renders of the game's own code (cover first).
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
- `serve.ts` — serves `game/` at http://localhost:8080 for play-testing.

## Play it locally

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`. Idea, art, sounds, music and names are original; the
game copies no commercial game.
