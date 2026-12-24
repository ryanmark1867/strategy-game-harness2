# Europe Aflame2

A browser-based WW2 European theater hex-grid strategy game built with vanilla HTML, CSS, Canvas, and ES modules (no bundler or external dependencies).

## Overview

- **Theater & Scale**: `72×56` pointy-top hex grid (`4,032` hexes) spanning **Trondheim** (north) to **Asyut, Egypt** (south) and the **coast off Portugal** (west) to the **Ural Mountains** (east). **Belgium** covers **8 hexes**.
- **Terrain & Cities**: `SEA`, `COAST`, `CLEAR`, `FOREST`, `MOUNTAIN`, `MARSH`, `DESERT`, `CITY`, and `CAPITAL` hexes across 60+ historical cities.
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
- **Turn Scale**: 1 turn = **1 month**, with **Movement Phase → Combat Phase → End Turn**, BRP production income from controlled cities/capitals, unit builds, zones of control, and victory checks based on revised Avalon Hill *Third Reich* defaults.

## Controls

- **Select / Inspect**: Left-click any hex. Click a unit card in the right-hand stack list to select it.
- **Move (Movement Phase)**: Select a friendly unit and left-click a green highlighted hex.
- **Attack (Combat Phase)**: **Right-click** a friendly unit adjacent to an enemy to arm it, then **right-click** the adjacent enemy unit to attack. Press `Esc` to cancel.
- **Pan & Zoom**: Drag empty space (or middle-drag) to pan. Scroll the mouse wheel or use the `+`, `−`, and `Fit` buttons to zoom.

### Combat Formula

```text
Result = Attacker ATK − Defender DEF
```

- **Positive (`> 0`)**: Subtract `Result` from the defender's **DEF** (destroyed at `≤ 0`).
- **Negative (`< 0`)**: Subtract `|Result|` from the attacker's **ATK** (destroyed at `≤ 0`).
- **Zero (`= 0`)**: Stalemate (no strength lost).

## Running Locally

Requires [Node.js](https://nodejs.org/). No `npm install` is needed.

```bash
npm start
```

Open `http://localhost:8080` in your browser (press `F11` for full screen).

## Project Structure

```text
.
├── index.html          # App layout, HUD, modals
├── styles.css          # Dark tactical UI styling
├── server.js           # Zero-dependency local HTTP server
├── package.json        # npm start script (ES modules)
└── js/
    ├── constants.js    # Factions, unit types, terrain, scenarios, map bounds
    ├── hex.js          # Pointy-top hex math & neighbor/distance helpers
    ├── geography.js    # Country polygons, cities, mountain/forest/marsh zones
    ├── map.js          # Grid generation & Belgium scale check
    ├── scenarios.js    # Initial borders, BRPs, and OOBs for all 4 start dates
    ├── engine.js       # Turn phases, movement, ZOC, stacking, combat, builds
    ├── ai.js           # AI movement, unit builds, and combat
    ├── renderer.js     # HTML5 Canvas map & square counter renderer
    └── main.js         # UI wiring, input handling, and game loop
```
