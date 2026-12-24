import { GRID_COLS, GRID_ROWS, HEX_RADIUS, MAP_BOUNDS } from './constants.js';
import {
  COUNTRY_POLYGONS,
  CITIES,
  MOUNTAIN_ZONES,
  FOREST_ZONES,
  MARSH_ZONES,
  pointInPolygon,
} from './geography.js';
import { hexKey, hexToPixel, getNeighbors } from './hex.js';

export function colRowToLonLat(col, row) {
  const w = GRID_COLS;
  const h = GRID_ROWS;
  const u = (col + 0.5 * (row & 1)) / (w - 1);
  const v = row / (h - 1);
  const lon = MAP_BOUNDS.lonMin + u * (MAP_BOUNDS.lonMax - MAP_BOUNDS.lonMin);
  // North at top (row 0 = latMax)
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
      // Iterate in reverse so smaller overlay countries (Belgium, Albania, etc.) win priority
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
        // Desert in North Africa & Middle East
        if ((country === 'EGYPT' || country === 'LIBYA' || country === 'ALGERIA' ||
             country === 'TUNISIA' || country === 'MOROCCO' || country === 'MIDDLE_EAST') && lat < 33.5) {
          terrain = 'DESERT';
        }
        // Check marsh
        for (const [cx, cy, rx, ry] of MARSH_ZONES) {
          if (inEllipse(lon, lat, cx, cy, rx, ry)) {
            terrain = 'MARSH';
            break;
          }
        }
        // Check forest
        if (terrain === 'CLEAR') {
          for (const [cx, cy, rx, ry] of FOREST_ZONES) {
            if (inEllipse(lon, lat, cx, cy, rx, ry)) {
              terrain = 'FOREST';
              break;
            }
          }
        }
        // Check mountains (highest visual/cost priority except city)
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
        country,       // original geographic country id (e.g. 'BELGIUM', 'FRANCE')
        baseOwner: owner,
        owner,         // current controlling power
        terrain,       // SEA, COAST, CLEAR, FOREST, MOUNTAIN, MARSH, DESERT, CITY, CAPITAL
        city: null,    // { id, name, isCapital }
        isPort: false,
      };
      hexes.set(hexKey(col, row), hex);
      rowArr.push(hex);
    }
    grid.push(rowArr);
  }

  // Carve coastal sea tiles
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const h = grid[row][col];
      if (h.terrain === 'SEA') {
        const nbrs = getNeighbors(col, row, GRID_COLS, GRID_ROWS);
        if (nbrs.some((n) => grid[n.row][n.col].country !== null)) {
          h.terrain = 'COAST';
        }
      }
    }
  }

  // Place cities (ensuring each snaps to a land hex if possible)
  const cityHexMap = new Map();
  for (const [id, name, lon, lat, isCapital, defaultOwner] of CITIES) {
    const start = lonLatToNearestHex(lon, lat);
    let target = grid[start.row][start.col];
    if (!target.country) {
      // Search immediate neighbors for a land hex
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
    // Mark port if adjacent to sea/coast
    const nbrs = getNeighbors(target.col, target.row, GRID_COLS, GRID_ROWS);
    target.isPort = nbrs.some((n) => {
      const nh = grid[n.row][n.col];
      return nh.terrain === 'SEA' || nh.terrain === 'COAST';
    });
    cityHexMap.set(id, target);
  }

  // Count Belgium hexes for sanity check (spec requires 6–10 hexes)
  let belgiumCount = 0;
  for (const h of hexes.values()) {
    if (h.country === 'BELGIUM') belgiumCount++;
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
    belgiumCount,
  };
}
