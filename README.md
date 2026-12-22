# BRINELOCK — flood the diving bell to float high keys into reach, while every inch drowns low locks, tilts the bell and steals your air · 5 locks · 8 tools · 5 water levels

## Hook

You are a brass-helmet deep-sea diver sealed inside a riveted caisson 32 meters down on the ocean floor. The only exit is the **Crown Hatch** overhead — pinned shut by 4.2 ATM of external sea pressure and far out of reach. Every lock you open forces you to flood the bell deeper: rising deep-teal brine floats your cork-rigged crate (with you riding atop it) up toward overhead keys, unseals pressure-gated floor caches, and equalizes hatch pressure — while every inch drowns low locks, **visibly leans the whole diving bell to port** (rolling a heavy iron ballast sled across the lower intake & cache), and compresses your bright crown air dome. **Flooding is both the key and the threat.**

## At a Glance

- **State-Driven Brass-Helmet Diver**: Stands on the deck while dry, rides atop the floating cork buoy-crate as water rises, reaches eagerly toward the gleaming gold key inside Lock 4 Hoist at L3 Chest, and ascends through the open Crown Hatch at L4 Crown with an umbilical air hose connected to the crown air pocket.
- **5 Physics-Coupled Locks**:
  1. **Lock 1 — Rotary Brass Pressure Dial + Floor Bilge Locker (`L1 ANKLE`)**: Align the sight-tube bobber with the stenciled Plimsoll code (`3 · 8 · 11`), dial the 3 stops in order, and pop the bilge locker before deeper water drowns it.
  2. **Lock 2 — Tethered Buoy-Crate + Sheer-Pin Catch (`L2 WAIST`)**: Cut the floor chain, strap on the Cork Float, and flood to L2 Waist so Archimedes buoyancy slams the crate into the mid-shelf sheer-pin catch.
  3. **Lock 3 — Submerged Floor Pressure-Cache (`L2 WAIST+`, `≥2.5 ATM`)**: Hydrostatic pressure unseals the recessed floor diaphragm cache once submerged — wedge the tilting Ballast Sled clear with the Iron Chock, then fish out the Hoist Crank with the Long Hook.
  4. **Lock 4 — Overhead Counterweight Chain-Hoist (`L3 CHEST`)**: Flood to L3 Chest (`7.5°` list) so the buoyant crate lifts the diver within reach of the overhead counterweight hoist; crank it with the Hoist Crank to claim the Hatch Dog-Key.
  5. **Lock 5 — Crown Escape Hatch (`L4 CROWN`, `4.2 ATM EQ`)**: Flood to L4 Crown (`9.5°` list, thin air dome draining over ~90s), release the hatch dogs with the Hatch Dog-Key, and spin the hatch wheel (or set Dial to `12 · EQ`) to blow open into sunlight.
- **8 Real Tools**: `1` Wrench · `2` Valve Key · `3` Bolt-Cutter · `4` Cork Float · `5` Long Hook · `6` Iron Chock · `7` Hoist Crank · `8` Hatch Dog-Key
- **5 Water Levels**: `L0 DRY` (`100%` Air, `0.0°`) → `L1 ANKLE` (`84%`, `2.5°`) → `L2 WAIST` (`66%`, `5.0°`) → `L3 CHEST` (`48%`, `7.5°`) → `L4 CROWN` (`32%` + ~90s drain, `4.2 ATM EQ`, `9.5°`)

## Puzzle Chain

1. **Dry Deck (`L0 DRY`)**: Take **Wrench `[1]`** from the wall hook; open the wall cabinet for **Valve Key `[2]`**; unbolt the intake cover; unlock the sea-cock wheel; turn it to flood to **`L1 ANKLE`**.
2. **Lock 1 (Dial + Bilge Locker)**: Read the bobber-aligned Plimsoll code `3 · 8 · 11`, turn the rotary dial to `3 → 8 → 11`, and loot **Bolt-Cutter `[3]`** + **Cork Float `[4]`**. *(Drowned early? Press `B` Blowdown.)*
3. **Lock 2 (Buoy-Crate + Sheer-Pin)**: Snip the crate chain with Bolt-Cutter `[3]`, strap Cork Float `[4]`, and flood to **`L2 WAIST`** to snap the sheer-pin and loot **Long Hook `[5]`** + **Iron Chock `[6]`**.
4. **Bell List Backlash + Lock 3 (Floor Pressure-Cache)**: Under `5°` port list, the iron Ballast Sled rolls onto Lock 3 Cache (and at `7.5°` jams the sea-cock too — `B` Blowdown recovers). Wedge the sled starboard with **Iron Chock `[6]`**, then hook out **Hoist Crank `[7]`** with **Long Hook `[5]`**.
5. **Lock 4 (Overhead Counterweight Hoist)**: Hook the submerged sea-cock to flood to **`L3 CHEST`**. Ride the buoyant crate up to Lock 4 Hoist and crank it with **Hoist Crank `[7]`** for **Hatch Dog-Key `[8]`**.
6. **Lock 5 (Crown Escape Hatch)**: Flood to **`L4 CROWN`** (`4.2 ATM` equalized). Unlock dogs with **Hatch Dog-Key `[8]`**, then spin the hatch wheel (or dial to `12 · EQ`) to escape!

## Controls

| Input | Action |
| --- | --- |
| **Left Click** | Interact with fixtures/tools (auto-uses owned tool) or select inventory slot |
| **Click / Drag Dial** | Turn the 12-stop rotary brass pressure dial (inverse-transformed for hull tilt) |
| **`1` – `8`** | Select / toggle inventory tool |
| **`A` / `D` or `←` / `→`** | Step rotary brass dial (`Space` latches immediately) |
| **`H` / `?`** | Contextual next-step hint + target highlight / Toggle manual overlay |
| **`B`** | Emergency Blowdown — drops 1 water level & eases bell tilt (+15s, zero soft-locks) |
| **`M` / `R` / `Enter`** | Mute WebAudio / Reset from Dry Deck / Start or restart |

## Running Locally

```bash
node serve.ts
# Open http://localhost:8080 (?shot=cover|dial|menu|results)
```

## File Map

- `game/index.html`, `game/style.css` — Single-frame 1280×800 offline canvas shell
- `game/src/constants.js` — Geometry, 5 water levels, 8 tools, fixture coordinates
- `game/src/waterSystem.js` — Continuous water height, inflow/blowdown easing, meniscus waves
- `game/src/tiltSystem.js` — Visible hull rotation transforms, inverse hit-testing, lamp pendulum & ballast sled
- `game/src/buoyancySystem.js` — Archimedes buoyancy, capped crate tilt, tether constraint, bobber & debris
- `game/src/pressureSystem.js` — Boyle internal ATM compression, Lock 3 diaphragm & Lock 5 equalization
- `game/src/oxygenSystem.js` — Air pocket volume across 5 levels, L4 drain (~90s), <50% danger vignette
- `game/src/submersionSystem.js` — Drowned fixtures, hoist/hatch reachability, ballast sled blocks
- `game/src/dialLock.js` — 12-stop rotary brass dial physics, 3-stop tumbler & 12 EQ trigger
- `game/src/bilgeLocker.js`, `buoyCrate.js`, `crownHatch.js`, `clueBoard.js` — Locks 1, 2, 5 & 5-level Plimsoll clue board
- `game/src/inventoryStore.js`, `hotspotRegistry.js`, `hintSystem.js`, `gameState.js` — 8-tool inventory, inverse-tilted hit-testing, hints, simulation loop
- `game/src/soundSynth.js` — Procedural WebAudio synth (valves, flood, blowdown, snaps, hatch boom)
- `game/src/hullRenderer.js` — Kelp/fish ocean backdrop, riveted leaning hull plates, pipes, depth chart, gauge cluster, ballast rails
- `game/src/entityRenderer.js` — Locks 1–5, state-driven brass-helmet diver, gleaming hoist key, sled, inclinometer, dial, foreground plaques
- `game/src/waterRenderer.js`, `fxRenderer.js` — Saturated deep-teal level water, porthole light shafts, caustics, helmet/valve bubble columns, danger vignette
- `game/src/hudRenderer.js` — Simplified bold HUD (AIR %, LIST °, unified Depth+Locks strip, 8-slot inventory, overlays)
- `game/src/inputController.js`, `shotPresets.js`, `main.js` — Input, deterministic shots, tilted-hull render pipeline
- `main.ts`, `serve.ts`, `shots.json` — Node 22 packager, static dev server, screenshot manifest

<!-- badges -->

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/loong20001018-sys/brinelock/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/loong20001018-sys/brinelock/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/reward?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
