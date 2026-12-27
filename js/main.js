import { FACTIONS, MAJOR_POWERS, SCENARIOS, TERRAIN, UNIT_TYPES } from './constants.js';
import { generateMap } from './map.js';
import { pixelToHex } from './hex.js';
import {
  advancePhase,
  areEnemies,
  createNewGame,
  declareWar,
  formatDate,
  getBattleRoyaleAttackers,
  getEnemyUnitsAdjacent,
  getPowerSummary,
  getReachableHexes,
  getUnitsAt,
  moveUnit,
  queueBuild,
  resolveBattleRoyale,
  resolveCombat,
} from './engine.js';
import { runAICombat, runAITurn } from './ai.js';
import { MapRenderer } from './renderer.js';
import { initFeedbackUI } from './feedback.js';

const map = generateMap();
console.info(`[Europe Aflame2] Map generated: ${map.cols}x${map.rows}, Belgium = ${map.belgiumCount} hexes.`);

const canvas = document.getElementById('map-canvas');
const renderer = new MapRenderer(canvas, map);

let selectedScenario = SCENARIOS[0].id;
let selectedPower = 'GERMANY';
let state = createNewGame(map, selectedScenario, selectedPower);
let aiRunning = false;

const ui = {
  hoverHex: null,
  reachable: new Map(),
  armedTargets: [],
  mouseWorld: null,
};

// DOM references
const elDate = document.getElementById('hud-date');
const elTurn = document.getElementById('hud-turn');
const elPowerSwatch = document.getElementById('hud-power-swatch');
const elPowerName = document.getElementById('hud-power-name');
const elPhase = document.getElementById('hud-phase');
const elBrp = document.getElementById('hud-brp');
const elBtnPhase = document.getElementById('btn-phase');
const elBtnBuild = document.getElementById('btn-build');
const elBtnDiplomacy = document.getElementById('btn-diplomacy');
const elBattleRoyaleBox = document.getElementById('battle-royale-box');
const elBattleRoyaleSummary = document.getElementById('battle-royale-summary');
const elBtnBattleRoyale = document.getElementById('btn-battle-royale');
const elHexTitle = document.getElementById('hex-title');
const elHexCoords = document.getElementById('hex-coords');
const elHexMeta = document.getElementById('hex-meta');
const elStackList = document.getElementById('stack-list');
const elPowerStats = document.getElementById('power-stats');
const elLogList = document.getElementById('log-list');
const elTooltip = document.getElementById('hex-tooltip');
const elCombatBanner = document.getElementById('combat-banner');
const elAiOverlay = document.getElementById('ai-overlay');
const elAiText = document.getElementById('ai-overlay-text');

function initStartModal() {
  const scenBox = document.getElementById('scenario-options');
  scenBox.innerHTML = '';
  for (const s of SCENARIOS) {
    const card = document.createElement('div');
    card.className = `option-card ${s.id === selectedScenario ? 'selected' : ''}`;
    card.innerHTML = `<div class="opt-title">${s.label} — ${s.subtitle}</div><div class="opt-desc">${s.desc}</div>`;
    card.addEventListener('click', () => {
      selectedScenario = s.id;
      initStartModal();
    });
    scenBox.appendChild(card);
  }

  const pwBox = document.getElementById('power-options');
  pwBox.innerHTML = '';
  for (const pid of MAJOR_POWERS) {
    const f = FACTIONS[pid];
    const card = document.createElement('div');
    card.className = `power-card ${pid === selectedPower ? 'selected' : ''}`;
    card.innerHTML = `<div class="pw-head"><span class="swatch" style="background:${f.color}"></span>${f.name}</div><div class="pw-side">${f.side === 'AXIS' ? 'Axis Powers' : 'Allied Powers'}</div>`;
    card.addEventListener('click', () => {
      selectedPower = pid;
      initStartModal();
    });
    pwBox.appendChild(card);
  }
}

const elSidebar = document.getElementById('sidebar');
const elSidebarToggle = document.getElementById('btn-sidebar-toggle');
const elSidebarArrow = document.getElementById('sidebar-toggle-arrow');

function isMobileView() {
  return window.innerWidth <= 780;
}

function setMobileSidebarCollapsed(collapsed) {
  elSidebar.classList.toggle('collapsed', collapsed);
  elSidebarToggle.setAttribute('aria-expanded', String(!collapsed));
  elSidebarArrow.textContent = collapsed ? '▴' : '▾';
  requestAnimationFrame(() => {
    renderer.resize();
    if (isMobileView()) renderer.fitToScreen();
    renderer.draw(state, ui);
  });
}

elSidebarToggle.addEventListener('click', () => {
  setMobileSidebarCollapsed(!elSidebar.classList.contains('collapsed'));
});

function startGame() {
  state = createNewGame(map, selectedScenario, selectedPower);
  document.getElementById('modal-start').classList.add('hidden');
  document.getElementById('modal-victory').classList.add('hidden');
  if (isMobileView()) {
    setMobileSidebarCollapsed(true);
  }
  recomputeHighlights();
  renderAll();
  requestAnimationFrame(() => {
    renderer.resize();
    renderer.fitToScreen();
    renderer.draw(state, ui);
  });
  maybeRunAI();
}

function recomputeHighlights() {
  ui.reachable = new Map();
  ui.armedTargets = [];

  if (state.phase === 'MOVEMENT' && state.selectedUnitId) {
    const u = state.units.find((x) => x.id === state.selectedUnitId);
    if (u && u.owner === state.activePower && state.activePower === state.playerPower) {
      ui.reachable = getReachableHexes(state, u);
    }
  }

  if (state.phase === 'COMBAT' && state.armedUnitId) {
    const u = state.units.find((x) => x.id === state.armedUnitId);
    if (u) ui.armedTargets = getEnemyUnitsAdjacent(state, u);
  }

  canvas.classList.toggle('combat-arm', Boolean(state.armedUnitId));
  elCombatBanner.classList.toggle('hidden', !state.armedUnitId);
}

function renderHUD() {
  const f = FACTIONS[state.activePower];
  elDate.textContent = formatDate(state);
  elTurn.textContent = `Turn ${state.turn}`;
  elPowerSwatch.style.background = f.color;
  elPowerName.textContent = `${f.name}${state.activePower === state.playerPower ? ' (You)' : ' (AI)'}`;
  elPhase.textContent = state.phase;
  elPhase.classList.toggle('combat', state.phase === 'COMBAT');
  elBrp.textContent = `BRP: ${state.brp[state.playerPower] || 0}`;

  const isPlayerTurn = state.activePower === state.playerPower && !aiRunning;
  elBtnPhase.disabled = !isPlayerTurn;
  elBtnBuild.disabled = !isPlayerTurn || state.phase !== 'MOVEMENT';
  elBtnDiplomacy.disabled = !isPlayerTurn;
  if (state.phase === 'MOVEMENT') {
    elBtnPhase.textContent = 'To Combat Phase';
    elBtnPhase.classList.remove('combat-btn');
  } else {
    elBtnPhase.textContent = 'End Turn';
    elBtnPhase.classList.add('combat-btn');
  }
}

function renderSidebar() {
  // Hex Inspector
  if (state.selectedHex) {
    const h = map.grid[state.selectedHex.row][state.selectedHex.col];
    const tdef = TERRAIN[h.terrain];
    elHexTitle.textContent = h.city ? `${h.city.name}${h.city.isCapital ? ' ★' : ''}` : tdef.name;
    elHexCoords.textContent = `${h.col},${h.row}`;
    const ownerName = h.owner ? (FACTIONS[h.owner]?.name || h.owner) : 'Open Water';
    const railTag = h.hasRail ? ` · Rail (${h.railGauge})` : '';
    const shoreTag = h.isShore ? ' · Shore' : '';
    elHexMeta.textContent = `${tdef.name}${h.isPort ? ' · Port' : shoreTag}${railTag} · ${ownerName} · Move cost: ${tdef.cost}`;

    const stack = getUnitsAt(state, h.col, h.row);
    const ghostsHere = (state.buildQueue || []).filter((g) => g.col === h.col && g.row === h.row);
    elStackList.innerHTML = '';
    if (stack.length === 0 && ghostsHere.length === 0) {
      elStackList.innerHTML = '<div class="muted">No units in this hex.</div>';
    } else {
      for (const u of stack) {
        const f = FACTIONS[u.owner] || FACTIONS.NEUTRAL;
        const def = UNIT_TYPES[u.type];
        const card = document.createElement('div');
        const isSel = state.selectedUnitId === u.id;
        const isArmed = state.armedUnitId === u.id;
        const isSpent = u.owner === state.activePower &&
          ((state.phase === 'MOVEMENT' && u.movesLeft === 0) ||
           (state.phase === 'COMBAT' && u.hasAttacked));
        card.className = `unit-card ${isSel ? 'selected' : ''} ${isArmed ? 'armed' : ''} ${isSpent ? 'spent' : ''}`;
        card.innerHTML = `
          <div class="unit-badge" style="background:${f.counterBg}; border-top-color:${f.counterBand}; border-top-width:5px;">
            <span>${def.short}</span>
            <span class="nums">${u.atk}-${u.def}-${u.move}</span>
          </div>
          <div class="unit-info">
            <div class="unit-name">${u.name}</div>
            <div class="unit-sub">ATK ${u.atk} · DEF ${u.def} · MOV ${u.movesLeft}/${u.move}${u.hasAttacked ? ' · Fired' : ''}</div>
          </div>
        `;
        card.addEventListener('click', () => {
          state.selectedUnitId = u.id;
          state.armedUnitId = null;
          recomputeHighlights();
          renderAll();
        });
        card.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          handleUnitRightClick(u);
        });
        elStackList.appendChild(card);
      }
      for (const g of ghostsHere) {
        const f = FACTIONS[g.owner] || FACTIONS.NEUTRAL;
        const def = UNIT_TYPES[g.type];
        const card = document.createElement('div');
        card.className = 'unit-card ghost-card';
        card.innerHTML = `
          <div class="unit-badge" style="background:${f.counterBg}; border:2px dashed #ffd447;">
            <span>${def.short}</span>
            <span class="nums">T-${g.turnsLeft}</span>
          </div>
          <div class="unit-info">
            <div class="unit-name">${f.name} ${def.name} (Building)</div>
            <div class="unit-sub">Arrives in ${g.turnsLeft} month${g.turnsLeft > 1 ? 's' : ''}</div>
          </div>
        `;
        elStackList.appendChild(card);
      }
    }

    // Battle Royale check
    if (state.phase === 'COMBAT' && state.activePower === state.playerPower && !aiRunning) {
      const br = getBattleRoyaleAttackers(state, h.col, h.row, state.activePower);
      if (br.attackers.length >= 2) {
        elBattleRoyaleSummary.textContent = `${br.attackers.length} friendly (${br.totalAtk} ATK) vs ${br.defenders.length} enemy (${br.totalDef} DEF)`;
        elBattleRoyaleBox.classList.remove('hidden');
      } else {
        elBattleRoyaleBox.classList.add('hidden');
      }
    } else {
      elBattleRoyaleBox.classList.add('hidden');
    }
  } else {
    elHexTitle.textContent = 'Select a Hex';
    elHexCoords.textContent = '';
    elHexMeta.textContent = 'Click a hex to inspect terrain, city, and stacked units.';
    elStackList.innerHTML = '';
    elBattleRoyaleBox.classList.add('hidden');
  }

  // Major Power summary
  elPowerStats.innerHTML = '';
  for (const pid of MAJOR_POWERS) {
    const f = FACTIONS[pid];
    const sum = getPowerSummary(state, pid);
    const div = document.createElement('div');
    div.className = `pstat ${pid === state.activePower ? 'active' : ''} ${state.defeated.has(pid) ? 'defeated' : ''}`;
    div.innerHTML = `
      <span class="pstat-left"><span class="swatch" style="background:${f.color}"></span>${f.short}</span>
      <span class="muted">${sum.cities}c · ${sum.units}u</span>
    `;
    elPowerStats.appendChild(div);
  }

  // Log
  elLogList.innerHTML = '';
  for (const entry of state.log) {
    const div = document.createElement('div');
    div.className = `log-entry ${entry.kind}`;
    div.textContent = entry.text;
    elLogList.appendChild(div);
  }
}

function renderAll() {
  renderHUD();
  renderSidebar();
  renderer.draw(state, ui);
}

function handleUnitRightClick(clickedUnit) {
  if (state.activePower !== state.playerPower || aiRunning) return;
  if (state.phase !== 'COMBAT') {
    // Helpful prompt: switch info in log
    if (clickedUnit.owner === state.activePower) {
      state.selectedHex = { col: clickedUnit.col, row: clickedUnit.row };
      state.selectedUnitId = clickedUnit.id;
      renderAll();
    }
    return;
  }

  // If already armed and right-clicking an adjacent enemy unit -> ATTACK!
  if (state.armedUnitId) {
    const armed = state.units.find((u) => u.id === state.armedUnitId);
    if (armed && areEnemies(state, armed.owner, clickedUnit.owner)) {
      const res = resolveCombat(state, armed.id, clickedUnit.id);
      if (res.ok) {
        state.armedUnitId = null;
        recomputeHighlights();
        renderAll();
        checkVictoryUI();
        return;
      }
    }
  }

  // Otherwise arm a friendly unit that is in contact with an enemy
  if (clickedUnit.owner === state.activePower && !clickedUnit.hasAttacked) {
    const enemies = getEnemyUnitsAdjacent(state, clickedUnit);
    if (enemies.length > 0) {
      state.armedUnitId = clickedUnit.id;
      state.selectedUnitId = clickedUnit.id;
      state.selectedHex = { col: clickedUnit.col, row: clickedUnit.row };
      recomputeHighlights();
      renderAll();
    } else {
      state.armedUnitId = null;
      recomputeHighlights();
      renderAll();
    }
  }
}

function openBuildModal() {
  const modal = document.getElementById('modal-build');
  const brp = state.brp[state.playerPower] || 0;
  document.getElementById('build-brp').textContent = String(brp);
  const box = document.getElementById('build-list');
  box.innerHTML = '';

  for (const def of Object.values(UNIT_TYPES)) {
    const canAfford = brp >= def.cost;
    const card = document.createElement('div');
    card.className = `build-card ${canAfford ? '' : 'disabled'}`;
    card.innerHTML = `
      <div class="b-name">${def.name}</div>
      <div class="b-meta">${def.domain.toUpperCase()} · ${def.atk}-${def.def}-${def.move}</div>
      <div class="b-cost">${def.cost} BRP · ${def.buildTurns || 2} mo</div>
    `;
    if (canAfford) {
      card.addEventListener('click', () => {
        state.buildModeType = def.id;
        modal.classList.add('hidden');
        renderAll();
      });
    }
    box.appendChild(card);
  }
  modal.classList.remove('hidden');
}

function checkVictoryUI() {
  if (!state.winner) return;
  const modal = document.getElementById('modal-victory');
  const playerWon = state.alliances[state.playerPower] === state.winner;
  document.getElementById('victory-kicker').textContent = `${state.winner} VICTORY`;
  document.getElementById('victory-title').textContent = playerWon ? 'Victory!' : 'Defeat';
  document.getElementById('victory-desc').textContent = playerWon
    ? `Your forces have triumphed in Europe as of ${formatDate(state)}.`
    : `The enemy coalition prevailed as of ${formatDate(state)}.`;
  modal.classList.remove('hidden');
}

function maybeRunAI() {
  if (state.winner || state.activePower === state.playerPower || aiRunning) return;
  aiRunning = true;
  elAiOverlay.classList.remove('hidden');
  elAiText.textContent = `${FACTIONS[state.activePower].name} moving…`;
  renderHUD();

  setTimeout(() => {
    runAITurn(state);
    advancePhase(state); // Move -> Combat
    renderer.draw(state, ui);
    elAiText.textContent = `${FACTIONS[state.activePower].name} attacking…`;
    setTimeout(() => {
      runAICombat(state);
      checkVictoryUI();
      if (!state.winner) advancePhase(state); // Combat -> Next power
      aiRunning = false;
      elAiOverlay.classList.add('hidden');
      recomputeHighlights();
      renderAll();
      maybeRunAI();
    }, 280);
  }, 220);
}

// Canvas input handling (pan, zoom, left-click move/select, right-click combat)
let isDragging = false;
let dragMoved = false;
let dragStart = { x: 0, y: 0 };
let offsetStart = { x: 0, y: 0 };

canvas.addEventListener('mousedown', (e) => {
  if (e.button === 0 || e.button === 1) {
    isDragging = true;
    dragMoved = false;
    dragStart = { x: e.clientX, y: e.clientY };
    offsetStart = { x: renderer.offsetX, y: renderer.offsetY };
    if (e.button === 1) canvas.classList.add('dragging');
  }
});

window.addEventListener('mousemove', (e) => {
  if (isDragging) {
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) > 4) {
      dragMoved = true;
      canvas.classList.add('dragging');
    }
    if (dragMoved) {
      renderer.offsetX = offsetStart.x + dx;
      renderer.offsetY = offsetStart.y + dy;
      renderer.draw(state, ui);
    }
  }

  const world = renderer.screenToWorld(e.clientX, e.clientY);
  ui.mouseWorld = world;
  const hc = pixelToHex(world.x, world.y, map.radius);
  if (hc.col >= 0 && hc.col < map.cols && hc.row >= 0 && hc.row < map.rows) {
    const hex = map.grid[hc.row][hc.col];
    ui.hoverHex = hex;
    const stack = getUnitsAt(state, hc.col, hc.row);
    const label = hex.city ? hex.city.name : TERRAIN[hex.terrain].name;
    const owner = hex.owner ? ` (${FACTIONS[hex.owner]?.short || hex.owner})` : '';
    elTooltip.textContent = `${label}${owner}${stack.length ? ` · ${stack.length} unit${stack.length > 1 ? 's' : ''}` : ''}`;
    const rect = canvas.parentElement.getBoundingClientRect();
    elTooltip.style.left = `${Math.min(rect.width - 140, e.clientX - rect.left + 14)}px`;
    elTooltip.style.top = `${Math.max(6, e.clientY - rect.top - 26)}px`;
    elTooltip.classList.remove('hidden');
  } else {
    ui.hoverHex = null;
    elTooltip.classList.add('hidden');
  }
  if (state.armedUnitId) renderer.draw(state, ui);
});

window.addEventListener('mouseup', (e) => {
  if (!isDragging) return;
  isDragging = false;
  canvas.classList.remove('dragging');
  if (e.button === 0 && !dragMoved) {
    handleLeftClick(e.clientX, e.clientY);
  }
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const world = renderer.screenToWorld(e.clientX, e.clientY);
  const hc = pixelToHex(world.x, world.y, map.radius);
  if (hc.col < 0 || hc.col >= map.cols || hc.row < 0 || hc.row >= map.rows) return;
  const stack = getUnitsAt(state, hc.col, hc.row);
  if (stack.length === 0) {
    state.armedUnitId = null;
    recomputeHighlights();
    renderAll();
    return;
  }

  // Prefer enemy unit if armed, else friendly unit
  if (state.armedUnitId) {
    const armed = state.units.find((u) => u.id === state.armedUnitId);
    const enemy = stack.find((u) => armed && areEnemies(state, armed.owner, u.owner));
    if (enemy) {
      handleUnitRightClick(enemy);
      return;
    }
  }
  const friendly = stack.find((u) => u.owner === state.activePower && !u.hasAttacked);
  handleUnitRightClick(friendly || stack[stack.length - 1]);
});

function handleLeftClick(clientX, clientY) {
  const world = renderer.screenToWorld(clientX, clientY);
  const hc = pixelToHex(world.x, world.y, map.radius);
  if (hc.col < 0 || hc.col >= map.cols || hc.row < 0 || hc.row >= map.rows) return;

  // Build placement mode
  if (state.buildModeType) {
    const res = queueBuild(state, state.activePower, state.buildModeType, hc.col, hc.row);
    if (res.ok) {
      state.buildModeType = null;
      state.selectedHex = { col: hc.col, row: hc.row };
      renderAll();
    }
    return;
  }

  // Movement phase: click reachable hex to move selected unit
  if (state.phase === 'MOVEMENT' && state.selectedUnitId && ui.reachable.has(`${hc.col},${hc.row}`)) {
    const res = moveUnit(state, state.selectedUnitId, hc.col, hc.row);
    if (res.ok) {
      state.selectedHex = { col: hc.col, row: hc.row };
      recomputeHighlights();
      renderAll();
      checkVictoryUI();
      return;
    }
  }

  // Otherwise select hex & cycle/pick top friendly unit
  state.selectedHex = { col: hc.col, row: hc.row };
  const stack = getUnitsAt(state, hc.col, hc.row);
  if (stack.length > 0) {
    const friendly = stack.find((u) => u.owner === state.activePower);
    state.selectedUnitId = (friendly || stack[stack.length - 1]).id;
  } else {
    state.selectedUnitId = null;
  }
  recomputeHighlights();
  renderAll();
}

function zoomBy(factor, cx, cy) {
  const rect = canvas.getBoundingClientRect();
  const sx = cx !== undefined ? cx - rect.left : rect.width / 2;
  const sy = cy !== undefined ? cy - rect.top : rect.height / 2;
  const wx = (sx - renderer.offsetX) / renderer.scale;
  const wy = (sy - renderer.offsetY) / renderer.scale;
  const newScale = Math.max(0.14, Math.min(3.5, renderer.scale * factor));
  renderer.scale = newScale;
  renderer.offsetX = sx - wx * newScale;
  renderer.offsetY = sy - wy * newScale;
  renderer.draw(state, ui);
}

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY);
}, { passive: false });

// Touch controls for mobile: single-finger pan/tap & two-finger pinch-zoom
let touchState = null;
canvas.addEventListener('touchstart', (e) => {
  if (e.touches.length === 1) {
    const t = e.touches[0];
    touchState = {
      mode: 'pan',
      moved: false,
      startX: t.clientX,
      startY: t.clientY,
      offsetX: renderer.offsetX,
      offsetY: renderer.offsetY,
    };
  } else if (e.touches.length === 2) {
    const [a, b] = e.touches;
    touchState = {
      mode: 'pinch',
      dist: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
      midX: (a.clientX + b.clientX) / 2,
      midY: (a.clientY + b.clientY) / 2,
    };
  }
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
  if (!touchState) return;
  if (e.touches.length === 1 && touchState.mode === 'pan') {
    const t = e.touches[0];
    const dx = t.clientX - touchState.startX;
    const dy = t.clientY - touchState.startY;
    if (Math.hypot(dx, dy) > 6) touchState.moved = true;
    if (touchState.moved) {
      e.preventDefault();
      renderer.offsetX = touchState.offsetX + dx;
      renderer.offsetY = touchState.offsetY + dy;
      renderer.draw(state, ui);
    }
  } else if (e.touches.length === 2 && touchState.mode === 'pinch') {
    e.preventDefault();
    const [a, b] = e.touches;
    const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
    const midX = (a.clientX + b.clientX) / 2;
    const midY = (a.clientY + b.clientY) / 2;
    if (touchState.dist > 0) {
      zoomBy(dist / touchState.dist, midX, midY);
    }
    touchState.dist = dist;
    touchState.midX = midX;
    touchState.midY = midY;
  }
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
  if (touchState && touchState.mode === 'pan' && !touchState.moved) {
    handleLeftClick(touchState.startX, touchState.startY);
  }
  if (e.touches.length === 0) touchState = null;
}, { passive: true });

// Wire buttons
document.getElementById('btn-start-game').addEventListener('click', startGame);
document.getElementById('btn-victory-new').addEventListener('click', () => {
  document.getElementById('modal-victory').classList.add('hidden');
  document.getElementById('modal-start').classList.remove('hidden');
});
document.getElementById('btn-menu').addEventListener('click', () => {
  document.getElementById('modal-start').classList.remove('hidden');
});
document.getElementById('btn-help').addEventListener('click', () => {
  document.getElementById('modal-help').classList.remove('hidden');
});
function openDiplomacyModal() {
  const modal = document.getElementById('modal-diplomacy');
  const box = document.getElementById('diplomacy-list');
  box.innerHTML = '';
  const powers = [...MAJOR_POWERS, 'NEUTRAL'];
  for (const pid of powers) {
    const f = FACTIONS[pid];
    const side = state.alliances[pid] || 'NEUTRAL';
    const row = document.createElement('div');
    row.className = 'diplo-row';
    const canDeclare = pid !== state.playerPower && side === 'NEUTRAL' && state.activePower === state.playerPower;
    row.innerHTML = `
      <div class="diplo-left"><span class="swatch" style="background:${f.color}"></span>${f.name}</div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="diplo-side">${side}</span>
        ${canDeclare ? `<button class="btn btn-small btn-royale" data-war="${pid}">Declare War</button>` : ''}
      </div>
    `;
    box.appendChild(row);
  }
  for (const btn of box.querySelectorAll('[data-war]')) {
    btn.addEventListener('click', () => {
      declareWar(state, state.playerPower, btn.dataset.war);
      openDiplomacyModal();
      recomputeHighlights();
      renderAll();
    });
  }
  modal.classList.remove('hidden');
}

document.getElementById('btn-build').addEventListener('click', openBuildModal);
elBtnDiplomacy.addEventListener('click', openDiplomacyModal);
elBtnBattleRoyale.addEventListener('click', () => {
  if (!state.selectedHex || state.phase !== 'COMBAT' || state.activePower !== state.playerPower) return;
  const res = resolveBattleRoyale(state, state.selectedHex.col, state.selectedHex.row, state.activePower);
  if (res.ok) {
    state.armedUnitId = null;
    recomputeHighlights();
    renderAll();
    checkVictoryUI();
  }
});
document.getElementById('btn-phase').addEventListener('click', () => {
  if (state.activePower !== state.playerPower || aiRunning) return;
  advancePhase(state);
  recomputeHighlights();
  renderAll();
  maybeRunAI();
});
document.getElementById('btn-zoom-in').addEventListener('click', () => zoomBy(1.25));
document.getElementById('btn-zoom-out').addEventListener('click', () => zoomBy(0.8));
document.getElementById('btn-zoom-fit').addEventListener('click', () => {
  renderer.fitToScreen();
  renderer.draw(state, ui);
});
document.getElementById('btn-clear-log').addEventListener('click', () => {
  state.log = [];
  renderSidebar();
});
document.getElementById('combat-cancel').addEventListener('click', () => {
  state.armedUnitId = null;
  recomputeHighlights();
  renderAll();
});

for (const btn of document.querySelectorAll('[data-close]')) {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.close).classList.add('hidden');
  });
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    state.armedUnitId = null;
    state.buildModeType = null;
    recomputeHighlights();
    renderAll();
  }
});

window.addEventListener('resize', () => {
  renderer.resize();
  if (isMobileView()) renderer.fitToScreen();
  renderer.draw(state, ui);
});

window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    renderer.resize();
    renderer.fitToScreen();
    renderer.draw(state, ui);
  }, 150);
});

// Boot
if (isMobileView()) {
  elSidebar.classList.add('collapsed');
  elSidebarToggle.setAttribute('aria-expanded', 'false');
  elSidebarArrow.textContent = '▴';
}
initFeedbackUI(() => ({
  scenarioId: state.scenarioId,
  playerPower: state.playerPower,
  date: formatDate(state),
  turn: state.turn,
  phase: state.phase,
}));
initStartModal();
renderer.resize();
renderer.fitToScreen();
renderAll();
