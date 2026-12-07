![competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/dianrh7-ai/pointclick-game/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/dianrh7-ai/pointclick-game/reward.svg)

# Mochi and the Midnight Pantry

A point-and-click adventure for the [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty ($100, 50 paid places, free entry).

Midnight in the kitchen. Mochi the orange tabby wants the Golden Fish from the top shelf of the pantry — but Suki the old cat guards it, Kiko the kitten is underfoot, and the pantry door is locked. Steal the fish in five story-driven steps before dawn.

## How to play

- **Click a hotspot** — Mochi walks over and uses it at once. The cursor changes with the verb: look, talk, take, use.
- **Click an inventory item, then a hotspot** — to use the item there. Keys 1–5 select an item, M mutes, P pauses.
- **The puzzle chain** (solved from the story, never by combining everything):
  1. Take the Yarn Ball from the rug.
  2. Give the yarn to Kiko — he plays with it and a Brass Key clatters out from under his paws.
  3. Use the Brass Key on the Pantry Door to open it.
  4. Take the Milk Bottle, pour Moon Milk into the bowl, and let Suki drink — she remembers every step and finally steps aside.
  5. Take the Golden Fish from the top shelf. You win.
- Suki remembers what you have done: her dialogue changes after every step.

## Files

- `game/index.html` — the page (DOM HUD: title, objective, progress, mute + pause)
- `game/style.css` — page styling
- `game/src/data.js` — facts and tuning: layout, dialogue lines, puzzle steps, fixed seed
- `game/src/scene.js` — paints the midnight kitchen (window, stove, counter, pantry)
- `game/src/character.js` — draws the cats and walks Mochi across the floor
- `game/src/dialogue.js` — the dialogue box and the toast line
- `game/src/inventory.js` — the inventory strip
- `game/src/puzzles.js` — the puzzle chain and the win rule
- `game/src/sound.js` — synthesised WebAudio sounds (meow, pickup, lock, pour, win)
- `game/src/shots.js` — stages the four screenshots from the real game code
- `game/src/main.js` — the loop, input, HUD and screens
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `serve.ts` — tiny static server for local playtesting (`node serve.ts`, http://localhost:8080)
- `shots.json` — the four screenshots and their staging queries
- `screenshots/` — 1-start.jpg (title), 2-play.jpg (mid-game), 3-puzzle.jpg (the milk moment), 4-end.jpg (win)

The game is fully offline: every file it loads lives under `game/`, no network request, no CDN, no external font. All art is drawn with canvas shapes and all sounds are synthesised — an original game with original characters (Mochi, Kiko, Suki).
