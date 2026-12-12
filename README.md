# roguelike-deckbuilder-makefun

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vivekanope123/roguelike-deckbuilder-makefun/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vivekanope123/roguelike-deckbuilder-makefun/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Gloamspire Descent** — a roguelike deckbuilder about climbing down a drowned spire with one lantern that refuses to go out. Three acts (The Drowned Stair, The Thorn Galleries, The Gloamspire Crown), each a branching map of fights, elites, rests, shops, events and treasure ending at a boss: the Keeper of the Ninth Bell, the Thorn Queen, and the Heart of the Gloamspire itself.

Pick one of three classes — the Lantern Knight (block and heavy replies), the Thorn Alchemist (poison and thorns), or the Tide Oracle (deep draw and flurries) — each with its own starting deck and relic. A 47-card pool of attacks, skills, powers, curses and status cards combines into plans: stack Vulnerable before the big hit, let Poison tick while you block, grow Strength or Thorns behind a wall. Enemies telegraph every intent, so each turn is a real decision. Between fights you draft cards, buy relics and potions, thin your deck at the Sunken Stall, upgrade at cold braziers, and gamble at shrines and fountains. Fifteen relics, six potions, seeded runs, and four Ascension difficulties keep descents different; win and lose screens score the run.

Controls: click cards and enemies, or keys 1–9 to play a card, ←/→ to target, E/Enter to end turn, D deck, H help, M mute. Synthesized sound, no downloads, no build step.

## Run it

```sh
node serve.ts
# then open http://127.0.0.1:8123
```

Hand in / grade locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The engine (`game/src/engine.js`) is DOM-free, so the same code that runs the browser game can be driven headlessly for balance simulation.

---

<sub>Entered on [make.fun](https://make.fun/?ref=9mfqd80q&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
