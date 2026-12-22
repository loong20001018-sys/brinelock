# BRINELOCK — flood the diving bell to float high keys into reach, while every inch drowns low locks, tilts the bell and steals your air · 5 locks · 8 tools · 5 water levels

## Hook

You are sealed inside a riveted brass diving bell resting 32 meters down on the sea floor. The only way out is the **Crown Hatch** overhead — pinned shut by 4.2 ATM of external sea pressure and far out of reach. Every lock you open forces you to flood the bell deeper: rising translucent brine floats heavy crates and keys up into reach, unseals pressure-gated caches, and equalizes hatch pressure — but every rising inch drowns low locks, **lists the bell to port** (rolling a heavy iron ballast sled across the lower intake & cache), and compresses your shrinking air pocket. **Flooding is both the key and the threat.**

## At a Glance

- **5 Physics-Coupled Locks**:
  1. **Lock 1 — Rotary Brass Pressure Dial + Floor Bilge Locker (`L1 ANKLE`)**: Flood to L1 Ankle to align the glass sight-tube cork bobber with the stenciled Plimsoll code (`3 · 8 · 11`), dial the 3 stops in order, and pop the bilge locker before deeper water drowns it.
  2. **Lock 2 — Tethered Buoy-Crate + Sheer-Pin Catch (`L2 WAIST`)**: Snip the floor tether chain, strap on the Cork Float, and flood to L2 Waist so Archimedes buoyancy slams the crate into the mid-shelf sheer-pin catch and snaps it open.
  3. **Lock 3 — Submerged Floor Pressure-Cache (`L2 WAIST+`, `≥2.5 ATM`)**: Hydrostatic pressure unseals the recessed sea-floor diaphragm cache once submerged at L2 Waist — but the bell's `5°` port list rolls the iron Ballast Sled over the grate until you wedge it clear with the Iron Chock, then fish out the Hoist Crank with the Long Hook.
  4. **Lock 4 — Overhead Counterweight Chain-Hoist Gate (`L3 CHEST`)**: Flood to L3 Chest (`7.5°` list) so the floating buoy-crate rides high enough to reach the overhead counterweight hoist; crank it open with the Hoist Crank to claim the Hatch Dog-Key.
  5. **Lock 5 — Crown Escape Hatch (`L4 CROWN`, `4.2 ATM EQ`)**: Flood to L4 Crown (`9.5°` list, thin air pocket draining over ~90s), ride the buoyant crate up to the equalized hatch, release the dogs with the Hatch Dog-Key, and spin the hatch wheel (or set the Rotary Dial to `12 · EQ`) to blow open into sunlight.
- **8 Real Tools**: `1` Wrench · `2` Valve Key · `3` Bolt-Cutter · `4` Cork Float · `5` Long Hook · `6` Iron Chock · `7` Hoist Crank · `8` Hatch Dog-Key
- **5 Water Levels**:
  - `L0 DRY` — 100% Air · 1.0 ATM · `0.0°` List
  - `L1 ANKLE` — 84% Air · 1.8 ATM · `2.5°` List
  - `L2 WAIST` — 66% Air · 2.7 ATM · `5.0°` List *(Ballast Sled creeps onto Lock 3 Cache)*
  - `L3 CHEST` — 48% Air · 3.5 ATM · `7.5°` List *(Unchocked Sled jams Sea-Cock & Cache!)*
  - `L4 CROWN` — 32% Air (~90s steady drain) · 4.2 ATM Equalized · `9.5°` List

## How to Play & Puzzle Chain

1. **Dry Deck (`L0 DRY`)**: Take **Wrench `[1]`** from the wall hook; open the wall cabinet for **Valve Key `[2]`**; unbolt the lower-left intake cover with the Wrench; unlock the sea-cock wheel with the Valve Key; turn it to flood to **`L1 ANKLE`**.
2. **Lock 1 (Dial + Bilge Locker)**: At L1 Ankle, the sight-tube bobber aligns with `3 · 8 · 11` on the stenciled Plimsoll board. Turn the rotary brass dial to `3 → 8 → 11` to pop the bilge locker and collect **Bolt-Cutter `[3]`** and **Cork Float `[4]`**. *(Drowned by early flood? Press `B` Blowdown to recover.)*
3. **Lock 2 (Buoy-Crate + Sheer-Pin)**: Snip the crate's iron chain with Bolt-Cutter `[3]`, strap on Cork Float `[4]`, and flood to **`L2 WAIST`**. Upward buoyancy snaps the sheer-pin catch, yielding **Long Hook `[5]`** and **Iron Chock `[6]`**.
4. **Bell List Backlash + Lock 3 (Floor Pressure-Cache)**: At `5°` list, the iron **Ballast Sled** rolls port over the Lock 3 Floor Cache (and at `7.5°` list jams the sea-cock too — `B` Blowdown always recovers). Click the sled to wedge it starboard with **Iron Chock `[6]`**, then use **Long Hook `[5]`** on the unsealed `≥2.5 ATM` floor cache to fish out **Hoist Crank `[7]`**.
5. **Lock 4 (Overhead Counterweight Hoist)**: Use Long Hook `[5]` on the submerged sea-cock wheel to flood to **`L3 CHEST`**. Ride the buoyant crate up to the upper-left Chain-Hoist and crank it with **Hoist Crank `[7]`** for **Hatch Dog-Key `[8]`**.
6. **Lock 5 (Crown Escape Hatch)**: Hook the sea-cock once more to flood to **`L4 CROWN`**. Pressure equalizes at `4.2 ATM` as the thin crown air pocket drains (~90s). Unlock the dogs with **Hatch Dog-Key `[8]`**, then spin the hatch wheel (or dial to `12 · EQ`) to blow open and escape!

## Controls

| Input | Action |
| --- | --- |
| **Left Click** | Interact with fixtures/tools (auto-uses owned tool) or select inventory slot |
| **Click / Drag Dial** | Turn the 12-stop rotary brass pressure dial directly |
| **`1` – `8`** | Select / toggle inventory tool |
| **`A` / `D` or `←` / `→`** | Step rotary brass dial counter-clockwise / clockwise (`Space` latches immediately) |
| **`H`** | Show contextual next-step hint and pulse target |
| **`?`** | Toggle diving bell manual & controls overlay |
| **`B`** | Emergency Blowdown — lowers water 1 level & eases bell tilt (+15s penalty, zero soft-locks) |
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
- `game/src/constants.js` — Logical geometry, 5 water levels, 8 tools, fixture coordinates
- `game/src/waterSystem.js` — Continuous water height simulation, inflow/blowdown easing, tilted meniscus waves
- `game/src/tiltSystem.js` — Bell port list/tilt angle, lamp pendulum swing, sliding ballast sled & chock/block rules
- `game/src/buoyancySystem.js` — Archimedes buoyancy physics, wave tilt torque, tether chain constraint, bobber & debris
- `game/src/pressureSystem.js` — External sea pressure vs Boyle-compressed internal ATM, Lock 3 diaphragm & Lock 5 equalization
- `game/src/oxygenSystem.js` — Air pocket volume across 5 water levels, Level 4 Crown drain (~90s), low-air warning & fail
- `game/src/submersionSystem.js` — Drowned fixture detection, hoist/hatch crate reachability, ballast sled blocking rules
- `game/src/dialLock.js` — 12-stop rotary brass dial spring physics, click/drag/key stepping, 3-stop tumbler & EQ trigger
- `game/src/bilgeLocker.js` — Lock 1 floor bilge locker latch, lid hinge animation, tool pickup
- `game/src/buoyCrate.js` — Lock 2 chained buoy-crate, cork float strapping, sheer-pin collision snap & pickup
- `game/src/crownHatch.js` — Lock 5 crown hatch dog release, wheel spin, blow-open & sunbeam light shaft
- `game/src/clueBoard.js` — Stenciled 5-level bulkhead Plimsoll depth markings & sight-tube bobber alignment
- `game/src/inventoryStore.js` — 8-slot tool inventory, selection state, forgiving auto-use resolution
- `game/src/hotspotRegistry.js` — Declarative hit-testing and contextual hover labels for all 5 locks and fixtures
- `game/src/hintSystem.js` — Live state-aware 5-lock hint engine with tilt-jam & Blowdown recovery guidance
- `game/src/gameState.js` — Central simulation loop coordinating physics, all 5 locks, ballast backlash, FX & grading
- `game/src/soundSynth.js` — Procedural WebAudio synthesizer (valves, flood rush, blowdown hiss, dial clicks, snaps, hatch boom)
- `game/src/hullRenderer.js` — Abyssal ocean backdrop, fish silhouettes, light rays, riveted brass hull, tilted lamp & ballast rails
- `game/src/entityRenderer.js` — Procedural fixtures: Locks 1–5, ballast sled, inclinometer, sight-tube, Plimsoll board, rotary dial
- `game/src/waterRenderer.js` — Translucent teal tilted brine, animated meniscus foam waves, underwater caustics, floating debris
- `game/src/fxRenderer.js` — Rising bubbles, inflow jet, sparks/steam particles, escape sunbeam, hover labels, low-air pulse
- `game/src/hudRenderer.js` — Top HUD strip (air, 5 depth pips, 5 lock pips, list/ATM, timer), 8-slot inventory, overlays
- `game/src/inputController.js` — Unified mouse pointer, dial drag, HUD/inventory click, and keyboard (`1-8`, `A/D`, `H`, `B`, `R`, `M`)
- `game/src/shotPresets.js` — Frozen deterministic screenshot scenes (`cover`, `dial`, `menu`, `results`)
- `game/src/main.js` — Canvas DPR setup, fixed-timestep loop, `?shot=` freeze bootstrap
- `main.ts` — Node 22 stdlib entry packager invoking `./vendor/makefun-game.ts`
- `serve.ts` — Local static development server for `game/`
- `shots.json` — Screenshot capture manifest (`1-cover.jpg` .. `4-results.jpg`)

<!-- badges -->

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/loong20001018-sys/brinelock/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/loong20001018-sys/brinelock/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/reward?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
