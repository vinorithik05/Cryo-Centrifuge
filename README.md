<div align="center">
  <img src="assets/images/cryo-emblem.svg" alt="Cryo Centrifuge Emblem" width="96" height="96" />
  <h1>CRYO CENTRIFUGE</h1>
  <p><strong>MASTER THE SPIN. CONQUER THE FROST.</strong></p>
  <p>A five-level 2D sci-fi cryogenic separation adventure built with HTML5 Canvas, CSS3, Vanilla JavaScript, and the Web Audio API.</p>
</div>

---

## Overview

Set inside futuristic cryogenic storage vaults, **CRYO CENTRIFUGE** challenges players to spin density drums inside frost-valve centrifuge arrays and separate mixed ores into matching outer collector rings.

Success requires controlled angular momentum, careful timing, and **indirect rebounds**: ores **must bounce off at least one angled bumper wall** before entering a matching outer collector ring. Direct un-rebounded entries are rejected back into the chamber.

---

## Key Features

- **Five Distinct Playable Levels:** Progressive vault configurations spanning tutorial rooms, split-lane dual chambers, frozen labyrinths, pivoting pressure vaults, and the Cryo Core reactor finale.
- **Physics-Driven Centrifuge Simulation:** Delta-time (`requestAnimationFrame`) simulation featuring angular acceleration, damping, centrifugal force scaled by ore density, rotational fluid coupling, and circle-to-segment vector reflection.
- **Strict Indirect Rebound Rule:** Ores track a `hasRebounded` state—un-armed ores entering a collector ring bounce back inward with a warning, while armed ores glow and score upon matching their target ring.
- **Interactive Frost Valve:** Triggers a cryo surge wave that slows ore velocity, pauses frost fracture cycles, and stabilizes reactor instability in Level 5, complete with live cooldown feedback.
- **Dynamic Frost Fracture Hazards:** Sector-based ice fractures cycle through `DORMANT`, `WARNING`, and `ACTIVE` states (and orbit in higher levels), shattering ores on contact and threatening vault integrity.
- **Complete Sci-Fi Interface & HUD:** Animated menu backdrop, Level Select with progression locking, How To Play manual, Settings panel, Pause/Restart modals, live telemetry log, and real-time Top, Side, and Bottom HUDs.
- **Procedural Web Audio Synthesizer:** Zero-dependency sound effects for rotation hum, ore clashes, bumper rebounds, blocked direct entries, collection chords, fracture warnings/impacts, Frost Valve surges, and victory/failure stings.
- **Local Save Persistence:** Automatically saves unlocked levels, best level scores, career score, accuracy records, and audio/visual settings to `localStorage`.

---

## Five-Level Campaign

| Level | Name | Difficulty | Target Ores | Time Limit | Max Damage | Ore Types | Layout & Hazards |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **1** | **Frost Ignition** | Easy | 6 | 120s | 5 | 2 (`blue`, `orange`) | 1 centrifuge drum, 2 angled bumpers, 2 collectors, 1 slow-cycling fracture, interactive tutorial brief |
| **2** | **Dual Chamber** | Easy - Medium | 10 | 110s | 5 | 3 (`blue`, `orange`, `purple`) | Split-lane divider walls, 3 angled bumpers, 3 collectors, 2 faster-cycling fractures |
| **3** | **Frozen Labyrinth** | Medium | 14 | 100s | 5 | 3 (`blue`, `orange`, `purple`) | 4 narrow maze baffle walls, 4 angled bumpers, 3 collectors, 2 orbiting frost barriers |
| **4** | **Pressure Collapse** | Hard | 18 | 90s | 6 | 4 (`blue`, `orange`, `purple`, `emerald`) | Connected lanes, 4 oscillating/pivoting bumpers, 4 collectors, 3 fast orbiting fractures |
| **5** | **Cryo Core** | Final Challenge | 24 | 100s | 6 | 4 (`blue`, `orange`, `purple`, `emerald`) | Interconnected lanes, 5 angled/pivoting bumpers, 4 collectors, 4 orbiting fractures, live **Reactor Instability** |

---

## Ore Catalog

Each ore type has distinct visual styling, radius, and physical density affecting centrifugal pull and collision impulse:

| Ore Type | Name | Collector Ring | Density | Radius |
| :--- | :--- | :--- | :---: | :---: |
| `blue` | **Cryo-Cobalt** | `BLUE` | `0.90` | `12.5` |
| `orange` | **Pyro-Ferrite** | `ORANGE` | `1.25` | `13.5` |
| `purple` | **Aether-Quartz** | `PURPLE` | `1.08` | `13.0` |
| `emerald` | **Cryo-Beryl** | `EMERALD` | `1.15` | `12.5` |

---

## Controls

### Keyboard
| Key | Action |
| :--- | :--- |
| `←` (`ArrowLeft`) | Rotate centrifuge counterclockwise |
| `→` (`ArrowRight`) | Rotate centrifuge clockwise |
| `Space` | Activate Frost Valve (cryo surge) |
| `P` | Pause or resume gameplay |
| `R` | Restart current level |
| `Esc` | Pause / resume or return from submenus |

### Mouse / On-Screen HUD
- **Rotate Left / Rotate Right:** Click and hold the bottom HUD rotation buttons for continuous spin control.
- **Frost Valve:** Click the bottom **FROST VALVE** button when charged.
- **Pause / Restart:** Dedicated bottom HUD utility buttons.

---

## Scoring & Progression Rules

- **Correct Indirect Collection:** `+100` points plus streak bonus (`+25` per consecutive collection, up to `+125`).
- **Wrong Collector Ring:** `-25` points (clamped at `0`), resets streak.
- **Frost Fracture Shatter:** `-30` points (clamped at `0`), resets streak, and reduces Vault Integrity. Reaching the level's damage limit triggers **Game Over**.
- **Level Completion Bonus:** `250 + (Level ID × 75)` plus `5` points per remaining second.
- **Level 5 Cryo Core Stability:** Drains over time (`2.45%/s`) and on fracture impacts (`-12%`); restored by Frost Valve activation (`+20%`) and correct collections (`+6%`).
- **Persistence:** Progress and preferences are stored under `localStorage` key `cryo_centrifuge_save_v1` and can be cleared anytime via **Settings → Reset Data**.

---

## Project Structure

```text
cryo-centrifuge/
├── index.html               # UI shell, HUD panels, and menu/modal screens
├── style.css                # Cryogenic sci-fi styling and responsive breakpoints
├── game.js                  # Game engine, physics, 5 levels, Web Audio, and renderer
├── README.md                # Project documentation
└── assets/
    ├── images/
    │   └── cryo-emblem.svg  # Facility emblem & favicon
    └── sounds/              # Reserved directory (audio is synthesized via Web Audio API)
```

---

## Running Locally

No build tools, package managers, or external servers are required.

### Option 1: Open Directly in Browser
1. Clone or download the repository.
2. Open `index.html` in a modern desktop browser (Chrome, Edge, Firefox, or Safari).

### Option 2: Serve via Local HTTP Server
```bash
# Using Node.js
npx serve .

# Or using Python 3
python -m http.server 8080
```
Then visit `http://localhost:8080` (or the port printed in your terminal).

---

## Technical Architecture

Key engine modules inside `game.js`:
- **State & Persistence:** `initGame()`, `loadProgress()`, `saveProgress()`, `setState()`, `applySettingsToEngine()`
- **Level & Simulation Loop:** `loadLevel()`, `restartLevel()`, `updateGame()`, `updateCentrifuge()`, `updateOres()`, `activateFrostValve()`
- **Physics & Collisions:** `checkBumperCollisions()`, `checkFrostCollisions()`, `checkCollectorCollisions()`, `closestPointOnSegment()`, `getWorldSegmentEndpoints()`
- **Outcome & HUD:** `completeLevel()`, `gameOver()`, `updateHUD()`, `computeAccuracy()`
- **Canvas Rendering:** `renderGame()`, `renderVaultCasing()`, `renderCollectorRings()`, `renderFrostFractures()`, `renderRotatingMachinery()`, `renderLaneWallsAndBumpers()`, `renderOres()`, `renderParticles()`
