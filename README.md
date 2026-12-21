# BRINELOCK — flood the diving bell to float high keys into reach, while every inch drowns low locks and steals your air · 3 locks · 6 tools · 4 water levels

## Hook

You are sealed inside a riveted brass diving bell resting 32 meters down on the sea floor. The only way out is the **Crown Hatch** overhead — pinned shut by 4.2 ATM of external sea pressure and far out of reach. Every lock you open forces you to flood the bell deeper: rising translucent brine floats heavy crates and keys up into reach and equalizes hatch pressure, but drowns low locks/valves and compresses your shrinking air pocket. **Flooding is both the key and the threat.**

## At a Glance

- **3 Locks**:
  1. **Lock 1 — Rotary Brass Pressure Dial + Floor Bilge Locker**: Flood to Level 1 Ankle to align the glass sight-tube bobber with the stenciled bulkhead Plimsoll markings (`3 · 8 · 11`), dial the 3 stops in order, and pop the bilge locker before deeper water drowns it.
  2. **Lock 2 — Tethered Buoy-Crate + Sheer-Pin Catch**: Cut the iron floor chain, strap on the Cork Float to boost buoyancy, and flood to Level 2 Waist so upward Archimedes lift slams the crate into the mid-shelf sheer-pin catch and snaps it open.
  3. **Lock 3 — Crown Escape Hatch**: Reach the submerged sea-cock valve with the Long Hook to flood to Level 3 Crown, ride the buoyant crate up into the thin compressed air pocket as internal pressure equalizes to 4.2 ATM, unlock the hatch dogs, and spin the hatch wheel (or dial to `12 · EQ`) to blow open into open light.
- **6 Tools**: `1` Wrench · `2` Valve Key · `3` Bolt-Cutter · `4` Cork Float · `5` Long Hook · `6` Hatch Dog-Key
- **4 Water Levels**: `L0 DRY` (100% Air, 1.0 ATM) → `L1 ANKLE` (82% Air, 1.9 ATM) → `L2 WAIST` (62% Air, 3.1 ATM) → `L3 CROWN` (38% Air + ~90s steady drain, 4.2 ATM Equalized)

## How to Play & Puzzle Chain

1. **Dry Deck (Level 0)**: Take the **Wrench** from the upper-left wall hook; open the brass wall cabinet and take the **Valve Key**; unbolt the lower-left intake cover with the Wrench; unlock the sea-cock wheel with the Valve Key; turn the wheel to flood to **Level 1 Ankle**.
2. **Lock 1 (Dial + Floor Bilge Locker)**: Rising water floats the cork bobber in the glass sight-tube up to align with the stenciled Plimsoll depth mark `3 · 8 · 11` (visible in plain sight from second 1). Turn the rotary brass pressure dial to `3 → 8 → 11` in order to pop the bilge locker and collect the **Bolt-Cutter** and **Cork Float**. *(Flood past Level 1 too early and the locker drowns — press `B` Blowdown to drop back down with a +15s penalty.)*
3. **Lock 2 (Buoy-Crate + Sheer-Pin)**: Snip the crate's iron chain with the Bolt-Cutter, strap on the Cork Float, and flood to **Level 2 Waist**. Buoyant lift drives the crate into the mid-shelf sheer-pin catch, snapping the lid open to yield the **Hatch Dog-Key** and **Long Hook** while submerging the low sea-cock wheel.
4. **Lock 3 (Crown Hatch)**: Use the **Long Hook** to turn the submerged sea-cock wheel and flood to **Level 3 Crown**. Your air pocket compresses into an urgent band (~90s drain), internal pressure equalizes at 4.2 ATM, and the floating crate lifts you to the Crown Hatch. Release the hatch dogs with the **Hatch Dog-Key**, then spin the hatch wheel (or turn the pressure dial to `12 · EQ`) to blow the hatch and escape!

## Controls

| Input | Action |
| --- | --- |
| **Left Click** | Interact with fixtures/tools (auto-uses required owned tool) or select inventory slot |
| **Click / Drag Dial** | Turn the 12-stop rotary brass pressure dial directly |
| **`1` – `6`** | Select / toggle inventory tool |
| **`A` / `D` or `←` / `→`** | Step rotary brass dial counter-clockwise / clockwise (`Space` latches immediately) |
| **`H`** | Show contextual next-step hint and highlight target |
| **`?`** | Toggle diving bell manual & controls overlay |
| **`B`** | Emergency Blowdown — lowers water 1 level (+15s time penalty, prevents soft-locks) |
| **`M`** | Mute / unmute procedural WebAudio synthesizer |
| **`R`** | Reset dive from Dry Deck |
| **`Enter`** | Start dive from title screen / restart on results or fail screen |

## Running Locally

```bash
node serve.ts
# Open http://localhost:8080
```

Deterministic screenshot presets: `?shot=cover`, `?shot=dial`, `?shot=menu`, `?shot=results`.

## File Map

- `game/index.html`, `game/style.css` — Single-frame 1280×800 offline canvas shell (zero external assets/requests)
- `game/src/constants.js` — Logical geometry, bell hull layout, water level specs, tool catalog, palette
- `game/src/waterSystem.js` — Continuous water height simulation, inflow/blowdown easing, meniscus wave harmonics
- `game/src/buoyancySystem.js` — Archimedes buoyancy physics, wave tilt torque, tether chain constraint, bobber & debris
- `game/src/pressureSystem.js` — External sea pressure vs Boyle-compressed internal air pocket & equalization threshold
- `game/src/oxygenSystem.js` — Air pocket volume from water height, Level 3 Crown drain (~90s), low-air warning & fail
- `game/src/submersionSystem.js` — Per-fixture submersion & reachability rules (drowned bilge locker, submerged valve, hatch reach)
- `game/src/dialLock.js` — 12-stop rotary brass dial spring physics, click/drag/key stepping, 3-stop tumbler & EQ trigger
- `game/src/bilgeLocker.js` — Lock 1 floor bilge locker latch, lid hinge animation, tool pickup
- `game/src/buoyCrate.js` — Lock 2 chained buoy-crate, cork float strapping, sheer-pin collision snap & pickup
- `game/src/crownHatch.js` — Lock 3 crown hatch dog release, wheel spin, blow-open & sunbeam light shaft
- `game/src/clueBoard.js` — Stenciled bulkhead Plimsoll depth markings & sight-tube bobber alignment
- `game/src/inventoryStore.js` — 6-slot tool inventory, selection state, forgiving auto-use resolution
- `game/src/hotspotRegistry.js` — Declarative hit-testing and contextual hover labels for all room fixtures
- `game/src/hintSystem.js` — Live state-aware hint generator with Blowdown recovery guidance
- `game/src/gameState.js` — Central simulation loop coordinating physics, puzzles, FX, blowdown penalty & grading
- `game/src/soundSynth.js` — Procedural WebAudio synthesizer (valves, flood rush, blowdown hiss, dial clicks, snaps, hatch boom)
- `game/src/hullRenderer.js` — Abyssal ocean backdrop, fish silhouettes, light rays, riveted brass diving bell cutaway
- `game/src/entityRenderer.js` — Procedural brass/iron fixtures, rotary dial, sight-tube, Plimsoll board, locker, crate, hatch
- `game/src/waterRenderer.js` — Translucent teal brine, animated meniscus foam waves, underwater caustics, floating debris
- `game/src/fxRenderer.js` — Rising bubbles, inflow jet, sparks/steam particles, escape sunbeam, hover labels, low-air pulse
- `game/src/hudRenderer.js` — Top HUD strip, narration bar, 6-slot riveted inventory bar, Title / Help / Results / Fail overlays
- `game/src/inputController.js` — Unified mouse pointer, dial drag, HUD/inventory click, and keyboard handler
- `game/src/shotPresets.js` — Frozen deterministic screenshot scenes (`cover`, `dial`, `menu`, `results`)
- `game/src/main.js` — Canvas DPR setup, fixed-timestep loop, `?shot=` freeze bootstrap
- `main.ts` — Node 22 stdlib entry packager invoking `./vendor/makefun-game.ts`
- `serve.ts` — Local static development server for `game/`
- `shots.json` — Screenshot capture manifest (`1-cover.jpg` .. `4-results.jpg`)

<!-- badges -->

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/loong20001018-sys/brinelock/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/loong20001018-sys/brinelock/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
