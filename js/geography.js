// Curated lat/lon polygons for Europe and adjacent theaters:
// Trondheim (63.4N) -> Asyut, Egypt (27.2N)
// Atlantic coast off Portugal (-12.0W) -> Ural Mountains (60.5E)
// Coordinates are [lon, lat].

export const COUNTRY_POLYGONS = [
  // USSR (main European landmass + Urals edge)
  {
    id: 'USSR',
    owner: 'USSR',
    poly: [
      [23.5, 66.0], [60.5, 66.0], [60.5, 44.0], [52.0, 46.5],
      [48.5, 45.0], [49.0, 41.0], [49.8, 39.0], [44.5, 39.5],
      [41.5, 41.6], [39.0, 43.8], [36.5, 45.3], [33.5, 44.4],
      [32.5, 46.2], [30.2, 46.4], [28.3, 45.3], [27.8, 47.0],
      [26.2, 48.2], [24.2, 49.0], [23.6, 51.0], [23.8, 53.0],
      [26.5, 54.5], [27.5, 56.0], [27.6, 57.5], [28.0, 59.5],
      [29.8, 60.0], [29.0, 61.5], [30.5, 63.0], [29.5, 66.0],
    ],
  },
  // Baltic States (grouped carefully; owner varies by scenario)
  {
    id: 'ESTONIA',
    owner: 'NEUTRAL',
    poly: [[23.8, 58.0], [27.8, 57.8], [28.1, 59.5], [24.6, 59.5], [23.5, 58.8]],
  },
  {
    id: 'LATVIA',
    owner: 'NEUTRAL',
    poly: [[21.0, 56.3], [27.6, 56.0], [27.8, 57.8], [23.8, 58.0], [21.5, 57.3]],
  },
  {
    id: 'LITHUANIA',
    owner: 'NEUTRAL',
    poly: [[21.0, 55.2], [24.0, 54.0], [26.8, 55.0], [26.6, 56.2], [21.0, 56.3]],
  },
  // Finland
  {
    id: 'FINLAND',
    owner: 'NEUTRAL',
    poly: [
      [20.5, 60.3], [23.5, 59.9], [28.5, 60.2], [30.5, 62.8],
      [30.0, 65.5], [21.5, 65.5], [21.0, 62.5],
    ],
  },
  // Sweden
  {
    id: 'SWEDEN',
    owner: 'NEUTRAL',
    poly: [
      [11.3, 58.0], [12.9, 55.4], [14.5, 55.6], [16.5, 56.4],
      [18.8, 59.4], [18.5, 61.5], [21.5, 65.5], [14.5, 65.5],
      [12.0, 61.5],
    ],
  },
  // Norway (includes Trondheim at 63.4N, 10.4E)
  {
    id: 'NORWAY',
    owner: 'NEUTRAL',
    poly: [
      [5.5, 58.8], [8.5, 58.1], [11.2, 58.9], [12.2, 61.5],
      [14.5, 65.5], [10.0, 64.5], [7.2, 62.8], [5.0, 60.5],
    ],
  },
  // Denmark
  {
    id: 'DENMARK',
    owner: 'NEUTRAL',
    poly: [[8.1, 54.9], [9.8, 54.8], [10.8, 55.5], [12.6, 55.8], [10.5, 57.6], [8.5, 57.0]],
  },
  // Great Britain
  {
    id: 'UK_GB',
    owner: 'UK',
    poly: [
      [-5.6, 50.1], [-1.0, 50.7], [1.7, 51.3], [1.8, 52.8],
      [0.0, 53.6], [-1.5, 55.2], [-2.0, 57.6], [-5.2, 58.4],
      [-5.8, 56.0], [-4.5, 53.5], [-5.0, 51.6],
    ],
  },
  // Ireland
  {
    id: 'IRELAND',
    owner: 'NEUTRAL',
    poly: [
      [-9.8, 51.6], [-6.3, 52.2], [-5.9, 54.4], [-8.4, 55.2],
      [-9.9, 53.5],
    ],
  },
  // Portugal
  {
    id: 'PORTUGAL',
    owner: 'NEUTRAL',
    poly: [[-9.5, 37.0], [-7.4, 37.1], [-6.8, 41.9], [-8.9, 41.8], [-9.4, 38.7]],
  },
  // Spain
  {
    id: 'SPAIN',
    owner: 'NEUTRAL',
    poly: [
      [-7.4, 37.1], [-5.4, 36.0], [-1.8, 36.8], [0.2, 38.8],
      [3.2, 42.4], [-1.8, 43.3], [-9.2, 43.0], [-8.9, 41.8],
      [-6.8, 41.9],
    ],
  },
  // France
  {
    id: 'FRANCE',
    owner: 'FRANCE',
    poly: [
      [-1.8, 43.3], [3.2, 42.4], [5.2, 43.3], [7.5, 43.8],
      [6.9, 45.8], [6.2, 46.4], [7.6, 47.6], [8.1, 49.0],
      [6.0, 49.5], [2.5, 51.1], [-1.5, 49.5], [-4.7, 48.4],
      [-2.0, 47.0], [-1.5, 44.5],
    ],
  },
  // Corsica
  {
    id: 'CORSICA',
    owner: 'FRANCE',
    poly: [[8.6, 41.4], [9.5, 41.6], [9.5, 42.9], [8.7, 42.5]],
  },
  // Belgium (carefully sized so it covers ~6–10 hexes!)
  {
    id: 'BELGIUM',
    owner: 'NEUTRAL',
    poly: [
      [2.5, 51.1], [3.4, 51.4], [4.9, 51.5], [6.1, 51.0],
      [6.3, 50.1], [5.7, 49.4], [4.5, 49.6], [3.2, 50.2],
      [2.5, 50.8],
    ],
  },
  // Netherlands
  {
    id: 'NETHERLANDS',
    owner: 'NEUTRAL',
    poly: [
      [3.4, 51.4], [4.9, 51.5], [6.1, 51.0], [7.1, 52.2],
      [7.2, 53.3], [5.6, 53.5], [4.5, 52.8], [3.6, 51.8],
    ],
  },
  // Switzerland
  {
    id: 'SWITZERLAND',
    owner: 'NEUTRAL',
    poly: [[6.0, 46.1], [8.4, 45.9], [10.4, 46.6], [9.7, 47.6], [7.6, 47.6], [6.2, 46.6]],
  },
  // Germany (1939 borders including Austria & western Czechoslovakia)
  {
    id: 'GERMANY',
    owner: 'GERMANY',
    poly: [
      [6.1, 51.0], [7.1, 52.2], [7.2, 53.4], [8.8, 54.9],
      [10.8, 54.5], [14.2, 53.9], [16.5, 54.5], [18.5, 54.4],
      [18.8, 51.0], [18.6, 49.6], [16.8, 48.0], [15.0, 46.6],
      [12.2, 46.8], [10.4, 47.5], [7.6, 47.6], [8.1, 49.0],
      [6.3, 50.1],
    ],
  },
  // East Prussia
  {
    id: 'EAST_PRUSSIA',
    owner: 'GERMANY',
    poly: [[19.5, 54.3], [22.8, 54.3], [22.8, 55.3], [20.5, 55.2]],
  },
  // Poland
  {
    id: 'POLAND',
    owner: 'POLAND',
    poly: [
      [16.8, 54.5], [19.5, 54.3], [21.5, 53.5], [23.8, 53.0],
      [23.6, 51.0], [24.2, 49.0], [22.5, 49.0], [18.6, 49.6],
      [17.5, 51.5], [16.0, 53.0],
    ],
  },
  // Slovakia
  {
    id: 'SLOVAKIA',
    owner: 'GERMANY',
    poly: [[17.0, 48.1], [22.5, 48.5], [22.5, 49.3], [18.6, 49.6]],
  },
  // Italy
  {
    id: 'ITALY',
    owner: 'ITALY',
    poly: [
      [6.9, 45.8], [8.4, 45.9], [10.4, 46.6], [13.7, 46.5],
      [13.9, 44.8], [12.6, 43.9], [15.0, 42.0], [18.4, 40.1],
      [16.0, 38.0], [14.5, 40.5], [12.2, 41.8], [9.5, 44.4],
      [7.5, 43.8],
    ],
  },
  // Sicily
  {
    id: 'SICILY',
    owner: 'ITALY',
    poly: [[12.5, 37.8], [15.6, 38.2], [15.1, 36.7], [12.8, 37.1]],
  },
  // Sardinia
  {
    id: 'SARDINIA',
    owner: 'ITALY',
    poly: [[8.2, 39.0], [9.8, 39.1], [9.6, 41.2], [8.2, 40.8]],
  },
  // Hungary
  {
    id: 'HUNGARY',
    owner: 'NEUTRAL',
    poly: [[16.5, 46.8], [19.8, 45.8], [22.9, 47.6], [22.5, 48.5], [17.0, 48.1]],
  },
  // Romania
  {
    id: 'ROMANIA',
    owner: 'NEUTRAL',
    poly: [
      [20.2, 46.0], [22.9, 47.6], [26.2, 48.2], [28.3, 45.3],
      [28.7, 43.8], [22.5, 44.1],
    ],
  },
  // Yugoslavia
  {
    id: 'YUGOSLAVIA',
    owner: 'NEUTRAL',
    poly: [
      [13.7, 46.0], [16.5, 46.8], [20.2, 46.0], [22.5, 44.1],
      [22.9, 41.5], [20.0, 41.8], [18.9, 42.5], [15.5, 43.8],
    ],
  },
  // Albania
  {
    id: 'ALBANIA',
    owner: 'ITALY',
    poly: [[19.3, 42.0], [20.5, 41.8], [20.9, 39.8], [19.5, 40.0]],
  },
  // Bulgaria
  {
    id: 'BULGARIA',
    owner: 'NEUTRAL',
    poly: [[22.5, 44.1], [28.7, 43.8], [27.9, 41.9], [23.0, 41.4]],
  },
  // Greece (mainland)
  {
    id: 'GREECE',
    owner: 'NEUTRAL',
    poly: [
      [19.8, 39.7], [22.9, 41.3], [26.2, 40.9], [24.2, 37.8],
      [22.3, 36.7], [20.7, 38.2],
    ],
  },
  // Crete
  {
    id: 'CRETE',
    owner: 'NEUTRAL',
    poly: [[23.6, 35.1], [26.3, 35.2], [26.2, 35.6], [23.6, 35.6]],
  },
  // Turkey (with open Dardanelles/Bosporus corridor)
  {
    id: 'TURKEY',
    owner: 'NEUTRAL',
    poly: [
      [26.2, 40.1], [27.2, 37.0], [32.5, 36.1], [36.2, 36.7],
      [44.0, 39.0], [41.5, 41.6], [35.5, 42.1], [29.2, 41.2],
    ],
  },
  // Syria / Lebanon / Palestine / Transjordan / Iraq (Middle East edge)
  {
    id: 'MIDDLE_EAST',
    owner: 'UK',
    poly: [
      [34.2, 31.2], [35.8, 29.5], [48.5, 29.5], [48.5, 39.0],
      [44.0, 39.0], [36.2, 36.7], [35.5, 33.8],
    ],
  },
  // Cyprus
  {
    id: 'CYPRUS',
    owner: 'UK',
    poly: [[32.3, 34.7], [34.5, 35.2], [34.0, 35.6], [32.3, 35.2]],
  },
  // Egypt (south to Asyut at 27.18N)
  {
    id: 'EGYPT',
    owner: 'UK',
    poly: [[25.0, 31.6], [25.0, 26.8], [34.5, 26.8], [33.0, 31.5], [29.8, 31.2]],
  },
  // Libya (Italian North Africa)
  {
    id: 'LIBYA',
    owner: 'ITALY',
    poly: [[9.5, 33.0], [9.5, 26.8], [25.0, 26.8], [25.0, 31.8], [20.5, 32.8], [13.0, 32.9]],
  },
  // Tunisia
  {
    id: 'TUNISIA',
    owner: 'FRANCE',
    poly: [[7.5, 37.0], [11.0, 37.0], [11.5, 33.0], [9.5, 33.0], [7.8, 34.5]],
  },
  // Algeria
  {
    id: 'ALGERIA',
    owner: 'FRANCE',
    poly: [[-2.2, 35.1], [7.5, 37.0], [9.5, 33.0], [9.5, 26.8], [-2.2, 26.8]],
  },
  // Morocco
  {
    id: 'MOROCCO',
    owner: 'FRANCE',
    poly: [[-9.8, 30.0], [-5.8, 35.8], [-2.2, 35.1], [-2.2, 26.8], [-10.0, 26.8]],
  },
];

// Major cities & capitals [id, name, lon, lat, isCapital, owner]
export const CITIES = [
  ['LONDON', 'London', -0.1, 51.5, true, 'UK'],
  ['MANCHESTER', 'Manchester', -2.2, 53.5, false, 'UK'],
  ['GLASGOW', 'Glasgow', -4.2, 55.9, false, 'UK'],
  ['BELFAST', 'Belfast', -5.9, 54.6, false, 'UK'],
  ['DUBLIN', 'Dublin', -6.3, 53.3, true, 'NEUTRAL'],
  ['PARIS', 'Paris', 2.35, 48.85, true, 'FRANCE'],
  ['MARSEILLE', 'Marseille', 5.4, 43.3, false, 'FRANCE'],
  ['LYON', 'Lyon', 4.8, 45.8, false, 'FRANCE'],
  ['BORDEAUX', 'Bordeaux', -0.6, 44.8, false, 'FRANCE'],
  ['CALAIS', 'Calais', 1.85, 50.95, false, 'FRANCE'],
  ['BRUSSELS', 'Brussels', 4.35, 50.85, true, 'NEUTRAL'],
  ['AMSTERDAM', 'Amsterdam', 4.9, 52.37, true, 'NEUTRAL'],
  ['BERLIN', 'Berlin', 13.4, 52.52, true, 'GERMANY'],
  ['HAMBURG', 'Hamburg', 10.0, 53.55, false, 'GERMANY'],
  ['MUNICH', 'Munich', 11.58, 48.14, false, 'GERMANY'],
  ['COLOGNE', 'Cologne', 6.96, 50.94, false, 'GERMANY'],
  ['VIENNA', 'Vienna', 16.37, 48.21, false, 'GERMANY'],
  ['PRAGUE', 'Prague', 14.43, 50.08, false, 'GERMANY'],
  ['KONIGSBERG', 'Königsberg', 20.5, 54.7, false, 'GERMANY'],
  ['ROME', 'Rome', 12.5, 41.9, true, 'ITALY'],
  ['MILAN', 'Milan', 9.2, 45.46, false, 'ITALY'],
  ['NAPLES', 'Naples', 14.27, 40.85, false, 'ITALY'],
  ['TARANTO', 'Taranto', 17.24, 40.47, false, 'ITALY'],
  ['PALERMO', 'Palermo', 13.36, 38.12, false, 'ITALY'],
  ['TRIPOLI', 'Tripoli', 13.19, 32.89, false, 'ITALY'],
  ['BENGHAZI', 'Benghazi', 20.07, 32.12, false, 'ITALY'],
  ['WARSAW', 'Warsaw', 21.0, 52.23, true, 'POLAND'],
  ['KRAKOW', 'Krakow', 19.95, 50.06, false, 'POLAND'],
  ['LVIV', 'Lviv', 24.03, 49.84, false, 'POLAND'],
  ['MOSCOW', 'Moscow', 37.62, 55.75, true, 'USSR'],
  ['LENINGRAD', 'Leningrad', 30.33, 59.93, false, 'USSR'],
  ['KIEV', 'Kiev', 30.52, 50.45, false, 'USSR'],
  ['MINSK', 'Minsk', 27.56, 53.9, false, 'USSR'],
  ['SMOLENSK', 'Smolensk', 32.04, 54.78, false, 'USSR'],
  ['STALINGRAD', 'Stalingrad', 44.51, 48.71, false, 'USSR'],
  ['ROSTOV', 'Rostov', 39.7, 47.24, false, 'USSR'],
  ['ODESSA', 'Odessa', 30.73, 46.48, false, 'USSR'],
  ['BAKU', 'Baku', 49.87, 40.41, false, 'USSR'],
  ['SVERDLOVSK', 'Sverdlovsk', 58.6, 56.8, false, 'USSR'],
  ['GORKY', 'Gorky', 44.0, 56.3, false, 'USSR'],
  ['OSLO', 'Oslo', 10.75, 59.91, true, 'NEUTRAL'],
  ['TRONDHEIM', 'Trondheim', 10.39, 63.43, false, 'NEUTRAL'],
  ['STOCKHOLM', 'Stockholm', 18.07, 59.33, true, 'NEUTRAL'],
  ['HELSINKI', 'Helsinki', 24.94, 60.17, true, 'NEUTRAL'],
  ['COPENHAGEN', 'Copenhagen', 12.57, 55.68, true, 'NEUTRAL'],
  ['RIGA', 'Riga', 24.1, 56.95, false, 'NEUTRAL'],
  ['MADRID', 'Madrid', -3.7, 40.42, true, 'NEUTRAL'],
  ['BARCELONA', 'Barcelona', 2.17, 41.39, false, 'NEUTRAL'],
  ['LISBON', 'Lisbon', -9.14, 38.72, true, 'NEUTRAL'],
  ['GIBRALTAR', 'Gibraltar', -5.35, 36.14, false, 'UK'],
  ['ALGIERS', 'Algiers', 3.06, 36.75, false, 'FRANCE'],
  ['TUNIS', 'Tunis', 10.18, 36.8, false, 'FRANCE'],
  ['CASABLANCA', 'Casablanca', -7.6, 33.6, false, 'FRANCE'],
  ['ALEXANDRIA', 'Alexandria', 29.92, 31.2, false, 'UK'],
  ['CAIRO', 'Cairo', 31.24, 30.04, false, 'UK'],
  ['ASYUT', 'Asyut', 31.18, 27.18, false, 'UK'],
  ['JERUSALEM', 'Jerusalem', 35.21, 31.77, false, 'UK'],
  ['BAGHDAD', 'Baghdad', 44.36, 33.31, false, 'UK'],
  ['ANKARA', 'Ankara', 32.86, 39.93, true, 'NEUTRAL'],
  ['ISTANBUL', 'Istanbul', 28.98, 41.01, false, 'NEUTRAL'],
  ['ATHENS', 'Athens', 23.73, 37.98, true, 'NEUTRAL'],
  ['SOFIA', 'Sofia', 23.32, 42.7, true, 'NEUTRAL'],
  ['BUCHAREST', 'Bucharest', 26.1, 44.43, true, 'NEUTRAL'],
  ['BUDAPEST', 'Budapest', 19.04, 47.5, true, 'NEUTRAL'],
  ['BELGRADE', 'Belgrade', 20.46, 44.8, true, 'NEUTRAL'],
  ['BERN', 'Bern', 7.45, 46.95, true, 'NEUTRAL'],
];

// Mountain ellipses [lon, lat, rLon, rLat, name]
export const MOUNTAIN_ZONES = [
  [10.0, 46.5, 4.2, 1.2, 'Alps'],
  [0.2, 42.7, 2.8, 0.7, 'Pyrenees'],
  [24.5, 47.8, 2.5, 1.4, 'Carpathians'],
  [58.8, 55.5, 2.0, 9.5, 'Urals'],
  [43.0, 43.0, 4.2, 1.2, 'Caucasus'],
  [10.5, 62.0, 2.5, 3.0, 'Scandes'],
  [17.5, 43.5, 2.2, 1.3, 'Dinaric'],
  [36.0, 39.0, 5.5, 1.5, 'Anatolia'],
];

export const FOREST_ZONES = [
  [14.0, 52.0, 5.5, 2.8],
  [24.0, 56.0, 5.5, 3.0],
  [35.0, 57.5, 9.5, 3.5],
  [15.5, 60.5, 4.0, 3.5],
  [24.5, 62.5, 3.5, 2.2],
  [4.5, 49.0, 2.0, 1.0],
];

export const MARSH_ZONES = [
  [26.5, 52.0, 3.2, 1.2], // Pripet Marshes
];

export const DESERT_LAT_MAX = 32.0; // Below ~32N in Africa/Middle East (except Nile)

export function pointInPolygon(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > lat) !== (yj > lat)) &&
      (lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}
