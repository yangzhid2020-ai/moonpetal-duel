# Moonpetal Duel — Starfall Circuit

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![rank](https://make.fun/badge/best-card-game-20261218-0000/yangzhid2020-ai/moonpetal-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![reward](https://make.fun/badge/best-card-game-20261218-0000/yangzhid2020-ai/moonpetal-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original anime card battler under the festival moon. You are **Hana**, the
Moonpetal Duelist, climbing a three-duel circuit against Pippa of the pond,
Renji of the ember dojo, and Lady Nocturne, champion of the circuit. Every
card, character, name and sound is original and drawn or synthesized in code —
there are no image or audio assets and no network requests.

## How to play

- **Goal:** reduce the rival duelist to 0 life before she does the same to you.
- **Energy** grows by 1 each of your turns (max 8) and refills fully. Card
  costs sit in the blue gem at each card's top-left corner.
- **Summon:** click a familiar card in your hand (up to 4 per side). Click a
  glowing familiar, then an enemy familiar or the rival's portrait, to attack.
  Defenders bite back with their own attack value.
- **Five elements**, told apart by colour and sigil shape: Fire, Water, Leaf,
  Light and Shadow. Counters deal **+2 damage** — Fire scorches Leaf, Leaf
  drinks Water, Water douses Fire, and Light and Shadow wound each other. The
  ring in the sidebar shows every arrow.
- **Combo chains:** play cards of one element back-to-back and each next one
  costs 1 less energy. Sequencing a hand is half the game.
- **Read the intent:** the badge beside the rival announces her next move —
  a summon, a spell, an attack, even lethal. Freeze the attacker, kill the
  target, or race her face before it lands.
- **Keywords:** Rush attacks immediately, Guard must be attacked first,
  Shield negates one hit, Frozen skips a turn, Lifesteal heals you.
- **21-card pool:** 15 familiars and 6 spells (direct damage, healing rain,
  a petal storm that hits every enemy familiar, a star blessing buff, a
  freezing lullaby, and a moonlit draw), across four rarities.
- Win duels to earn stars, unlock the next rival, and collect a festival
  reward card. Progress is saved in `localStorage`.

**Controls:** mouse for everything; keys `1`–`7` select hand cards, `E` or
`Enter` ends the turn, `H` toggles help, `S` toggles sound, `Esc` deselects.

## Run it

Requires Node.js 22.18 or later for the local server (the game itself is
plain static files any HTTP server can host).

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Open the page in a desktop browser and click **START DUEL**.

## Screenshots

Deterministic poses are built into the game: append `?shot=cover`,
`?shot=title`, `?shot=victory` or `?shot=defeat` (with `&seed=7`) to the URL
to freeze each scene. `shots.json` lists the four captures in `screenshots/`:
a packed mid-duel cover, the title ladder with the full card pool, and the
victory and defeat screens.

## Project layout

- `game/index.html` — the page; `game/src/` holds one module per job:
  `cards.js` (pool and rivals), `elements.js` (counter ring and sigils),
  `state.js`, `battle.js` (rules), `ai.js` (rival and intent), `characters.js`
  (anime portraits), `card-art.js` (card faces and creatures),
  `render-table.js`, `render-hand.js`, `screens.js`, `effects.js`,
  `audio.js` (synthesized WebAudio effects), `input.js`, `shots.js`,
  `layout.js`, `main.js`.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json`. Local check:
  `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
- `serve.ts` — tiny static server for local play.
- `vendor/makefun-game.ts` — the vendored make.fun dossier library.

## License

MIT — see `LICENSE`.
