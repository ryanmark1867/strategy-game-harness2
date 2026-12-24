import { FACTIONS, MAJOR_POWERS, MONTHS, SCENARIOS, TERRAIN, UNIT_TYPES } from './constants.js';
import { getNeighbors, hexDistance, hexKey } from './hex.js';
import { buildScenarioState, createUnit } from './scenarios.js';

export function areEnemies(state, ownerA, ownerB) {
  if (!ownerA || !ownerB || ownerA === ownerB) return false;
  const sideA = state.alliances[ownerA] || 'NEUTRAL';
  const sideB = state.alliances[ownerB] || 'NEUTRAL';
  if (sideA === 'NEUTRAL' || sideB === 'NEUTRAL') return false;
  return sideA !== sideB;
}

export function areAllies(state, ownerA, ownerB) {
  if (!ownerA || !ownerB) return false;
  if (ownerA === ownerB) return true;
  const sideA = state.alliances[ownerA] || 'NEUTRAL';
  const sideB = state.alliances[ownerB] || 'NEUTRAL';
  return sideA !== 'NEUTRAL' && sideA === sideB;
}

export function getUnitsAt(state, col, row) {
  return state.units.filter((u) => u.col === col && u.row === row);
}

export function getEnemyUnitsAdjacent(state, unit) {
  const nbrs = getNeighbors(unit.col, unit.row, state.map.cols, state.map.rows);
  const enemies = [];
  for (const n of nbrs) {
    for (const other of getUnitsAt(state, n.col, n.row)) {
      if (areEnemies(state, unit.owner, other.owner)) {
        enemies.push(other);
      }
    }
  }
  return enemies;
}

export function isInEnemyZOC(state, unit, col, row) {
  if (unit.domain !== 'land') return false;
  const nbrs = getNeighbors(col, row, state.map.cols, state.map.rows);
  for (const n of nbrs) {
    const others = getUnitsAt(state, n.col, n.row);
    if (others.some((o) => o.domain === 'land' && areEnemies(state, unit.owner, o.owner))) {
      return true;
    }
  }
  return false;
}

export function createNewGame(map, scenarioId, playerPower) {
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];
  const { units, brp, alliances, activePowers } = buildScenarioState(scenario.id, map);

  // Determine turn order starting with player's power or historical Axis first
  const baseOrder = ['GERMANY', 'ITALY', 'UK', 'FRANCE', 'USSR', 'US'];
  const turnOrder = activePowers.length ? baseOrder.filter((p) => activePowers.includes(p)) : baseOrder;

  const state = {
    map,
    scenarioId: scenario.id,
    playerPower,
    year: scenario.year,
    month: scenario.month,
    turn: 1,
    turnOrder,
    activeIndex: 0,
    activePower: turnOrder[0],
    phase: 'MOVEMENT', // MOVEMENT | COMBAT
    units,
    brp,
    alliances,
    defeated: new Set(),
    winner: null,
    selectedHex: null,
    selectedUnitId: null,
    armedUnitId: null,
    buildModeType: null,
    log: [],
    buildQueue: [], // { owner, type, col, row, turnsLeft }
  };

  addLog(state, 'turn', `Campaign started: ${scenario.label} — Playing as ${FACTIONS[playerPower].name} vs ${state.alliances[playerPower] === 'AXIS' ? 'Allies' : 'Axis'}.`);
  addLog(state, 'turn', `Turn 1 (${formatDate(state)}): ${FACTIONS[state.activePower].name} Movement Phase.`);
  return state;
}

export function formatDate(state) {
  return `${MONTHS[state.month]} ${state.year}`;
}

export function addLog(state, kind, text) {
  state.log.unshift({ kind, text, id: `${Date.now()}_${Math.random()}` });
  if (state.log.length > 120) state.log.pop();
}

export function getReachableHexes(state, unit) {
  const reachable = new Map(); // hexKey -> cost
  if (!unit || unit.movesLeft <= 0 || state.phase !== 'MOVEMENT') return reachable;

  const startKey = hexKey(unit.col, unit.row);
  const frontier = [{ col: unit.col, row: unit.row, spent: 0 }];
  const best = new Map([[startKey, 0]]);

  while (frontier.length > 0) {
    frontier.sort((a, b) => a.spent - b.spent);
    const cur = frontier.shift();
    const curKey = hexKey(cur.col, cur.row);
    if (cur.spent > (best.get(curKey) ?? Infinity)) continue;

    // Entering an enemy ZOC ends land movement (except starting inside one can leave to adjacent free hex)
    if (curKey !== startKey && isInEnemyZOC(state, unit, cur.col, cur.row)) {
      continue;
    }

    for (const n of getNeighbors(cur.col, cur.row, state.map.cols, state.map.rows)) {
      const nh = state.map.grid[n.row][n.col];
      const tdef = TERRAIN[nh.terrain];

      // Domain terrain restrictions
      if (unit.domain === 'land' && !tdef.land) continue;
      if (unit.domain === 'naval' && !tdef.nav) continue;
      // Air units can fly over both land & sea

      // Cannot enter hex occupied by enemy units (must attack in Combat Phase)
      const occupants = getUnitsAt(state, n.col, n.row);
      if (occupants.some((o) => areEnemies(state, unit.owner, o.owner))) continue;

      const stepCost = unit.domain === 'air' ? 1 : tdef.cost;
      const newSpent = cur.spent + stepCost;
      if (newSpent > unit.movesLeft) continue;

      const nk = hexKey(n.col, n.row);
      if (newSpent < (best.get(nk) ?? Infinity)) {
        best.set(nk, newSpent);
        reachable.set(nk, newSpent);
        frontier.push({ col: n.col, row: n.row, spent: newSpent });
      }
    }
  }

  return reachable;
}

export function moveUnit(state, unitId, targetCol, targetRow) {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit) return { ok: false, reason: 'Unit not found.' };
  const reachable = getReachableHexes(state, unit);
  const key = hexKey(targetCol, targetRow);
  const cost = reachable.get(key);
  if (cost === undefined) return { ok: false, reason: 'Hex not reachable.' };

  unit.col = targetCol;
  unit.row = targetRow;
  unit.movesLeft -= cost;

  const h = state.map.grid[targetRow][targetCol];
  if (unit.domain === 'land' && h.owner !== unit.owner && areEnemies(state, unit.owner, h.owner)) {
    const oldOwner = h.owner;
    h.owner = unit.owner;
    if (h.city) {
      addLog(state, 'capture', `${FACTIONS[unit.owner].name} captured ${h.city.name} from ${FACTIONS[oldOwner]?.name || oldOwner}!`);
      checkVictory(state);
    }
  }

  // Also allow claiming undefended neutral only if user is playing against them? Keep neutrals inviolable unless active enemy.
  return { ok: true, unit, cost };
}

// Exact combat formula specified by user:
// result = attacker.atk - defender.def
// If negative -> apply (subtract |result|) to attacker's attack strength
// If positive -> subtract result from defender's defence strength
export function resolveCombat(state, attackerId, defenderId) {
  const attacker = state.units.find((u) => u.id === attackerId);
  const defender = state.units.find((u) => u.id === defenderId);
  if (!attacker || !defender) return { ok: false, reason: 'Invalid unit.' };
  if (attacker.hasAttacked) return { ok: false, reason: 'Unit already attacked this turn.' };
  if (!areEnemies(state, attacker.owner, defender.owner)) return { ok: false, reason: 'Not an enemy unit.' };
  if (hexDistance(attacker, defender) !== 1) return { ok: false, reason: 'Target is not adjacent.' };

  const diff = attacker.atk - defender.def;
  attacker.hasAttacked = true;

  let summary = '';
  let defenderDestroyed = false;
  let attackerDestroyed = false;

  if (diff > 0) {
    const prev = defender.def;
    defender.def = Math.max(0, defender.def - diff);
    summary = `${attacker.name} (${attacker.atk}) vs ${defender.name} (${prev}): ${attacker.atk} − ${prev} = +${diff} → Defender DEF ${prev}→${defender.def}`;
    if (defender.def <= 0) {
      defenderDestroyed = true;
      summary += ' [DESTROYED]';
      state.units = state.units.filter((u) => u.id !== defender.id);
    }
  } else if (diff < 0) {
    const loss = Math.abs(diff);
    const prev = attacker.atk;
    attacker.atk = Math.max(0, attacker.atk - loss);
    summary = `${attacker.name} (${prev}) vs ${defender.name} (${defender.def}): ${prev} − ${defender.def} = ${diff} → Attacker ATK ${prev}→${attacker.atk}`;
    if (attacker.atk <= 0) {
      attackerDestroyed = true;
      summary += ' [DESTROYED]';
      state.units = state.units.filter((u) => u.id !== attacker.id);
    }
  } else {
    summary = `${attacker.name} (${attacker.atk}) vs ${defender.name} (${defender.def}): 0 → Stalemate (no losses).`;
  }

  addLog(state, 'combat', summary);
  return { ok: true, diff, defenderDestroyed, attackerDestroyed, summary };
}

export function queueBuild(state, owner, typeId, col, row) {
  const def = UNIT_TYPES[typeId];
  if (!def) return { ok: false, reason: 'Unknown unit type.' };
  if ((state.brp[owner] || 0) < def.cost) return { ok: false, reason: 'Insufficient BRPs.' };
  const h = state.map.grid[row][col];
  if (!h || !h.city || h.owner !== owner) return { ok: false, reason: 'Must build in a friendly controlled city.' };

  state.brp[owner] -= def.cost;
  const u = createUnit(typeId, owner, col, row);
  // Newly built unit starts with 0 movement until next turn (Third Reich mobilization style)
  u.movesLeft = 0;
  u.hasAttacked = true;
  state.units.push(u);
  addLog(state, 'build', `${FACTIONS[owner].name} built ${def.name} in ${h.city.name} (−${def.cost} BRP).`);
  return { ok: true, unit: u };
}

export function collectIncome(state, power) {
  let income = 0;
  for (const h of state.map.hexes.values()) {
    if (h.owner === power && h.city) {
      income += h.city.isCapital ? 15 : 5;
    }
  }
  state.brp[power] = (state.brp[power] || 0) + income;
  return income;
}

export function advancePhase(state) {
  state.armedUnitId = null;
  state.buildModeType = null;

  if (state.phase === 'MOVEMENT') {
    state.phase = 'COMBAT';
    addLog(state, 'turn', `${FACTIONS[state.activePower].name} Combat Phase — right-click a unit in contact, then right-click an enemy.`);
    return;
  }

  // End current power's turn -> next power
  state.activeIndex++;
  if (state.activeIndex >= state.turnOrder.length) {
    state.activeIndex = 0;
    state.turn++;
    state.month++;
    if (state.month >= 12) {
      state.month = 0;
      state.year++;
    }
    // Monthly income at start of new month for all living powers
    for (const p of state.turnOrder) {
      if (!state.defeated.has(p)) collectIncome(state, p);
    }
  }

  // Skip defeated powers
  let guard = 0;
  while (state.defeated.has(state.turnOrder[state.activeIndex]) && guard < 10) {
    state.activeIndex = (state.activeIndex + 1) % state.turnOrder.length;
    guard++;
  }

  state.activePower = state.turnOrder[state.activeIndex];
  state.phase = 'MOVEMENT';

  // Refresh units for the new active power
  for (const u of state.units) {
    if (u.owner === state.activePower) {
      u.movesLeft = u.move;
      u.hasAttacked = false;
    }
  }

  addLog(state, 'turn', `Turn ${state.turn} (${formatDate(state)}): ${FACTIONS[state.activePower].name} Movement Phase.`);
}

export function checkVictory(state) {
  for (const p of MAJOR_POWERS) {
    if (state.defeated.has(p)) continue;
    const ownsCapital = [...state.map.hexes.values()].some((h) => h.city?.isCapital && h.owner === p);
    const hasLand = state.units.some((u) => u.owner === p && u.domain === 'land');
    // Defeated if no capital and no land units (or all original capitals lost for major powers)
    const ownsAnyCity = [...state.map.hexes.values()].some((h) => h.city && h.owner === p);
    if (!ownsCapital && !ownsAnyCity && !hasLand) {
      state.defeated.add(p);
      addLog(state, 'capture', `${FACTIONS[p].name} has surrendered!`);
    }
  }

  const axisAlive = state.turnOrder.some((p) => state.alliances[p] === 'AXIS' && !state.defeated.has(p));
  const alliesAlive = state.turnOrder.some((p) => state.alliances[p] === 'ALLIES' && !state.defeated.has(p));
  if (!axisAlive) state.winner = 'ALLIES';
  else if (!alliesAlive) state.winner = 'AXIS';
}

export function getPowerSummary(state, power) {
  let cities = 0;
  for (const h of state.map.hexes.values()) {
    if (h.owner === power && h.city) cities++;
  }
  const units = state.units.filter((u) => u.owner === power).length;
  return { cities, units, brp: state.brp[power] || 0 };
}
