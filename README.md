# roguelike-deckbuilder-makefun

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vivekanope123/roguelike-deckbuilder-makefun/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vivekanope123/roguelike-deckbuilder-makefun/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Gloamspire Descent** — a roguelike deckbuilder about descending a drowned spire with one lantern that refuses to go out. Build the deck, read the intents, chain your turn, keep the lantern lit.

| Depth | Count |
|---|---|
| Classes (own deck, relic **and familiar** each) | 4 — Lantern Knight, Thorn Alchemist, Tide Oracle, **Gloam Cantor** |
| Acts, each a branching room map ending at a boss | 3 — The Drowned Stair, The Thorn Galleries, The Gloamspire Crown |
| Cards (attacks, skills, powers, curses, status, chain + resonance synergy, Retain/Innate keywords) | 78, all upgradeable |
| Foes (normals, elites, bosses) | 30 |
| Elite modifiers (Armored, Frenzied, Regenerating, Gilded, Hexbound, Thorned, Vampiric, Greedy) | 8, rolled per elite |
| Relics | 24 |
| Potions | 10 |
| Events with real choices | 12 |
| Familiars | 4 — Ember Pup, Thorn Sprite, Tide Eel, Bell Bat; act every turn, level to Lv5 |
| Achievements (meta-progression, kept between visits) | 12 |
| Ascension difficulties | 4 |
| Boss phases | Phase II at half HP, **Phase III** at quarter HP |

**The Chain system** is the heart of combat: every card after the first in a turn builds your ⛓ Chain — attacks hit harder for each step, **Chain ×3 draws a card, Chain ×5 grants Energy**, and nine chain-synergy cards (Lantern Waltz, Venom Crescendo, Encore!…) scale with how well you sequence the turn. The new **Gloam Cantor** sings instead: 🔔 **Resonance** cards build toward a chime — at 4 Resonance the room tolls for 7 damage to ALL foes and a draw — while your **familiar** (Ember Pup bites the weakest foe, Thorn Sprite poisons everyone, Tide Eel coils Block around you, Bell Bat tolls Resonance) acts every turn and **levels up after elite and boss victories**. **Retain** cards stay in hand, **Innate** cards open every fight, bosses escalate through **Phase II and Phase III**, and 12 **achievements** track your descents between visits. Enemies telegraph every intent — attack, guard, buff, hex, curse — so each turn is a plan, not a guess. Between fights you draft cards, buy relics and potions at the Sunken Stall, thin your deck, upgrade at cold braziers, and gamble at shrines, fountains, choirs, bell towers and mirror halls. Seeded runs, a **Daily Descent** seed, run history with best-chain records, synthesized sound, and a painted SVG scene layer (act backdrops, hero and foe portraits, card art) — no downloads, no build step, no network. Balance is verified headlessly: greedy-policy simulations across all four classes and Ascensions (v3 reaches deeper than v2 under the identical policy, no crashes in 2,400 runs).

Controls: click cards and enemies, or keys 1–9 to play a card, ←/→ to target, E/Enter to end turn, D deck, H help, M mute.

## Run it

```sh
node serve.ts
# then open http://127.0.0.1:8123
```

Hand in / grade locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The engine (`game/src/engine.js`) is DOM-free, so the same code that runs the browser game is driven headlessly for balance simulation (thousands of greedy-policy runs per class and Ascension). Source is split by job: `cards.js` (pool), `foes.js` (bestiary, relics, events), `engine.js` (rules), `scene.js` (painted SVG art), `ui.js` (screens), `main.js` (input), `audio.js` (synth), `rng.js` (seeded RNG).

---

<sub>Entered on [make.fun](https://make.fun/?ref=9mfqd80q&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
