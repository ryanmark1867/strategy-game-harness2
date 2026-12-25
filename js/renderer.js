import { FACTIONS, HEX_RADIUS, UNIT_TYPES } from './constants.js';
import { COUNTRY_COLORS, COUNTRY_LABELS } from './geography.js';
import { hexKey, hexToPixel, traceHexPath } from './hex.js';
import { lonLatToNearestHex } from './map.js';
import { areEnemies, getUnitsAt } from './engine.js';

export class MapRenderer {
  constructor(canvas, map) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.map = map;

    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.dpr = window.devicePixelRatio || 1;

    this.baseCanvas = document.createElement('canvas');
    this.baseCanvas.width = Math.ceil(map.width);
    this.baseCanvas.height = Math.ceil(map.height);
    this.bakeTerrain();
  }

  bakeTerrain() {
    const ctx = this.baseCanvas.getContext('2d');
    const r = this.map.radius;

    // Classic vintage wargame ocean gradient (inspired by AH Third Reich)
    const grad = ctx.createLinearGradient(0, 0, 0, this.map.height);
    grad.addColorStop(0, '#5d83a3');
    grad.addColorStop(0.5, '#6d94b3');
    grad.addColorStop(1, '#587e9e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.map.width, this.map.height);

    // 1. Draw each hex fill (per-country vintage tint; terrain overlays preserve country identity)
    for (const h of this.map.hexes.values()) {
      traceHexPath(ctx, h.x, h.y, r + 0.25);
      if (h.terrain === 'SEA') {
        ctx.fillStyle = '#6289a9';
      } else if (h.terrain === 'COAST') {
        ctx.fillStyle = '#87aec9';
      } else {
        ctx.fillStyle = COUNTRY_COLORS[h.country] || FACTIONS[h.baseOwner]?.mapFill || '#c9c2ab';
      }
      ctx.fill();

      // Subtle hex grid (lighter on sea, fine graphite on land)
      ctx.strokeStyle = h.country ? 'rgba(35, 32, 26, 0.20)' : 'rgba(220, 238, 252, 0.18)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Subtle desert stipple (keeps country hue visible)
      if (h.terrain === 'DESERT') {
        ctx.fillStyle = 'rgba(182, 148, 86, 0.22)';
        ctx.fillRect(h.x - 5, h.y - 2, 2.2, 1.2);
        ctx.fillRect(h.x + 2, h.y + 3, 2.5, 1.2);
        ctx.fillRect(h.x - 1, h.y + 5, 1.8, 1.0);
      }

      // Refined terrain symbols (overlaid so country tint & borders stay readable)
      if (h.terrain === 'MOUNTAIN') {
        ctx.save();
        ctx.fillStyle = 'rgba(110, 96, 80, 0.22)';
        traceHexPath(ctx, h.x, h.y, r - 0.8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(58, 48, 38, 0.72)';
        ctx.lineWidth = 1.0;
        ctx.fillStyle = 'rgba(120, 106, 90, 0.68)';
        // Twin alpine peaks
        for (const [dx, dy, sc] of [[-3.5, 1.5, 0.78], [2.5, 0.5, 1.0]]) {
          ctx.beginPath();
          ctx.moveTo(h.x + dx, h.y + dy - 7 * sc);
          ctx.lineTo(h.x + dx + 6 * sc, h.y + dy + 4 * sc);
          ctx.lineTo(h.x + dx - 6 * sc, h.y + dy + 4 * sc);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Snow ridge highlight
          ctx.fillStyle = 'rgba(244, 240, 232, 0.72)';
          ctx.beginPath();
          ctx.moveTo(h.x + dx, h.y + dy - 7 * sc);
          ctx.lineTo(h.x + dx + 2.2 * sc, h.y + dy - 2.3 * sc);
          ctx.lineTo(h.x + dx - 1.5 * sc, h.y + dy - 2.8 * sc);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(120, 106, 90, 0.68)';
        }
        ctx.restore();
      } else if (h.terrain === 'FOREST') {
        ctx.save();
        ctx.fillStyle = 'rgba(42, 82, 46, 0.22)';
        traceHexPath(ctx, h.x, h.y, r - 0.8);
        ctx.fill();
        ctx.fillStyle = 'rgba(38, 76, 40, 0.58)';
        for (const [dx, dy] of [[-4.2, 2], [4.0, 2.5], [0, -2.8]]) {
          ctx.beginPath();
          ctx.moveTo(h.x + dx, h.y + dy - 4.5);
          ctx.lineTo(h.x + dx + 3.0, h.y + dy + 2.2);
          ctx.lineTo(h.x + dx - 3.0, h.y + dy + 2.2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (h.terrain === 'MARSH') {
        ctx.save();
        ctx.strokeStyle = 'rgba(54, 106, 92, 0.62)';
        ctx.lineWidth = 1.05;
        for (const [dx, dy] of [[-5, -2], [1, 1], [-3, 4]]) {
          ctx.beginPath();
          ctx.moveTo(h.x + dx, h.y + dy);
          ctx.lineTo(h.x + dx + 6, h.y + dy);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(62, 118, 96, 0.45)';
        ctx.beginPath();
        ctx.arc(h.x + 4, h.y - 3, 1.3, 0, Math.PI * 2);
        ctx.arc(h.x - 4, h.y + 1, 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Crisp coastlines along exact hex edges (dark ink border between land & water)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(28, 52, 74, 0.85)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of this.map.coastEdges || []) {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();
    ctx.restore();

    // 3. Crisp political country borders (makes every Balkan/Baltic/European nation distinct!)
    ctx.save();
    ctx.lineCap = 'round';
    // Outer soft shadow for legibility
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.32)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of this.map.borderEdges || []) {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();
    // Crisp dark ink border
    ctx.strokeStyle = 'rgba(54, 34, 24, 0.88)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of this.map.borderEdges || []) {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();
    ctx.restore();

    // 4. Draw 1939 railway lines (distinct dashed style; Russian gauge slightly warmer brown)
    ctx.save();
    for (const edge of this.map.railEdges || []) {
      const path = edge.path;
      if (!path || path.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y);
      }
      ctx.strokeStyle = edge.gauge === 'RUS'
        ? 'rgba(110, 42, 34, 0.78)'
        : edge.gauge === 'IBE'
          ? 'rgba(98, 74, 28, 0.78)'
          : 'rgba(34, 34, 38, 0.72)';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 240, 224, 0.65)';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([2.2, 4.2]);
      ctx.stroke();
    }
    ctx.restore();

    // 5. Country watermark labels (classic printed wargame feel)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [txt, lon, lat, sz] of COUNTRY_LABELS) {
      const hc = lonLatToNearestHex(lon, lat);
      const p = hexToPixel(hc.col, hc.row, this.map.radius);
      ctx.font = `700 ${sz}px Georgia, "Times New Roman", serif`;
      ctx.fillStyle = 'rgba(255, 250, 238, 0.35)';
      ctx.fillText(txt, p.x + 0.6, p.y + 0.6);
      ctx.fillStyle = 'rgba(36, 28, 22, 0.42)';
      ctx.fillText(txt, p.x, p.y);
    }
    ctx.restore();

    // 6. Regional sea labels (classic italic serif)
    ctx.save();
    ctx.font = 'italic 700 15px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    const waterLabels = [
      ['ATLANTIC OCEAN', -7.8, 46.5],
      ['NORTH SEA', 3.0, 56.5],
      ['MEDITERRANEAN SEA', 17.5, 35.2],
      ['BLACK SEA', 34.5, 43.2],
      ['BALTIC SEA', 19.2, 57.5],
    ];
    for (const [txt, lon, lat] of waterLabels) {
      const hc = lonLatToNearestHex(lon, lat);
      const p = hexToPixel(hc.col, hc.row, this.map.radius);
      ctx.fillStyle = 'rgba(18, 40, 62, 0.36)';
      ctx.fillText(txt, p.x, p.y);
    }
    ctx.restore();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.max(1, Math.floor(rect.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * this.dpr));
  }

  fitToScreen() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const sx = rect.width / this.map.width;
    const sy = rect.height / this.map.height;
    this.scale = Math.min(sx, sy) * 0.98;
    this.offsetX = (rect.width - this.map.width * this.scale) / 2;
    this.offsetY = (rect.height - this.map.height * this.scale) / 2;
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - this.offsetX) / this.scale,
      y: (sy - this.offsetY) / this.scale,
    };
  }

  draw(state, ui) {
    const ctx = this.ctx;
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.fillStyle = '#1b354d';
    ctx.fillRect(0, 0, w, h);

    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    // 1. Baked terrain
    ctx.drawImage(this.baseCanvas, 0, 0);

    const r = this.map.radius;

    // 2. Ownership tint overlay for captured hexes (differs from baseOwner)
    for (const hex of this.map.hexes.values()) {
      if (hex.country && hex.owner !== hex.baseOwner) {
        const f = FACTIONS[hex.owner] || FACTIONS.NEUTRAL;
        traceHexPath(ctx, hex.x, hex.y, r - 0.5);
        ctx.fillStyle = f.mapFill;
        ctx.globalAlpha = 0.72;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = f.mapBorder;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    // 3. Build mode highlighted friendly cities
    if (state.buildModeType) {
      for (const hex of this.map.hexes.values()) {
        if (hex.city && hex.owner === state.activePower) {
          traceHexPath(ctx, hex.x, hex.y, r - 1);
          ctx.fillStyle = 'rgba(92, 184, 92, 0.38)';
          ctx.fill();
          ctx.strokeStyle = '#6fe06f';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }

    // 4. Reachable hexes highlight
    if (ui.reachable && ui.reachable.size > 0) {
      for (const k of ui.reachable.keys()) {
        const [c, row] = k.split(',').map(Number);
        const hex = this.map.grid[row][c];
        traceHexPath(ctx, hex.x, hex.y, r - 1);
        ctx.fillStyle = 'rgba(92, 200, 120, 0.28)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(130, 240, 150, 0.72)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    // 5. Combat armed valid target highlights
    if (state.armedUnitId && ui.armedTargets && ui.armedTargets.length > 0) {
      for (const t of ui.armedTargets) {
        const hex = this.map.grid[t.row][t.col];
        traceHexPath(ctx, hex.x, hex.y, r - 1);
        ctx.fillStyle = 'rgba(230, 68, 68, 0.35)';
        ctx.fill();
        ctx.strokeStyle = '#ff6666';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }

    // 6. Cities & Capitals
    for (const hex of this.map.hexes.values()) {
      if (!hex.city) continue;
      const f = FACTIONS[hex.owner] || FACTIONS.NEUTRAL;
      ctx.save();
      if (hex.city.isCapital) {
        ctx.fillStyle = '#f2c94c';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(hex.x, hex.y, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = f.counterBand;
        ctx.beginPath();
        ctx.arc(hex.x, hex.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#e8e8e8';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(hex.x, hex.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Show city label when zoomed in enough or if capital
      if (this.scale >= 0.72 || hex.city.isCapital) {
        ctx.font = hex.city.isCapital ? 'bold 10px system-ui, sans-serif' : '600 8.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.68)';
        ctx.fillText(hex.city.name, hex.x + 0.8, hex.y + 13.8);
        ctx.fillStyle = hex.city.isCapital ? '#fff6d6' : '#f0f0f0';
        ctx.fillText(hex.city.name, hex.x, hex.y + 13);
      }
      ctx.restore();
    }

    // 7. Selected hex & hover hex
    if (ui.hoverHex) {
      traceHexPath(ctx, ui.hoverHex.x, ui.hoverHex.y, r - 0.8);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    if (state.selectedHex) {
      const sh = this.map.grid[state.selectedHex.row][state.selectedHex.col];
      traceHexPath(ctx, sh.x, sh.y, r - 0.5);
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // 8. Units (Square NATO counters showing ATK - DEF - MOV!)
    const byHex = new Map();
    for (const u of state.units) {
      const k = hexKey(u.col, u.row);
      if (!byHex.has(k)) byHex.set(k, []);
      byHex.get(k).push(u);
    }

    for (const [k, stack] of byHex.entries()) {
      const [c, row] = k.split(',').map(Number);
      const hex = this.map.grid[row][c];
      // Show selected unit on top if in this stack
      let top = stack[stack.length - 1];
      if (state.selectedUnitId) {
        const sel = stack.find((u) => u.id === state.selectedUnitId);
        if (sel) top = sel;
      }
      if (state.armedUnitId) {
        const armed = stack.find((u) => u.id === state.armedUnitId);
        if (armed) top = armed;
      }

      // Draw stacked shadow cards behind top counter
      const s = 22;
      if (stack.length > 1) {
        for (let i = Math.min(2, stack.length - 1); i >= 1; i--) {
          ctx.fillStyle = '#262b30';
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 0.9;
          ctx.fillRect(hex.x - s / 2 + i * 2.2, hex.y - s / 2 - i * 2.2, s, s);
          ctx.strokeRect(hex.x - s / 2 + i * 2.2, hex.y - s / 2 - i * 2.2, s, s);
        }
      }

      this.drawSquareCounter(ctx, hex.x, hex.y, s, top, state);

      // Stack badge
      if (stack.length > 1) {
        ctx.fillStyle = '#111';
        ctx.strokeStyle = '#f2c94c';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(hex.x + s / 2 - 1, hex.y - s / 2 + 1, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 8px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(stack.length), hex.x + s / 2 - 1, hex.y - s / 2 + 1.5);
        ctx.textBaseline = 'alphabetic';
      }
    }

    // 8b. Ghost units (queued builds with countdown badges on cities)
    for (const g of state.buildQueue || []) {
      const hex = this.map.grid[g.row][g.col];
      if (!hex) continue;
      const f = FACTIONS[g.owner] || FACTIONS.NEUTRAL;
      const def = UNIT_TYPES[g.type];
      const s = 20;
      // Offset slightly so it stays visible even if a unit stands on the city
      const gx = hex.x + 8;
      const gy = hex.y - 8;
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = f.counterBg;
      ctx.fillRect(gx - s / 2, gy - s / 2, s, s);
      ctx.strokeStyle = '#ffd447';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 2]);
      ctx.strokeRect(gx - s / 2, gy - s / 2, s, s);
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#111';
      ctx.font = 'bold 6.2px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(def.short, gx, gy - 1.5);
      ctx.fillStyle = '#8b1e1e';
      ctx.font = 'bold 7.5px ui-monospace, Consolas, monospace';
      ctx.fillText(`T-${g.turnsLeft}`, gx, gy + 7);
      ctx.restore();
    }

    // 9. Right-click combat targeting arrow
    if (state.armedUnitId && ui.mouseWorld) {
      const armed = state.units.find((u) => u.id === state.armedUnitId);
      if (armed) {
        const ah = this.map.grid[armed.row][armed.col];
        ctx.save();
        ctx.strokeStyle = '#ff4d4d';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(ah.x, ah.y);
        ctx.lineTo(ui.mouseWorld.x, ui.mouseWorld.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  drawSquareCounter(ctx, cx, cy, size, unit, state) {
    const f = FACTIONS[unit.owner] || FACTIONS.NEUTRAL;
    const def = UNIT_TYPES[unit.type];
    const x = cx - size / 2;
    const y = cy - size / 2;
    const isSelected = state.selectedUnitId === unit.id;
    const isArmed = state.armedUnitId === unit.id;

    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(x + 1.5, y + 1.5, size, size);

    // Base square
    ctx.fillStyle = f.counterBg;
    ctx.fillRect(x, y, size, size);

    // Top faction band
    ctx.fillStyle = f.counterBand;
    ctx.fillRect(x, y, size, 4);

    // Border
    ctx.strokeStyle = isArmed ? '#ff3b3b' : isSelected ? '#ffd447' : '#111111';
    ctx.lineWidth = isArmed || isSelected ? 2.2 : 1.1;
    ctx.strokeRect(x, y, size, size);

    // NATO-inspired symbol box inside upper half
    const bx = cx - 6.5;
    const by = y + 5.5;
    const bw = 13;
    const bh = 8;
    ctx.strokeStyle = '#1b1b1b';
    ctx.fillStyle = '#1b1b1b';
    ctx.lineWidth = 1;
    if (unit.domain === 'land') {
      ctx.strokeRect(bx, by, bw, bh);
      if (def.symbol === 'infantry') {
        ctx.beginPath();
        ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by + bh);
        ctx.moveTo(bx + bw, by); ctx.lineTo(bx, by + bh);
        ctx.stroke();
      } else if (def.symbol === 'armour') {
        ctx.beginPath();
        ctx.ellipse(cx, by + bh / 2, 4.2, 2.4, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (def.symbol === 'artillery') {
        ctx.beginPath();
        ctx.arc(cx, by + bh / 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (unit.domain === 'naval') {
      // Ship silhouette / letter
      ctx.beginPath();
      ctx.moveTo(bx, by + 5);
      ctx.lineTo(bx + bw, by + 5);
      ctx.lineTo(bx + bw - 2, by + 8);
      ctx.lineTo(bx + 2, by + 8);
      ctx.closePath();
      ctx.fill();
      ctx.font = 'bold 6px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(def.short, cx, by + 4.3);
    } else {
      // Air wings symbol
      ctx.font = 'bold 6.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(def.short, cx, by + 5.5);
      ctx.beginPath();
      ctx.moveTo(bx + 1, by + 7);
      ctx.lineTo(cx, by + 5.2);
      ctx.lineTo(bx + bw - 1, by + 7);
      ctx.stroke();
    }

    // Bottom stats line: ATK - DEF - MOV
    ctx.fillStyle = '#0d0d0d';
    ctx.font = 'bold 6.8px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${unit.atk}-${unit.def}-${unit.move}`, cx, y + size - 2.3);

    // Subtle spent indicator dot
    if (unit.owner === state.activePower &&
        ((state.phase === 'MOVEMENT' && unit.movesLeft === 0) ||
         (state.phase === 'COMBAT' && unit.hasAttacked))) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x, y, size, size);
    }
  }
}
