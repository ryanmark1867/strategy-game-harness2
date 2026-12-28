# Europe Aflame2

A browser-based WW2 European theater hex-grid strategy game built with vanilla HTML, CSS, Canvas, and ES modules (no bundler or external dependencies).

![Europe Aflame2 — Western Europe theater](screenshots/france-theater.png)

## Overview

- **Theater & Scale**: `82×63` pointy-top hex grid (`5,166` hexes) spanning **Trondheim** (north) to **Asyut, Egypt** (south) and the **coast off Portugal** (west) to the **Ural Mountains** (east). **Belgium** covers **7 hexes**. Inland polygon gaps are automatically flood-filled so no stray inland sea hexes appear.
- **Terrain & Cities**: `SEA`, `COAST`, `CLEAR`, `FOREST`, `MOUNTAIN`, `MARSH`, `DESERT`, `CITY`, and `CAPITAL` hexes across 60+ historical cities. Shore hexes are tagged for naval bombardment.
- **1939 Railways (with Break-of-Gauge)**: **60 deduplicated railway links** across Europe, separated by historical gauge so incompatible borders are not connected:
  - **Standard Gauge (`STD`, 45 links)**: Western/Central Europe, UK, Norway/Sweden, Turkey, Egypt, and French North Africa.
  - **Iberian Gauge (`IBE`, 2 links)**: Spain & Portugal (no link to France).
  - **Russian Gauge (`RUS`, 12 links)**: Soviet Union & Finland (no link across Poland/Romania borders).
  - **Irish Gauge (`IRE`, 1 link)**: Dublin–Belfast.
- **Square NATO-Inspired Counters**:
  - **Land**: Infantry (`INF`), Armour (`ARM`), Artillery (`ART`)
  - **Naval**: Destroyer (`DD`), Battleship (`BB`), Submarine (`SUB`), Aircraft Carrier (`CV`)
  - **Air**: Fighter Squadron (`FTR`), Bomber Squadron (`BMB`)
  - Each counter displays **`ATK-DEF-MOV`** (Attack strength, Defence strength, Max hexes per turn).
- **Stacking**: Friendly and allied units can stack in the same hex, with a stack count badge and a unit picker in the right-hand inspector.
- **Major Powers**: Play single-player as the **UK**, **France**, **Italy**, **Germany**, **Soviet Union**, or **US** against historical enemies controlled by the AI.
- **Scenarios**:
  - **Sept 1, 1939** — Invasion of Poland (*Fall Weiss*)
  - **April 1, 1940** — *Weserübung* & Case Yellow
  - **June 1, 1941** — Eve of Operation Barbarossa
  - **June 1, 1944** — Overlord (D-Day)
- **Turn Scale**: 1 turn = **1 month**, with **Movement Phase → Combat Phase → End Turn**, BRP production income from controlled cities/capitals, zones of control, and victory checks based on revised Avalon Hill *Third Reich* defaults.

## Controls & Modes

- **Select / Inspect**: Left-click any hex. Click a unit card in the right-hand stack list to select it.
- **Move (Movement Phase)**: Select a friendly unit and left-click a green highlighted hex.
  - **Rail Movement**: Ground units (`INF`, `ARM`, `ART`) starting their move in a city with rail access can move up to **2× their normal movement** along connected rail lines of the same gauge.
  - **Air Movement**: Air units can only end movement on **friendly cities (aerodromes)** or **adjacent to enemy units**. At the end of the Combat Phase, any surviving air unit not on a friendly city **automatically returns to its starting city**.
- **Attack (Combat Phase)**: **Right-click** a friendly unit adjacent to an enemy to arm it, then **right-click** the adjacent enemy unit to attack. Press `Esc` to cancel.
- **Battle Royale**: During the Combat Phase, select an enemy hex with 2+ eligible adjacent friendly units and click **Battle Royale!** in the right-hand inspector to sum all attacking strength (including 2× bonuses) against total defending strength.
- **Build Units (Ghost Counters)**: Click **Build** during the Movement Phase to spend BRPs and queue a unit in a friendly city. Queued builds appear on the map as **dashed ghost counters** with a `T-N` countdown (`1` mo for `INF`/`DD`, `2` mo for `ARM`/`ART`/`SUB`/`FTR`/`BMB`, `3` mo for `BB`/`CV`) that decrements each turn until deployment.
- **Diplomacy**: Click **Diplomacy** to inspect coalition alignments (`ALLIES`, `AXIS`, `NEUTRAL`) and **Declare War** on neutral powers (entering them on the opposing side).
- **Pan & Zoom**: Drag empty space (or middle-drag) to pan. Scroll the mouse wheel or use the `+`, `−`, and `Fit` buttons to zoom.

### Combat Rules & Formula

```text
Result = Effective Attacker ATK − Defender DEF
```

- **Positive (`> 0`)**: Subtract `Result` from the defender's **DEF** (destroyed at `≤ 0`).
- **Negative (`< 0`)**: Subtract `|Result|` from the attacker's **ATK** (destroyed at `≤ 0`).
- **Zero (`= 0`)**: Stalemate (no strength lost).

Special rules:
- **Fighters (`FTR`)**: Attack enemy fighters and bombers only.
- **Bombers (`BMB`)**: Attack **unmoved** enemy fighters (at aerodromes), ground units, and sea units — gets **2× ATK** when attacking ground/sea hexes with no enemy fighters present.
- **Artillery (`ART`)**: Attacks adjacent enemy units (1 hex away) at **2× ATK**.
- **Battleships (`BB`)**: Can attack naval units and enemy land units on **shore hexes**.

## Running the Game

### Running Online

Play directly in your browser (no installation required):

https://ryanmark1867.github.io/strategy-game-harness2/

### Running Locally

Requires [Node.js](https://nodejs.org/). No `npm install` is needed.

```bash
npm start
```

Open `http://localhost:8080` in your browser (press `F11` for full screen).

## Demo Video

[![Europe Aflame - Alternate Version Demo](https://img.youtube.com/vi/4Ja884ayNGE/maxresdefault.jpg)](https://youtu.be/4Ja884ayNGE)

## Project Structure

```text
.
├── index.html          # App layout, HUD, modals
├── styles.css          # Dark tactical UI styling
├── server.js           # Zero-dependency local HTTP server
├── package.json        # npm start script (ES modules)
└── js/
    ├── constants.js    # Factions, unit types, build times, terrain, scenarios, map bounds
    ├── hex.js          # Pointy-top hex math & neighbor/distance helpers
    ├── geography.js    # Country polygons, cities, terrain zones, 1939 rail lines
    ├── map.js          # Grid generation, inland-hole fill, rail pathfinding, Belgium check
    ├── scenarios.js    # Initial borders, BRPs, and OOBs for all 4 start dates
    ├── engine.js       # Turn phases, rail/air movement, ZOC, combat, Battle Royale, diplomacy, ghost builds
    ├── ai.js           # AI movement, unit builds, and combat
    ├── renderer.js     # HTML5 Canvas map, rail lines, ghost counters, and square NATO counters
    └── main.js         # UI wiring, input handling, and game loop
```

## License

This project is licensed under the [MIT License](https://opensource.org/licenses/MIT). Copyright (c) 2026 Ryan Mark (`ryanmark1867`).
