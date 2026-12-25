import { GRID_COLS, GRID_ROWS, HEX_RADIUS, MAP_BOUNDS } from './constants.js';
import {
  COUNTRY_POLYGONS,
  CITIES,
  MOUNTAIN_ZONES,
  FOREST_ZONES,
  MARSH_ZONES,
  RAIL_LINES,
  pointInPolygon,
} from './geography.js';
import { hexKey, hexToPixel, getNeighbors, hexDistance } from './hex.js';

export function colRowToLonLat(col, row) {
  const w = GRID_COLS;
  const h = GRID_ROWS;
  const u = (col + 0.5 * (row & 1)) / (w - 1);
  const v = row / (h - 1);
  const lon = MAP_BOUNDS.lonMin + u * (MAP_BOUNDS.lonMax - MAP_BOUNDS.lonMin);
  const lat = MAP_BOUNDS.latMax - v * (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin);
  return { lon, lat };
}

export function lonLatToNearestHex(lon, lat) {
  const u = (lon - MAP_BOUNDS.lonMin) / (MAP_BOUNDS.lonMax - MAP_BOUNDS.lonMin);
  const v = (MAP_BOUNDS.latMax - lat) / (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin);
  let row = Math.round(v * (GRID_ROWS - 1));
  row = Math.max(0, Math.min(GRID_ROWS - 1, row));
  let col = Math.round(u * (GRID_COLS - 1) - 0.5 * (row & 1));
  col = Math.max(0, Math.min(GRID_COLS - 1, col));
  return { col, row };
}

function inEllipse(lon, lat, cx, cy, rx, ry) {
  const dx = (lon - cx) / rx;
  const dy = (lat - cy) / ry;
  return dx * dx + dy * dy <= 1.0;
}

// Flood-fill sea components starting from outer edges & known major seas.
// Any tiny inland "sea" pocket is a polygon seam artifact and gets filled with neighbor land.
function fillInlandSeaHoles(grid, cols, rows) {
  const majorWater = new Set();
  const queue = [];

  function seed(col, row) {
    if (col < 0 || col >= cols || row < 0 || row >= rows) return;
    const h = grid[row][col];
    if (h.country !== null) return;
    const k = hexKey(col, row);
    if (majorWater.has(k)) return;
    majorWater.add(k);
    queue.push(h);
  }

  for (let r = 0; r < rows; r++) {
    seed(0, r);
    seed(cols - 1, r);
  }
  for (let c = 0; c < cols; c++) {
    seed(c, 0);
    seed(c, rows - 1);
  }
  const seaSeeds = [
    [16.0, 35.5], // Mediterranean
    [34.5, 43.2], // Black Sea
    [19.5, 57.5], // Baltic Sea
    [51.5, 43.0], // Caspian Sea
    [27.5, 40.5], // Sea of Marmara / Dardanelles
  ];
  for (const [lon, lat] of seaSeeds) {
    const p = lonLatToNearestHex(lon, lat);
    seed(p.col, p.row);
  }

  while (queue.length > 0) {
    const cur = queue.shift();
    for (const n of getNeighbors(cur.col, cur.row, cols, rows)) {
      seed(n.col, n.row);
    }
  }

  let filled = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = grid[r][c];
      if (h.country === null && !majorWater.has(hexKey(c, r))) {
        const nbrs = getNeighbors(c, r, cols, rows);
        const land = nbrs.map((n) => grid[n.row][n.col]).find((n) => n.country !== null);
        if (land) {
          h.country = land.country;
          h.owner = land.owner;
          h.baseOwner = land.baseOwner;
          h.terrain = 'CLEAR';
          filled++;
        }
      }
    }
  }
  return filled;
}

function findRailPath(grid, cols, rows, startHex, endHex) {
  const startKey = hexKey(startHex.col, startHex.row);
  const endKey = hexKey(endHex.col, endHex.row);
  const cameFrom = new Map([[startKey, null]]);
  const gScore = new Map([[startKey, 0]]);
  const open = [startHex];

  while (open.length > 0) {
    open.sort((a, b) => {
      const fa = (gScore.get(hexKey(a.col, a.row)) ?? Infinity) + hexDistance(a, endHex);
      const fb = (gScore.get(hexKey(b.col, b.row)) ?? Infinity) + hexDistance(b, endHex);
      return fa - fb;
    });
    const cur = open.shift();
    const curKey = hexKey(cur.col, cur.row);
    if (curKey === endKey) {
      const path = [];
      let k = endKey;
      while (k) {
        const [c, r] = k.split(',').map(Number);
        path.push(grid[r][c]);
        k = cameFrom.get(k);
      }
      path.reverse();
      return path;
    }

    for (const n of getNeighbors(cur.col, cur.row, cols, rows)) {
      const nh = grid[n.row][n.col];
      if (nh.country === null) continue;
      const stepCost = nh.terrain === 'MOUNTAIN' ? 2.2 : 1;
      const tentative = (gScore.get(curKey) ?? Infinity) + stepCost;
      const nk = hexKey(n.col, n.row);
      if (tentative < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, curKey);
        gScore.set(nk, tentative);
        open.push(nh);
      }
    }
  }
  return null;
}

export function generateMap() {
  const hexes = new Map();
  const grid = [];

  for (let row = 0; row < GRID_ROWS; row++) {
    const rowArr = [];
    for (let col = 0; col < GRID_COLS; col++) {
      const { lon, lat } = colRowToLonLat(col, row);
      const { x, y } = hexToPixel(col, row, HEX_RADIUS);

      let country = null;
      let owner = null;
      for (let i = COUNTRY_POLYGONS.length - 1; i >= 0; i--) {
        const cp = COUNTRY_POLYGONS[i];
        if (pointInPolygon(lon, lat, cp.poly)) {
          country = cp.id;
          owner = cp.owner;
          break;
        }
      }

      let terrain = country ? 'CLEAR' : 'SEA';

      if (country) {
        if ((country === 'EGYPT' || country === 'LIBYA' || country === 'ALGERIA' ||
             country === 'TUNISIA' || country === 'MOROCCO' || country === 'MIDDLE_EAST') && lat < 33.5) {
          terrain = 'DESERT';
        }
        for (const [cx, cy, rx, ry] of MARSH_ZONES) {
          if (inEllipse(lon, lat, cx, cy, rx, ry)) {
            terrain = 'MARSH';
            break;
          }
        }
        if (terrain === 'CLEAR') {
          for (const [cx, cy, rx, ry] of FOREST_ZONES) {
            if (inEllipse(lon, lat, cx, cy, rx, ry)) {
              terrain = 'FOREST';
              break;
            }
          }
        }
        for (const [cx, cy, rx, ry] of MOUNTAIN_ZONES) {
          if (inEllipse(lon, lat, cx, cy, rx, ry)) {
            terrain = 'MOUNTAIN';
            break;
          }
        }
      }

      const hex = {
        col,
        row,
        x,
        y,
        lon,
        lat,
        country,
        baseOwner: owner,
        owner,
        terrain,
        city: null,
        isPort: false,
        isShore: false,
        hasRail: false,
        railGauge: null,
      };
      hexes.set(hexKey(col, row), hex);
      rowArr.push(hex);
    }
    grid.push(rowArr);
  }

  // Eliminate stray inland dark-blue sea pockets (repeat until clean)
  let totalFilled = 0;
  for (let pass = 0; pass < 4; pass++) {
    const f = fillInlandSeaHoles(grid, GRID_COLS, GRID_ROWS);
    totalFilled += f;
    if (f === 0) break;
  }

  // Carve coastal sea tiles & mark shore land tiles (for battleship bombardment)
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const h = grid[row][col];
      const nbrs = getNeighbors(col, row, GRID_COLS, GRID_ROWS);
      if (h.terrain === 'SEA') {
        if (nbrs.some((n) => grid[n.row][n.col].country !== null)) {
          h.terrain = 'COAST';
        }
      } else if (h.country !== null) {
        h.isShore = nbrs.some((n) => grid[n.row][n.col].country === null);
      }
    }
  }

  // Place cities
  const cityHexMap = new Map();
  for (const [id, name, lon, lat, isCapital, defaultOwner] of CITIES) {
    const start = lonLatToNearestHex(lon, lat);
    let target = grid[start.row][start.col];
    if (!target.country) {
      const nbrs = getNeighbors(start.col, start.row, GRID_COLS, GRID_ROWS);
      const land = nbrs.map((n) => grid[n.row][n.col]).find((n) => n.country !== null);
      if (land) target = land;
    }
    target.terrain = isCapital ? 'CAPITAL' : 'CITY';
    target.city = { id, name, isCapital };
    if (!target.owner || target.owner === 'NEUTRAL') {
      target.owner = defaultOwner;
    }
    target.baseOwner = defaultOwner;
    const nbrs = getNeighbors(target.col, target.row, GRID_COLS, GRID_ROWS);
    target.isPort = nbrs.some((n) => grid[n.row][n.col].country === null);
    target.isShore = target.isPort;
    cityHexMap.set(id, target);
  }

  // Build deduplicated 1939 railway edges & rail graph (keeping gauges strictly separate!)
  const seenPairs = new Set();
  const railEdges = [];
  const railAdj = new Map();

  for (const [cityA, cityB, gauge] of RAIL_LINES) {
    const pairKey = [cityA, cityB].sort().join('|');
    if (seenPairs.has(pairKey)) continue;
    const hA = cityHexMap.get(cityA);
    const hB = cityHexMap.get(cityB);
    if (!hA || !hB) continue;
    const path = findRailPath(grid, GRID_COLS, GRID_ROWS, hA, hB);
    if (!path || path.length < 2) continue;

    seenPairs.add(pairKey);
    railEdges.push({ from: cityA, to: cityB, gauge, path });
    for (let i = 0; i < path.length; i++) {
      const ph = path[i];
      ph.hasRail = true;
      ph.railGauge = gauge;
      const pk = hexKey(ph.col, ph.row);
      if (!railAdj.has(pk)) railAdj.set(pk, new Set());
      if (i > 0) {
        const prev = path[i - 1];
        const prk = hexKey(prev.col, prev.row);
        if (!railAdj.has(prk)) railAdj.set(prk, new Set());
        railAdj.get(pk).add(prk);
        railAdj.get(prk).add(pk);
      }
    }
  }

  let belgiumCount = 0;
  for (const h of hexes.values()) {
    if (h.country === 'BELGIUM') belgiumCount++;
  }

  // Compute exact hex-edge segments for crisp coastlines & political country borders.
  // For pointy-top odd-r hexes, vertex i is at (60*i - 30)°, so edge i connects
  // vertex i -> (i+1)%6 facing: 0=E, 1=SE, 2=SW, 3=W, 4=NW, 5=NE.
  const EVEN_EDGE_DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]];
  const ODD_EDGE_DIRS  = [[1, 0], [1, 1], [0, 1],  [-1, 0], [0, -1],  [1, -1]];
  const coastEdges = [];
  const borderEdges = [];
  const seenBorder = new Set();

  function hexVertex(h, i) {
    const a = (Math.PI / 180) * (60 * i - 30);
    return { x: h.x + HEX_RADIUS * Math.cos(a), y: h.y + HEX_RADIUS * Math.sin(a) };
  }

  for (let row = 0; row < GRID_ROWS; row++) {
    const dirs = (row & 1) ? ODD_EDGE_DIRS : EVEN_EDGE_DIRS;
    for (let col = 0; col < GRID_COLS; col++) {
      const h = grid[row][col];
      if (!h.country) continue;
      for (let i = 0; i < 6; i++) {
        const nc = col + dirs[i][0];
        const nr = row + dirs[i][1];
        const inBounds = nc >= 0 && nc < GRID_COLS && nr >= 0 && nr < GRID_ROWS;
        const nh = inBounds ? grid[nr][nc] : null;
        if (!nh || !nh.country) {
          const p1 = hexVertex(h, i);
          const p2 = hexVertex(h, (i + 1) % 6);
          coastEdges.push([p1.x, p1.y, p2.x, p2.y]);
        } else if (nh.country !== h.country) {
          const kA = hexKey(col, row);
          const kB = hexKey(nc, nr);
          const ek = kA < kB ? `${kA}|${kB}` : `${kB}|${kA}`;
          if (!seenBorder.has(ek)) {
            seenBorder.add(ek);
            const p1 = hexVertex(h, i);
            const p2 = hexVertex(h, (i + 1) % 6);
            borderEdges.push([p1.x, p1.y, p2.x, p2.y]);
          }
        }
      }
    }
  }

  const maxPx = hexToPixel(GRID_COLS - 1, GRID_ROWS - 1, HEX_RADIUS);
  return {
    cols: GRID_COLS,
    rows: GRID_ROWS,
    radius: HEX_RADIUS,
    width: maxPx.x + HEX_RADIUS * 2.5,
    height: maxPx.y + HEX_RADIUS * 2.2,
    hexes,
    grid,
    cityHexMap,
    railEdges,
    railAdj,
    coastEdges,
    borderEdges,
    belgiumCount,
    filledHoles: totalFilled,
  };
}
