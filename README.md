# roguelike-deckbuilder-makefun

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vivekanope123/roguelike-deckbuilder-makefun/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vivekanope123/roguelike-deckbuilder-makefun/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Gloamspire Descent** — a roguelike deckbuilder about descending a drowned spire with one lantern that refuses to go out. Build the deck, read the intents, chain your turn, keep the lantern lit — through **four acts**, then **Endless**.

| Depth | Count |
|---|---|
| Classes (own deck, relic **and familiar** each) | **6** — Lantern Knight, Thorn Alchemist, Tide Oracle, Gloam Cantor, **Ash Duelist**, **Clockwork Tinker** |
| Acts, each a branching room map ending at a boss | **4** — The Drowned Stair, The Thorn Galleries, The Gloamspire Crown, **The Sunken Dawn** + ♾ **Endless Descent** loops |
| Cards (attacks, skills, powers, curses, status; Chain/Resonance/Burn/Scrap/Gambit/Siphon/Cleanse; Echo/Ethereal/Retain/Innate keywords) | **112**, all upgradeable |
| Foes (normals, elites, bosses) | **40** |
| Elite modifiers (Armored, Frenzied, Regenerating, Gilded, Hexbound, Thorned, Vampiric, Greedy, **Burning, Rusted, Mirrored, Ancient**) | **12**, rolled per elite (two at Ascension 4+) |
| Relics | **32** |
| Potions | **14** |
| Events with real choices | **18** |
| Familiars | **6** — Ember Pup, Thorn Sprite, Tide Eel, Bell Bat, **Cinder Fox, Scrap Sprite**; act every turn, level to Lv5 |
| Achievements (meta-progression, kept between visits) | **24** |
| Ascension difficulties | **8** (0–7) |
| Boss phases | Phase II at half HP, Phase III at quarter, **Phase IV** at an eighth |
| Daily Descent | Seeded run + one of **6 daily mutators** (Gilded, Venomous, Ember, Bonded, Generous, Swift) |
| Codex | 📖 lore (10 entries), keyword glossary, acts/bosses, mutators, achievements, run history + best score |

**The Chain system** is the heart of combat: every card after the first in a turn builds your ⛓ Chain — attacks hit harder for each step, **Chain ×3 draws a card, Chain ×5 grants Energy**, and chain-synergy cards scale with how well you sequence the turn. Each class bends the rules differently: the **Gloam Cantor** sings 🔔 **Resonance** toward a chime (4 = 7 damage to ALL foes and a draw); the new **Ash Duelist** stacks 🔥 **Burn** (ticks down each enemy turn) and flips 🎲 **Gambits** for double damage; the new **Clockwork Tinker** banks ⚙ **Scrap** and cashes it all in with Scrap Cannon, Bulwark Engine and the Doomsday Clock. **🪞 Echo** cards return a copy to hand, **👻 Ethereal** cards exhaust if unplayed, **Retain** cards stay in hand, **Innate** cards open every fight, **Siphon** heals on damage and **Cleanse** sheds hexes and curses. Your **familiar** acts every turn and **levels up after elite and boss victories**; bosses escalate through **Phase II, III and IV**; elites roll **12 modifiers** that change how the fight must be played. Enemies telegraph every intent — attack, guard, buff, hex, curse — so each turn is a plan, not a guess. Between fights you draft cards, buy relics and potions at the Sunken Stall, thin your deck, upgrade at cold braziers, and gamble at shrines, casinos, echo wells and familiar races. Beat **Act IV — The Sunken Dawn** and choose: climb into morning, or **♾ Endless Descent**, looping the spire with scaling foes for score. Seeded runs, a **Daily Descent** with mutators, run history with best-chain records, a full **Codex**, synthesized sound, and a painted SVG scene layer (per-act backdrops with starfield, god-rays and banners, hero and foe portraits, card art) — no downloads, no build step, no network. Balance is verified headlessly: greedy-policy simulations across all six classes and Ascensions 0/2/5 (3,600 runs, no crashes; the deliberately dumb greedy policy — no potions, no reactive blocking, no targeting — reaches Act IV in up to 25% of runs and wins up to 6%, so human play is far stronger), plus unit checks for Burn, Scrap, Echo, Ethereal, Phase IV, Endless and the Act IV victory.

Controls: click cards and enemies, or keys 1–9 to play a card, ←/→ to target, E/Enter to end turn, D deck, C codex, H help, M mute. On the title screen, keys 1–6 pick a class.

## Run it

```sh
node serve.ts
# then open http://127.0.0.1:8123
```

Hand in / grade locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The engine (`game/src/engine.js`) is DOM-free, so the same code that runs the browser game is driven headlessly for balance simulation (thousands of greedy-policy runs per class and Ascension). Source is split by job: `cards.js` (pool), `foes.js` (bestiary, relics, events, lore), `engine.js` (rules), `scene.js` (painted SVG art), `ui.js` (screens incl. Codex), `main.js` (input), `audio.js` (synth), `rng.js` (seeded RNG).

---

<sub>Entered on [make.fun](https://make.fun/?ref=9mfqd80q&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
