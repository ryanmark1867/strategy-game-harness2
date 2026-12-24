import { UNIT_TYPES } from './constants.js';
import { hexDistance, parseKey } from './hex.js';
import {
  areEnemies,
  getEnemyUnitsAdjacent,
  getReachableHexes,
  moveUnit,
  queueBuild,
  resolveCombat,
} from './engine.js';

export function runAITurn(state) {
  const power = state.activePower;
  const myUnits = state.units.filter((u) => u.owner === power);
  const enemies = state.units.filter((u) => areEnemies(state, power, u.owner));
  const enemyCities = [...state.map.hexes.values()].filter((h) => h.city && areEnemies(state, power, h.owner));

  // 1. Movement Phase
  for (const unit of myUnits) {
    if (unit.movesLeft <= 0) continue;
    const reachable = getReachableHexes(state, unit);
    if (reachable.size === 0) continue;

    // Pick best target to advance toward
    let targetHex = null;
    if (unit.domain === 'land') {
      // Nearest enemy city or enemy land unit
      let bestDist = Infinity;
      for (const c of enemyCities) {
        const d = hexDistance(unit, c);
        if (d < bestDist) { bestDist = d; targetHex = c; }
      }
      if (!targetHex) {
        for (const e of enemies) {
          if (e.domain !== 'land') continue;
          const d = hexDistance(unit, e);
          if (d < bestDist) { bestDist = d; targetHex = e; }
        }
      }
    } else if (unit.domain === 'naval') {
      let bestDist = Infinity;
      for (const e of enemies) {
        if (e.domain !== 'naval') continue;
        const d = hexDistance(unit, e);
        if (d < bestDist) { bestDist = d; targetHex = e; }
      }
    } else {
      let bestDist = Infinity;
      for (const e of enemies) {
        const d = hexDistance(unit, e);
        if (d < bestDist) { bestDist = d; targetHex = e; }
      }
    }

    if (!targetHex) continue;

    let bestMove = null;
    let bestScore = -Infinity;
    const curDist = hexDistance(unit, targetHex);

    for (const [k] of reachable.entries()) {
      const p = parseKey(k);
      const h = state.map.grid[p.row][p.col];
      const d = hexDistance(p, targetHex);
      let score = (curDist - d) * 10;
      if (unit.domain === 'land' && h.city && areEnemies(state, power, h.owner)) {
        score += 120; // Huge bonus for capturing enemy city
      }
      if (d === 1 && unit.atk >= 4) {
        score += 6; // Prefer engaging
      }
      if (score > bestScore) {
        bestScore = score;
        bestMove = p;
      }
    }

    if (bestMove && bestScore > 0) {
      moveUnit(state, unit.id, bestMove.col, bestMove.row);
    }
  }

  // 2. Build reinforcements in controlled home cities (if enough BRPs)
  const myCities = [...state.map.hexes.values()].filter((h) => h.city && h.owner === power);
  if (myCities.length > 0 && (state.brp[power] || 0) >= 18) {
    const pickType = Math.random() < 0.4 ? 'ARM' : Math.random() < 0.75 ? 'INF' : 'FTR';
    if ((state.brp[power] || 0) >= UNIT_TYPES[pickType].cost) {
      const city = myCities[Math.floor(Math.random() * myCities.length)];
      queueBuild(state, power, pickType, city.col, city.row);
    }
  }
}

export function runAICombat(state) {
  const power = state.activePower;
  const myUnits = state.units.filter((u) => u.owner === power && !u.hasAttacked);

  for (const unit of myUnits) {
    if (!state.units.includes(unit)) continue;
    const adjEnemies = getEnemyUnitsAdjacent(state, unit);
    if (adjEnemies.length === 0) continue;

    // Pick best target where atk >= def (or highest atk - def)
    let bestTarget = null;
    let bestDiff = -Infinity;
    for (const e of adjEnemies) {
      const diff = unit.atk - e.def;
      if (diff > bestDiff) {
        bestDiff = diff;
        bestTarget = e;
      }
    }
    if (bestTarget && bestDiff >= 0) {
      resolveCombat(state, unit.id, bestTarget.id);
    }
  }
}
