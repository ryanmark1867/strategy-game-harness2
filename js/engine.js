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

// Check whether attacker can legally attack defender under the clarified rules:
// - Fighters (FTR): can attack enemy fighters and bombers.
// - Bombers (BMB): can attack enemy fighters that have NOT moved (caught at aerodromes),
//   ground units, and sea units.
// - Artillery (ART): can attack enemy units at range 1 (gets 2× ATK bonus).
// - Battleships (BB): can attack naval units OR enemy land units on shore hexes.
// - Other land units: can attack adjacent land units (and enemy air only if grounded? standard: land vs land).
// - Other naval units: can attack adjacent naval units.
export function canUnitAttack(state, attacker, defender) {
  if (!attacker || !defender) return { ok: false, reason: 'Invalid unit.', multiplier: 1 };
  if (attacker.hasAttacked) return { ok: false, reason: 'Already attacked this turn.', multiplier: 1 };
  if (!areEnemies(state, attacker.owner, defender.owner)) return { ok: false, reason: 'Not an enemy.', multiplier: 1 };
  const dist = hexDistance(attacker, defender);
  if (dist !== 1) return { ok: false, reason: 'Must be adjacent (1 hex away).', multiplier: 1 };

  const defHex = state.map.grid[defender.row][defender.col];

  if (attacker.type === 'FTR') {
    if (defender.type !== 'FTR' && defender.type !== 'BMB') {
      return { ok: false, reason: 'Fighters can only attack enemy fighters and bombers.', multiplier: 1 };
    }
    return { ok: true, multiplier: 1, tag: 'Air Intercept' };
  }

  if (attacker.type === 'BMB') {
    if (defender.type === 'BMB') {
      return { ok: false, reason: 'Bombers cannot attack flying bombers.', multiplier: 1 };
    }
    if (defender.type === 'FTR') {
      if (defender.hasMoved) {
        return { ok: false, reason: 'Bombers can only attack fighters that have not moved (in aerodromes).', multiplier: 1 };
      }
      return { ok: true, multiplier: 1, tag: 'Airfield Strike' };
    }
    // Ground or sea target: 2× ATK if no enemy fighters in that hex!
    const defendersInHex = getUnitsAt(state, defender.col, defender.row);
    const hasEscort = defendersInHex.some((u) => u.type === 'FTR' && areEnemies(state, attacker.owner, u.owner));
    if (!hasEscort) {
      return { ok: true, multiplier: 2, tag: '2× Unescorted Bombing' };
    }
    return { ok: true, multiplier: 1, tag: 'Bombing Run' };
  }

  if (attacker.type === 'ART') {
    // Artillery fires 1 hex away at 2× usual attack strength
    return { ok: true, multiplier: 2, tag: '2× Artillery Barrage' };
  }

  if (attacker.type === 'BB') {
    if (defender.domain === 'naval') return { ok: true, multiplier: 1, tag: 'Naval Gunfire' };
    if (defender.domain === 'land' && defHex && defHex.isShore) {
      return { ok: true, multiplier: 1, tag: 'Shore Bombardment' };
    }
    return { ok: false, reason: 'Battleships can only attack sea units or land units on shore hexes.', multiplier: 1 };
  }

  if (attacker.domain === 'naval') {
    if (defender.domain !== 'naval') {
      return { ok: false, reason: 'Only battleships can bombard land units on shore hexes.', multiplier: 1 };
    }
    return { ok: true, multiplier: 1, tag: 'Naval Combat' };
  }

  // Standard land unit (INF / ARM)
  if (defender.domain === 'naval') {
    return { ok: false, reason: 'Land units cannot attack naval units at sea.', multiplier: 1 };
  }
  return { ok: true, multiplier: 1, tag: 'Ground Assault' };
}

export function getEnemyUnitsAdjacent(state, unit) {
  const nbrs = getNeighbors(unit.col, unit.row, state.map.cols, state.map.rows);
  const enemies = [];
  for (const n of nbrs) {
    for (const other of getUnitsAt(state, n.col, n.row)) {
      if (canUnitAttack(state, unit, other).ok) {
        enemies.push(other);
      }
    }
  }
  return enemies;
}

export function getBattleRoyaleAttackers(state, targetCol, targetRow, power) {
  const defenders = getUnitsAt(state, targetCol, targetRow).filter((u) => areEnemies(state, power, u.owner));
  if (defenders.length === 0) return { attackers: [], defenders: [] };

  const nbrs = getNeighbors(targetCol, targetRow, state.map.cols, state.map.rows);
  const attackers = [];
  const seenHexes = new Set();

  for (const n of nbrs) {
    for (const u of getUnitsAt(state, n.col, n.row)) {
      if (!areAllies(state, power, u.owner) || u.owner !== power || u.hasAttacked) continue;
      // Can this unit legally engage at least one defender in target hex?
      let bestMult = 0;
      let bestTag = '';
      for (const d of defenders) {
        const check = canUnitAttack(state, u, d);
        if (check.ok && check.multiplier > bestMult) {
          bestMult = check.multiplier;
          bestTag = check.tag;
        }
      }
      if (bestMult > 0) {
        attackers.push({ unit: u, multiplier: bestMult, tag: bestTag });
        seenHexes.add(hexKey(u.col, u.row));
      }
    }
  }

  return {
    attackers,
    defenders,
    multiHexCount: seenHexes.size,
    totalAtk: attackers.reduce((sum, a) => sum + a.unit.atk * a.multiplier, 0),
    totalDef: defenders.reduce((sum, d) => sum + d.def, 0),
  };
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
    buildQueue: [], // Ghost units: { id, owner, type, col, row, turnsLeft, totalTurns }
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
  if (state.log.length > 160) state.log.pop();
}

// Reachable hexes for Movement Phase:
// - Land units starting in a city with a rail connection can move 2× along rail lines!
// - Air units must end on friendly cities OR adjacent to an enemy unit (returning after combat).
export function getReachableHexes(state, unit) {
  const reachable = new Map(); // hexKey -> cost
  if (!unit || unit.movesLeft <= 0 || state.phase !== 'MOVEMENT') return reachable;

  const startKey = hexKey(unit.col, unit.row);
  const startHex = state.map.grid[unit.row][unit.col];

  // Normal BFS movement
  const frontier = [{ col: unit.col, row: unit.row, spent: 0 }];
  const best = new Map([[startKey, 0]]);

  while (frontier.length > 0) {
    frontier.sort((a, b) => a.spent - b.spent);
    const cur = frontier.shift();
    const curKey = hexKey(cur.col, cur.row);
    if (cur.spent > (best.get(curKey) ?? Infinity)) continue;

    if (curKey !== startKey && isInEnemyZOC(state, unit, cur.col, cur.row)) {
      continue;
    }

    for (const n of getNeighbors(cur.col, cur.row, state.map.cols, state.map.rows)) {
      const nh = state.map.grid[n.row][n.col];
      const tdef = TERRAIN[nh.terrain];

      if (unit.domain === 'land' && !tdef.land) continue;
      if (unit.domain === 'naval' && !tdef.nav) continue;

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

  // Rail movement bonus: ground units beginning in a city can move up to 2× normal movement
  // along connected rail hexes of matching gauge (no crossing break-of-gauge!).
  if (unit.domain === 'land' && !unit.hasMoved && startHex.city && startHex.hasRail) {
    const maxRail = unit.move * 2;
    const railVisited = new Map([[startKey, 0]]);
    const rQueue = [{ key: startKey, steps: 0 }];
    while (rQueue.length > 0) {
      const cur = rQueue.shift();
      if (cur.steps >= maxRail) continue;
      const adj = state.map.railAdj.get(cur.key);
      if (!adj) continue;
      for (const nk of adj) {
        if (railVisited.has(nk)) continue;
        const [nc, nr] = nk.split(',').map(Number);
        const occupants = getUnitsAt(state, nc, nr);
        if (occupants.some((o) => areEnemies(state, unit.owner, o.owner))) continue;
        const nextSteps = cur.steps + 1;
        railVisited.set(nk, nextSteps);
        const effectiveCost = Math.min(unit.movesLeft, Math.ceil(nextSteps / 2));
        if (!reachable.has(nk)) {
          reachable.set(nk, effectiveCost);
        }
        rQueue.push({ key: nk, steps: nextSteps });
      }
    }
  }

  // Air movement rule: air units may only END their movement on a friendly city (aerodrome)
  // OR adjacent to an enemy unit (to participate in combat, then return to origin city).
  if (unit.domain === 'air') {
    for (const key of [...reachable.keys()]) {
      const [c, r] = key.split(',').map(Number);
      const h = state.map.grid[r][c];
      const isFriendlyCity = h.city && areAllies(state, unit.owner, h.owner);
      const nbrs = getNeighbors(c, r, state.map.cols, state.map.rows);
      const adjEnemy = nbrs.some((n) =>
        getUnitsAt(state, n.col, n.row).some((o) => areEnemies(state, unit.owner, o.owner))
      );
      if (!isFriendlyCity && !adjEnemy) {
        reachable.delete(key);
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
  unit.movesLeft = Math.max(0, unit.movesLeft - cost);
  unit.hasMoved = true;

  const h = state.map.grid[targetRow][targetCol];
  if (unit.domain === 'land' && h.owner !== unit.owner && areEnemies(state, unit.owner, h.owner)) {
    const oldOwner = h.owner;
    h.owner = unit.owner;
    if (h.city) {
      addLog(state, 'capture', `${FACTIONS[unit.owner].name} captured ${h.city.name} from ${FACTIONS[oldOwner]?.name || oldOwner}!`);
      checkVictory(state);
    }
  }

  // If air unit lands on a friendly city, update its home aerodrome to that city
  if (unit.domain === 'air' && h.city && areAllies(state, unit.owner, h.owner)) {
    unit.originCol = targetCol;
    unit.originRow = targetRow;
  }

  return { ok: true, unit, cost };
}

export function resolveCombat(state, attackerId, defenderId) {
  const attacker = state.units.find((u) => u.id === attackerId);
  const defender = state.units.find((u) => u.id === defenderId);
  const check = canUnitAttack(state, attacker, defender);
  if (!check.ok) return check;

  const effAtk = attacker.atk * check.multiplier;
  const diff = effAtk - defender.def;
  attacker.hasAttacked = true;

  let summary = '';
  let defenderDestroyed = false;
  let attackerDestroyed = false;
  const tagTxt = check.tag ? ` [${check.tag}]` : '';

  if (diff > 0) {
    const prev = defender.def;
    defender.def = Math.max(0, defender.def - diff);
    summary = `${attacker.name} (${effAtk}) vs ${defender.name} (${prev})${tagTxt}: ${effAtk} − ${prev} = +${diff} → Defender DEF ${prev}→${defender.def}`;
    if (defender.def <= 0) {
      defenderDestroyed = true;
      summary += ' [DESTROYED]';
      state.units = state.units.filter((u) => u.id !== defender.id);
    }
  } else if (diff < 0) {
    const loss = Math.abs(diff);
    const prev = attacker.atk;
    attacker.atk = Math.max(0, attacker.atk - loss);
    summary = `${attacker.name} (${effAtk}) vs ${defender.name} (${defender.def})${tagTxt}: ${effAtk} − ${defender.def} = ${diff} → Attacker ATK ${prev}→${attacker.atk}`;
    if (attacker.atk <= 0) {
      attackerDestroyed = true;
      summary += ' [DESTROYED]';
      state.units = state.units.filter((u) => u.id !== attacker.id);
    }
  } else {
    summary = `${attacker.name} (${effAtk}) vs ${defender.name} (${defender.def})${tagTxt}: 0 → Stalemate (no losses).`;
  }

  addLog(state, 'combat', summary);
  return { ok: true, diff, defenderDestroyed, attackerDestroyed, summary };
}

// Battle Royale: all adjacent eligible friendly units sum ATK vs sum of all enemy DEF in target hex
export function resolveBattleRoyale(state, targetCol, targetRow, power) {
  const br = getBattleRoyaleAttackers(state, targetCol, targetRow, power);
  if (br.attackers.length < 2) {
    return { ok: false, reason: 'Need at least 2 adjacent eligible friendly units for Battle Royale.' };
  }
  const diff = br.totalAtk - br.totalDef;
  for (const a of br.attackers) a.unit.hasAttacked = true;

  let destroyedDef = 0;
  let destroyedAtk = 0;

  if (diff > 0) {
    let rem = diff;
    for (const d of br.defenders) {
      if (rem <= 0) break;
      const dmg = Math.min(d.def, rem);
      d.def -= dmg;
      rem -= dmg;
      if (d.def <= 0) {
        destroyedDef++;
        state.units = state.units.filter((u) => u.id !== d.id);
      }
    }
    addLog(state, 'combat', `BATTLE ROYALE (${br.attackers.length} vs ${br.defenders.length}): Total ATK ${br.totalAtk} − Total DEF ${br.totalDef} = +${diff} → Applied ${diff} damage to defenders (${destroyedDef} destroyed).`);
  } else if (diff < 0) {
    let rem = Math.abs(diff);
    for (const a of br.attackers) {
      if (rem <= 0) break;
      const dmg = Math.min(a.unit.atk, rem);
      a.unit.atk -= dmg;
      rem -= dmg;
      if (a.unit.atk <= 0) {
        destroyedAtk++;
        state.units = state.units.filter((u) => u.id !== a.unit.id);
      }
    }
    addLog(state, 'combat', `BATTLE ROYALE (${br.attackers.length} vs ${br.defenders.length}): Total ATK ${br.totalAtk} − Total DEF ${br.totalDef} = ${diff} → Applied ${Math.abs(diff)} loss to attackers (${destroyedAtk} destroyed).`);
  } else {
    addLog(state, 'combat', `BATTLE ROYALE (${br.attackers.length} vs ${br.defenders.length}): ${br.totalAtk} − ${br.totalDef} = 0 → Stalemate.`);
  }

  return { ok: true, diff, destroyedDef, destroyedAtk, totalAtk: br.totalAtk, totalDef: br.totalDef };
}

// Start a unit build in a friendly city -> creates a GHOST UNIT with turn countdown!
export function queueBuild(state, owner, typeId, col, row) {
  const def = UNIT_TYPES[typeId];
  if (!def) return { ok: false, reason: 'Unknown unit type.' };
  if ((state.brp[owner] || 0) < def.cost) return { ok: false, reason: 'Insufficient BRPs.' };
  const h = state.map.grid[row][col];
  if (!h || !h.city || h.owner !== owner) return { ok: false, reason: 'Must build in a friendly controlled city.' };

  state.brp[owner] -= def.cost;
  const turns = def.buildTurns || 2;
  const ghost = {
    id: `g_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    owner,
    type: typeId,
    col,
    row,
    turnsLeft: turns,
    totalTurns: turns,
  };
  state.buildQueue.push(ghost);
  addLog(state, 'build', `${FACTIONS[owner].name} queued ${def.name} in ${h.city.name} (ready in ${turns} mo, −${def.cost} BRP).`);
  return { ok: true, ghost };
}

// Declare war on a neutral power (Diplomacy)
export function declareWar(state, declarer, targetPower) {
  if (!targetPower || targetPower === declarer) return { ok: false, reason: 'Invalid target.' };
  const targetSide = state.alliances[targetPower] || 'NEUTRAL';
  if (targetSide !== 'NEUTRAL') {
    return { ok: false, reason: `${FACTIONS[targetPower]?.name || targetPower} is already at war.` };
  }
  const opposingSide = state.alliances[declarer] === 'AXIS' ? 'ALLIES' : 'AXIS';
  state.alliances[targetPower] = opposingSide;
  if (!state.turnOrder.includes(targetPower) && MAJOR_POWERS.includes(targetPower)) {
    state.turnOrder.push(targetPower);
  }
  addLog(state, 'capture', `DIPLOMACY: ${FACTIONS[declarer].name} declared war on ${FACTIONS[targetPower]?.name || targetPower}! They join the ${opposingSide}.`);
  return { ok: true, side: opposingSide };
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

// Return surviving air units that did not end on a friendly city back to their origin city
export function returnAirUnitsToBases(state, power) {
  let returned = 0;
  for (const u of state.units) {
    if (u.owner !== power || u.domain !== 'air') continue;
    const h = state.map.grid[u.row][u.col];
    const onFriendlyCity = h.city && areAllies(state, u.owner, h.owner);
    if (!onFriendlyCity) {
      u.col = u.originCol;
      u.row = u.originRow;
      returned++;
    }
  }
  if (returned > 0) {
    addLog(state, 'turn', `${FACTIONS[power].name}: ${returned} surviving air squadron${returned > 1 ? 's' : ''} returned to home aerodrome.`);
  }
}

export function advanceBuildQueue(state, power) {
  const ready = [];
  const remaining = [];
  for (const g of state.buildQueue) {
    if (g.owner !== power) {
      remaining.push(g);
      continue;
    }
    g.turnsLeft--;
    if (g.turnsLeft <= 0) {
      ready.push(g);
    } else {
      remaining.push(g);
    }
  }
  state.buildQueue = remaining;

  for (const g of ready) {
    const h = state.map.grid[g.row][g.col];
    if (h && h.owner === power) {
      const u = createUnit(g.type, g.owner, g.col, g.row);
      state.units.push(u);
      addLog(state, 'build', `${FACTIONS[power].name} deployed new ${UNIT_TYPES[g.type].name} in ${h.city?.name || 'city'}!`);
    } else {
      addLog(state, 'build', `${FACTIONS[power].name} build cancelled — city lost before completion.`);
    }
  }
}

export function advancePhase(state) {
  state.armedUnitId = null;
  state.buildModeType = null;

  if (state.phase === 'MOVEMENT') {
    state.phase = 'COMBAT';
    addLog(state, 'turn', `${FACTIONS[state.activePower].name} Combat Phase — right-click a unit in contact, then right-click an enemy (or use Battle Royale).`);
    return;
  }

  // End of Combat Phase: return surviving air units to their origin cities!
  returnAirUnitsToBases(state, state.activePower);

  // Advance to next power
  state.activeIndex++;
  if (state.activeIndex >= state.turnOrder.length) {
    state.activeIndex = 0;
    state.turn++;
    state.month++;
    if (state.month >= 12) {
      state.month = 0;
      state.year++;
    }
    for (const p of state.turnOrder) {
      if (!state.defeated.has(p)) collectIncome(state, p);
    }
  }

  let guard = 0;
  while (state.defeated.has(state.turnOrder[state.activeIndex]) && guard < 10) {
    state.activeIndex = (state.activeIndex + 1) % state.turnOrder.length;
    guard++;
  }

  state.activePower = state.turnOrder[state.activeIndex];
  state.phase = 'MOVEMENT';

  // Decrement ghost unit countdowns and deploy completed builds
  advanceBuildQueue(state, state.activePower);

  // Refresh units for the new active power
  for (const u of state.units) {
    if (u.owner === state.activePower) {
      u.movesLeft = u.move;
      u.hasMoved = false;
      u.hasAttacked = false;
      const h = state.map.grid[u.row][u.col];
      if (u.domain === 'air' && h.city && areAllies(state, u.owner, h.owner)) {
        u.originCol = u.col;
        u.originRow = u.row;
      }
    }
  }

  addLog(state, 'turn', `Turn ${state.turn} (${formatDate(state)}): ${FACTIONS[state.activePower].name} Movement Phase.`);
}

export function checkVictory(state) {
  for (const p of MAJOR_POWERS) {
    if (state.defeated.has(p)) continue;
    const ownsCapital = [...state.map.hexes.values()].some((h) => h.city?.isCapital && h.owner === p);
    const hasLand = state.units.some((u) => u.owner === p && u.domain === 'land');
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
  const building = state.buildQueue.filter((g) => g.owner === power).length;
  return { cities, units, building, brp: state.brp[power] || 0 };
}
