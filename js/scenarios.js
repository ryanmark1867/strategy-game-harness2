import { UNIT_TYPES } from './constants.js';
import { hexKey, getNeighbors } from './hex.js';
import { lonLatToNearestHex } from './map.js';

let _unitSeq = 1;
export function resetUnitSeq() { _unitSeq = 1; }

export function createUnit(typeId, owner, col, row) {
  const def = UNIT_TYPES[typeId];
  return {
    id: `u_${_unitSeq++}`,
    type: typeId,
    name: `${owner} ${def.name}`,
    owner,
    domain: def.domain,
    col,
    row,
    originCol: col,
    originRow: row,
    atk: def.atk,
    def: def.def,
    maxAtk: def.atk,
    maxDef: def.def,
    move: def.move,
    movesLeft: def.move,
    hasMoved: false,
    hasAttacked: false,
  };
}

function findLandHex(map, lon, lat) {
  const p = lonLatToNearestHex(lon, lat);
  const h = map.grid[p.row][p.col];
  if (h && h.country) return h;
  const nbrs = getNeighbors(p.col, p.row, map.cols, map.rows);
  for (const n of nbrs) {
    if (map.grid[n.row][n.col].country) return map.grid[n.row][n.col];
  }
  return h;
}

function findSeaHex(map, lon, lat) {
  const p = lonLatToNearestHex(lon, lat);
  const h = map.grid[p.row][p.col];
  if (h && !h.country) return h;
  // BFS outwards to nearest sea hex
  const visited = new Set([hexKey(p.col, p.row)]);
  const q = [p];
  while (q.length > 0) {
    const cur = q.shift();
    for (const n of getNeighbors(cur.col, cur.row, map.cols, map.rows)) {
      const k = hexKey(n.col, n.row);
      if (visited.has(k)) continue;
      visited.add(k);
      const nh = map.grid[n.row][n.col];
      if (!nh.country) return nh;
      q.push(n);
    }
  }
  return h;
}

function placeUnit(units, map, type, owner, lon, lat) {
  const def = UNIT_TYPES[type];
  const h = def.domain === 'naval' ? findSeaHex(map, lon, lat) : findLandHex(map, lon, lat);
  units.push(createUnit(type, owner, h.col, h.row));
}

function setCountriesOwner(map, countryIds, newOwner) {
  const set = new Set(countryIds);
  for (const h of map.hexes.values()) {
    if (set.has(h.country)) {
      h.owner = newOwner;
    }
  }
}

export function buildScenarioState(scenarioId, map) {
  resetUnitSeq();
  // Reset map owners to base
  for (const h of map.hexes.values()) {
    h.owner = h.baseOwner;
  }

  const units = [];
  const brp = {
    UK: 110,
    FRANCE: 80,
    ITALY: 70,
    GERMANY: 150,
    USSR: 140,
    US: 180,
    POLAND: 40,
  };

  // Diplomatic sides: who is at war with whom at scenario start
  let activePowers = ['GERMANY', 'UK', 'FRANCE', 'ITALY', 'USSR', 'US'];
  let alliances = {
    UK: 'ALLIES',
    FRANCE: 'ALLIES',
    POLAND: 'ALLIES',
    USSR: 'ALLIES',
    US: 'ALLIES',
    MINOR_ALLIED: 'ALLIES',
    GERMANY: 'AXIS',
    ITALY: 'AXIS',
    MINOR_AXIS: 'AXIS',
    NEUTRAL: 'NEUTRAL',
  };

  if (scenarioId === '1939-09') {
    brp.GERMANY = 150; brp.UK = 100; brp.FRANCE = 90; brp.ITALY = 60; brp.USSR = 120; brp.US = 140;
    // Germany vs Poland, UK, France (Italy/USSR/US join in historical play or if selected by player)
    // Germany Eastern Front (Fall Weiss)
    placeUnit(units, map, 'ARM', 'GERMANY', 16.5, 52.0);
    placeUnit(units, map, 'INF', 'GERMANY', 16.5, 52.0);
    placeUnit(units, map, 'ARM', 'GERMANY', 17.8, 50.8);
    placeUnit(units, map, 'ART', 'GERMANY', 17.8, 50.8);
    placeUnit(units, map, 'INF', 'GERMANY', 19.5, 54.4);
    placeUnit(units, map, 'FTR', 'GERMANY', 15.2, 52.2);
    placeUnit(units, map, 'BMB', 'GERMANY', 13.4, 52.5);
    // Germany Western Wall
    placeUnit(units, map, 'INF', 'GERMANY', 7.3, 49.4);
    placeUnit(units, map, 'INF', 'GERMANY', 7.2, 51.0);
    placeUnit(units, map, 'ART', 'GERMANY', 8.3, 48.8);
    // Kriegsmarine
    placeUnit(units, map, 'BB', 'GERMANY', 8.5, 54.4);
    placeUnit(units, map, 'DD', 'GERMANY', 8.5, 54.4);
    placeUnit(units, map, 'SUB', 'GERMANY', 3.2, 55.2);
    placeUnit(units, map, 'SUB', 'GERMANY', -6.5, 52.5);

    // Poland
    placeUnit(units, map, 'INF', 'POLAND', 21.0, 52.2);
    placeUnit(units, map, 'INF', 'POLAND', 19.9, 50.1);
    placeUnit(units, map, 'INF', 'POLAND', 19.5, 52.8);
    placeUnit(units, map, 'ART', 'POLAND', 21.0, 52.2);
    placeUnit(units, map, 'FTR', 'POLAND', 21.2, 52.0);

    // France
    placeUnit(units, map, 'INF', 'FRANCE', 6.5, 49.0);
    placeUnit(units, map, 'INF', 'FRANCE', 6.8, 48.1);
    placeUnit(units, map, 'ARM', 'FRANCE', 2.35, 48.85);
    placeUnit(units, map, 'ART', 'FRANCE', 5.8, 49.0);
    placeUnit(units, map, 'INF', 'FRANCE', 5.8, 45.2);
    placeUnit(units, map, 'FTR', 'FRANCE', 2.35, 48.85);
    placeUnit(units, map, 'BMB', 'FRANCE', 4.8, 45.8);
    placeUnit(units, map, 'BB', 'FRANCE', 5.4, 42.6);
    placeUnit(units, map, 'DD', 'FRANCE', -3.5, 46.8);

    // UK
    placeUnit(units, map, 'INF', 'UK', -0.1, 51.5);
    placeUnit(units, map, 'ARM', 'UK', 1.85, 50.95);
    placeUnit(units, map, 'INF', 'UK', 29.9, 31.2); // Egypt
    placeUnit(units, map, 'FTR', 'UK', -0.1, 51.5);
    placeUnit(units, map, 'BMB', 'UK', -1.8, 52.6);
    placeUnit(units, map, 'BB', 'UK', -1.5, 50.2);
    placeUnit(units, map, 'CV', 'UK', -1.5, 50.2);
    placeUnit(units, map, 'DD', 'UK', -0.2, 56.8);
    placeUnit(units, map, 'BB', 'UK', 28.0, 32.5); // Med fleet

    // Italy
    placeUnit(units, map, 'INF', 'ITALY', 9.2, 45.46);
    placeUnit(units, map, 'INF', 'ITALY', 12.5, 41.9);
    placeUnit(units, map, 'ARM', 'ITALY', 13.2, 32.8); // Libya
    placeUnit(units, map, 'FTR', 'ITALY', 12.5, 41.9);
    placeUnit(units, map, 'BB', 'ITALY', 17.2, 39.5);
    placeUnit(units, map, 'DD', 'ITALY', 14.2, 40.2);
    placeUnit(units, map, 'SUB', 'ITALY', 15.8, 36.2);

    // USSR
    placeUnit(units, map, 'INF', 'USSR', 27.6, 53.9);
    placeUnit(units, map, 'ARM', 'USSR', 30.5, 50.4);
    placeUnit(units, map, 'INF', 'USSR', 30.3, 59.9);
    placeUnit(units, map, 'INF', 'USSR', 37.6, 55.7);
    placeUnit(units, map, 'ART', 'USSR', 30.5, 50.4);
    placeUnit(units, map, 'FTR', 'USSR', 37.6, 55.7);
    placeUnit(units, map, 'BMB', 'USSR', 32.0, 54.8);
    placeUnit(units, map, 'DD', 'USSR', 27.5, 59.8);

    // US (Atlantic patrol / staging off western edge)
    placeUnit(units, map, 'BB', 'US', -10.2, 41.5);
    placeUnit(units, map, 'CV', 'US', -10.5, 42.5);
    placeUnit(units, map, 'DD', 'US', -9.8, 40.0);
    placeUnit(units, map, 'INF', 'US', -5.9, 54.6); // staging placeholder near UK
    placeUnit(units, map, 'FTR', 'US', -5.9, 54.6);
  } else if (scenarioId === '1940-04') {
    setCountriesOwner(map, ['POLAND'], 'GERMANY');
    // Eastern Poland to USSR (historical Molotov-Ribbentrop)
    for (const h of map.hexes.values()) {
      if (h.country === 'POLAND' && h.lon > 22.8) h.owner = 'USSR';
    }
    brp.GERMANY = 175; brp.UK = 115; brp.FRANCE = 95; brp.ITALY = 75; brp.USSR = 135; brp.US = 150;

    // Germany poised for Weserübung & Case Yellow
    placeUnit(units, map, 'ARM', 'GERMANY', 7.2, 51.0);
    placeUnit(units, map, 'ARM', 'GERMANY', 6.8, 50.2);
    placeUnit(units, map, 'INF', 'GERMANY', 7.2, 51.8);
    placeUnit(units, map, 'INF', 'GERMANY', 7.4, 49.4);
    placeUnit(units, map, 'ART', 'GERMANY', 7.0, 50.5);
    placeUnit(units, map, 'INF', 'GERMANY', 10.0, 54.2); // North for Denmark/Norway
    placeUnit(units, map, 'FTR', 'GERMANY', 7.0, 51.0);
    placeUnit(units, map, 'BMB', 'GERMANY', 10.0, 53.5);
    placeUnit(units, map, 'BB', 'GERMANY', 8.0, 55.2);
    placeUnit(units, map, 'DD', 'GERMANY', 8.0, 55.2);
    placeUnit(units, map, 'SUB', 'GERMANY', -6.0, 51.5);

    // France & BEF
    placeUnit(units, map, 'INF', 'FRANCE', 3.2, 50.5);
    placeUnit(units, map, 'ARM', 'FRANCE', 3.2, 50.5);
    placeUnit(units, map, 'INF', 'FRANCE', 6.0, 49.0);
    placeUnit(units, map, 'INF', 'FRANCE', 6.5, 48.0);
    placeUnit(units, map, 'ART', 'FRANCE', 4.5, 49.3);
    placeUnit(units, map, 'FTR', 'FRANCE', 2.35, 48.85);
    placeUnit(units, map, 'BB', 'FRANCE', -4.2, 47.2);

    placeUnit(units, map, 'INF', 'UK', 2.2, 50.8);
    placeUnit(units, map, 'ARM', 'UK', 1.85, 50.95);
    placeUnit(units, map, 'INF', 'UK', 29.9, 31.2);
    placeUnit(units, map, 'FTR', 'UK', -0.1, 51.5);
    placeUnit(units, map, 'BMB', 'UK', -1.8, 52.6);
    placeUnit(units, map, 'CV', 'UK', 1.8, 56.5);
    placeUnit(units, map, 'BB', 'UK', 28.0, 32.5);
    placeUnit(units, map, 'DD', 'UK', -0.8, 50.2);

    // Italy
    placeUnit(units, map, 'INF', 'ITALY', 7.9, 44.9);
    placeUnit(units, map, 'ARM', 'ITALY', 12.5, 41.9);
    placeUnit(units, map, 'INF', 'ITALY', 13.2, 32.9);
    placeUnit(units, map, 'FTR', 'ITALY', 9.2, 45.5);
    placeUnit(units, map, 'BB', 'ITALY', 17.2, 39.5);
    placeUnit(units, map, 'SUB', 'ITALY', 15.2, 36.2);

    // USSR
    placeUnit(units, map, 'INF', 'USSR', 24.5, 52.2);
    placeUnit(units, map, 'ARM', 'USSR', 26.5, 50.2);
    placeUnit(units, map, 'INF', 'USSR', 30.3, 59.9);
    placeUnit(units, map, 'ART', 'USSR', 30.5, 50.4);
    placeUnit(units, map, 'FTR', 'USSR', 37.6, 55.7);

    // US
    placeUnit(units, map, 'BB', 'US', -10.5, 42.0);
    placeUnit(units, map, 'CV', 'US', -10.5, 42.8);
    placeUnit(units, map, 'DD', 'US', -9.8, 40.5);
    placeUnit(units, map, 'INF', 'US', -4.2, 55.9);
  } else if (scenarioId === '1941-06') {
    setCountriesOwner(map, [
      'POLAND', 'DENMARK', 'NORWAY', 'NETHERLANDS', 'BELGIUM',
      'FRANCE', 'YUGOSLAVIA', 'GREECE', 'CRETE', 'ROMANIA', 'HUNGARY', 'BULGARIA',
    ], 'GERMANY');
    setCountriesOwner(map, ['ESTONIA', 'LATVIA', 'LITHUANIA'], 'USSR');
    brp.GERMANY = 240; brp.ITALY = 90; brp.UK = 135; brp.FRANCE = 30; brp.USSR = 165; brp.US = 180;

    // Germany — Barbarossa Line (Army Groups North, Center, South)
    placeUnit(units, map, 'ARM', 'GERMANY', 21.8, 54.8);
    placeUnit(units, map, 'INF', 'GERMANY', 21.8, 54.8);
    placeUnit(units, map, 'ARM', 'GERMANY', 23.2, 52.1);
    placeUnit(units, map, 'INF', 'GERMANY', 23.2, 52.1);
    placeUnit(units, map, 'ART', 'GERMANY', 22.8, 52.6);
    placeUnit(units, map, 'ARM', 'GERMANY', 24.0, 50.0);
    placeUnit(units, map, 'INF', 'GERMANY', 25.0, 48.0);
    placeUnit(units, map, 'FTR', 'GERMANY', 21.0, 52.2);
    placeUnit(units, map, 'BMB', 'GERMANY', 21.0, 52.2);
    placeUnit(units, map, 'INF', 'GERMANY', 2.35, 48.85); // Occupation France
    placeUnit(units, map, 'INF', 'GERMANY', 10.75, 59.9); // Norway
    placeUnit(units, map, 'SUB', 'GERMANY', -8.0, 49.0);
    placeUnit(units, map, 'BB', 'GERMANY', 4.0, 58.2);

    // Italy
    placeUnit(units, map, 'INF', 'ITALY', 21.5, 32.1); // Cyrenaica
    placeUnit(units, map, 'ARM', 'ITALY', 21.5, 32.1);
    placeUnit(units, map, 'INF', 'ITALY', 12.5, 41.9);
    placeUnit(units, map, 'FTR', 'ITALY', 14.2, 40.8);
    placeUnit(units, map, 'BB', 'ITALY', 17.2, 39.5);
    placeUnit(units, map, 'DD', 'ITALY', 15.2, 36.4);

    // USSR (Western Military Districts)
    placeUnit(units, map, 'INF', 'USSR', 24.1, 56.9);
    placeUnit(units, map, 'INF', 'USSR', 26.8, 53.9);
    placeUnit(units, map, 'ARM', 'USSR', 26.8, 53.9);
    placeUnit(units, map, 'INF', 'USSR', 27.5, 50.4);
    placeUnit(units, map, 'ART', 'USSR', 30.5, 50.4);
    placeUnit(units, map, 'INF', 'USSR', 30.7, 46.5);
    placeUnit(units, map, 'ARM', 'USSR', 37.6, 55.7);
    placeUnit(units, map, 'FTR', 'USSR', 27.5, 53.9);
    placeUnit(units, map, 'BMB', 'USSR', 32.0, 54.8);
    placeUnit(units, map, 'BB', 'USSR', 28.0, 59.8);

    // UK
    placeUnit(units, map, 'INF', 'UK', -0.1, 51.5);
    placeUnit(units, map, 'ARM', 'UK', 27.2, 31.3); // Egypt/Alamein
    placeUnit(units, map, 'INF', 'UK', 29.9, 31.2);
    placeUnit(units, map, 'FTR', 'UK', -0.1, 51.5);
    placeUnit(units, map, 'BMB', 'UK', -1.8, 52.6);
    placeUnit(units, map, 'CV', 'UK', 28.5, 33.2);
    placeUnit(units, map, 'BB', 'UK', -1.5, 50.2);
    placeUnit(units, map, 'DD', 'UK', -7.2, 53.5);

    // Free France
    placeUnit(units, map, 'INF', 'FRANCE', 35.2, 31.8);

    // US
    placeUnit(units, map, 'BB', 'US', -10.0, 48.0);
    placeUnit(units, map, 'CV', 'US', -10.0, 48.0);
    placeUnit(units, map, 'INF', 'US', -4.2, 55.9);
    placeUnit(units, map, 'FTR', 'US', -2.2, 53.5);
  } else if (scenarioId === '1944-06') {
    setCountriesOwner(map, [
      'POLAND', 'DENMARK', 'NORWAY', 'NETHERLANDS', 'BELGIUM',
      'FRANCE', 'YUGOSLAVIA', 'GREECE', 'CRETE', 'ROMANIA', 'HUNGARY', 'BULGARIA',
      'ESTONIA', 'LATVIA', 'LITHUANIA',
    ], 'GERMANY');
    // Southern Italy, North Africa, Sicily liberated
    setCountriesOwner(map, ['LIBYA', 'TUNISIA', 'ALGERIA', 'MOROCCO', 'SICILY'], 'US');
    for (const h of map.hexes.values()) {
      if (h.country === 'ITALY' && h.lat < 41.2) h.owner = 'US';
    }
    // Western USSR mostly liberated
    for (const h of map.hexes.values()) {
      if (h.country === 'USSR' && h.lon > 27.5) h.owner = 'USSR';
    }
    brp.GERMANY = 140; brp.ITALY = 30; brp.UK = 150; brp.FRANCE = 60; brp.USSR = 230; brp.US = 260;

    // D-Day Allies (Normandy beachhead + UK staging)
    placeUnit(units, map, 'ARM', 'US', -0.9, 49.4);
    placeUnit(units, map, 'INF', 'US', -0.9, 49.4);
    placeUnit(units, map, 'ARM', 'US', -0.1, 51.5);
    placeUnit(units, map, 'FTR', 'US', -1.2, 50.8);
    placeUnit(units, map, 'BMB', 'US', -1.8, 52.6);
    placeUnit(units, map, 'BB', 'US', -1.1, 50.0);
    placeUnit(units, map, 'CV', 'US', -2.5, 49.9);
    placeUnit(units, map, 'DD', 'US', -0.4, 49.9);
    // Italy front (Allies)
    placeUnit(units, map, 'INF', 'US', 13.8, 40.9);
    placeUnit(units, map, 'ARM', 'UK', 15.2, 41.0);

    placeUnit(units, map, 'INF', 'UK', 0.2, 49.4);
    placeUnit(units, map, 'ARM', 'UK', 0.2, 49.4);
    placeUnit(units, map, 'FTR', 'UK', -0.1, 51.5);
    placeUnit(units, map, 'BMB', 'UK', -0.1, 51.5);
    placeUnit(units, map, 'BB', 'UK', 0.1, 50.2);

    placeUnit(units, map, 'INF', 'FRANCE', -0.5, 50.9);
    placeUnit(units, map, 'ARM', 'FRANCE', 10.2, 36.8);

    // USSR (Operation Bagration staging)
    placeUnit(units, map, 'ARM', 'USSR', 29.8, 54.0);
    placeUnit(units, map, 'INF', 'USSR', 29.8, 54.0);
    placeUnit(units, map, 'ARM', 'USSR', 28.8, 50.2);
    placeUnit(units, map, 'INF', 'USSR', 28.8, 50.2);
    placeUnit(units, map, 'ART', 'USSR', 29.2, 52.1);
    placeUnit(units, map, 'INF', 'USSR', 30.3, 59.9);
    placeUnit(units, map, 'FTR', 'USSR', 30.5, 50.4);
    placeUnit(units, map, 'BMB', 'USSR', 32.0, 54.8);

    // Germany (Atlantic Wall, Italy, Eastern Front)
    placeUnit(units, map, 'INF', 'GERMANY', 1.8, 50.5);
    placeUnit(units, map, 'ARM', 'GERMANY', 2.35, 48.85);
    placeUnit(units, map, 'INF', 'GERMANY', 12.5, 42.2);
    placeUnit(units, map, 'ARM', 'GERMANY', 26.8, 53.9);
    placeUnit(units, map, 'INF', 'GERMANY', 26.8, 53.9);
    placeUnit(units, map, 'INF', 'GERMANY', 25.8, 50.0);
    placeUnit(units, map, 'ART', 'GERMANY', 24.5, 52.0);
    placeUnit(units, map, 'FTR', 'GERMANY', 13.4, 52.5);
    placeUnit(units, map, 'SUB', 'GERMANY', -6.5, 47.0);

    // RSI / Northern Italy
    placeUnit(units, map, 'INF', 'ITALY', 9.2, 45.46);
  }

  return { units, brp, alliances, activePowers };
}
