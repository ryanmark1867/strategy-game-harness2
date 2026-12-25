// Accurate pre-war (Sept 1939) lat/lon polygons for Europe and adjacent theaters:
// Trondheim (63.4N) -> Asyut, Egypt (27.2N)
// Atlantic coast off Portugal (-12.0W) -> Ural Mountains (60.5E)
// Coordinates are [lon, lat].

// Distinct muted vintage wargame colors (inspired by Avalon Hill Third Reich)
// so adjacent countries (especially in the Balkans, Baltics, Low Countries,
// and Scandinavia) never blend into a single blob.
export const COUNTRY_COLORS = {
  GERMANY:      '#9aa0a6', // Wehrmacht field-grey
  EAST_PRUSSIA: '#9aa0a6',
  SLOVAKIA:     '#adb0a6', // Axis-aligned protectorate grey-olive
  ITALY:        '#8fb27c', // Italian olive-green
  SICILY:       '#8fb27c',
  SARDINIA:     '#8fb27c',
  ALBANIA:      '#9ab88a', // Italian-occupied Albania (slightly lighter)
  LIBYA:        '#d4c79c', // Desert sand with olive undertone
  UK_GB:        '#cfb67d', // British khaki-gold
  CYPRUS:       '#cfb67d',
  EGYPT:        '#dcc893', // British-controlled Egypt sand
  MIDDLE_EAST:  '#d8c38e', // British mandate sand
  FRANCE:       '#8ba9cc', // French horizon blue
  CORSICA:      '#8ba9cc',
  TUNISIA:      '#9fb7cf',
  ALGERIA:      '#cbbd97',
  MOROCCO:      '#c7b892',
  USSR:         '#c97d76', // Soviet muted brick-rose
  POLAND:       '#c2a5be', // Pre-war Polish dusty plum-lavender
  BELGIUM:      '#d7c38a', // Warm ochre
  NETHERLANDS:  '#cf9c74', // Dutch muted terracotta-orange
  SWITZERLAND:  '#d9d4c2', // Alpine cream
  DENMARK:      '#b8a898', // Warm taupe
  NORWAY:       '#9eb0ad', // Cool fjord slate
  SWEDEN:       '#c4c79e', // Pale Swedish sage
  FINLAND:      '#b7c6cf', // Ice blue-grey
  ESTONIA:      '#a6b9a8', // Soft Baltic green
  LATVIA:       '#b8a79a', // Warm Baltic clay
  LITHUANIA:    '#c9bd8f', // Baltic wheat
  SPAIN:        '#d8bc8e', // Iberian ochre
  PORTUGAL:     '#a9ba8f', // Portuguese sage
  IRELAND:      '#9ec094', // Emerald sage
  HUNGARY:      '#c4b49a', // Warm parchment-tan
  ROMANIA:      '#c9b879', // Romanian golden straw
  YUGOSLAVIA:   '#a3b0c4', // Balkan dusty slate-blue
  BULGARIA:     '#a5b88f', // Balkan moss green
  GREECE:       '#b5cad9', // Aegean pale blue
  CRETE:        '#b5cad9',
  TURKEY:       '#cfa88b', // Anatolian terracotta
};

export const COUNTRY_POLYGONS = [
  // USSR (European Russia to Urals, eastern border of pre-war Poland & Romania's Bessarabia)
  {
    id: 'USSR',
    owner: 'USSR',
    poly: [
      [29.8, 65.5], [60.5, 65.5], [60.5, 43.0], [52.0, 46.8], [48.2, 45.2],
      [47.5, 42.8], [49.8, 40.3], [49.0, 38.8], [44.2, 39.2], [41.5, 41.6],
      [39.8, 43.4], [37.4, 44.8], [36.4, 45.3], [35.3, 45.0], [33.5, 44.4],
      [32.4, 45.6], [31.5, 46.5], [30.2, 46.2], [29.4, 45.9], [28.6, 47.4],
      [27.2, 48.2], [26.3, 48.8], [26.0, 50.6], [26.9, 52.2], [27.3, 53.8],
      [27.8, 55.2], [27.9, 56.5], [27.8, 57.6], [27.8, 59.4], [29.9, 59.9],
      [28.5, 60.5], [29.4, 61.5], [30.5, 63.0], [29.2, 65.5],
    ],
  },
  // Baltic States
  {
    id: 'ESTONIA',
    owner: 'NEUTRAL',
    poly: [[23.6, 57.8], [27.9, 57.6], [28.2, 59.5], [24.6, 59.5], [23.3, 58.6]],
  },
  {
    id: 'LATVIA',
    owner: 'NEUTRAL',
    poly: [[20.9, 56.2], [27.9, 55.8], [28.0, 57.9], [23.6, 58.0], [21.6, 57.3]],
  },
  {
    id: 'LITHUANIA',
    owner: 'NEUTRAL',
    poly: [[21.0, 55.2], [23.3, 54.0], [25.6, 54.5], [26.5, 55.8], [26.4, 56.3], [21.0, 56.3]],
  },
  // Finland
  {
    id: 'FINLAND',
    owner: 'NEUTRAL',
    poly: [
      [20.8, 60.2], [22.8, 59.8], [26.5, 60.2], [29.8, 60.8], [30.6, 62.8],
      [29.8, 65.5], [23.8, 65.5], [24.0, 64.5], [21.5, 63.2], [21.0, 61.4],
    ],
  },
  // Sweden
  {
    id: 'SWEDEN',
    owner: 'NEUTRAL',
    poly: [
      [11.3, 58.2], [12.3, 56.4], [13.0, 55.4], [14.5, 55.5], [16.6, 56.6],
      [17.8, 58.8], [19.0, 59.6], [17.7, 61.2], [18.2, 62.6], [21.2, 64.6],
      [23.8, 65.5], [15.0, 65.5], [13.0, 63.2], [12.2, 61.0],
    ],
  },
  // Norway (Trondheim at 63.4N, 10.4E)
  {
    id: 'NORWAY',
    owner: 'NEUTRAL',
    poly: [
      [5.5, 58.8], [7.2, 58.0], [9.5, 58.8], [11.3, 59.1], [12.3, 61.2],
      [13.2, 63.5], [14.8, 65.5], [10.4, 64.8], [8.8, 63.2], [6.0, 62.0],
      [4.9, 60.5],
    ],
  },
  // Denmark (Jutland neck + Zealand)
  {
    id: 'DENMARK',
    owner: 'NEUTRAL',
    poly: [
      [8.4, 54.9], [9.6, 54.9], [10.2, 55.8], [10.8, 56.4],
      [10.6, 57.6], [9.7, 57.4], [8.3, 56.8], [8.2, 55.6],
    ],
  },
  {
    id: 'DENMARK',
    owner: 'NEUTRAL',
    poly: [[11.0, 55.1], [12.6, 55.4], [12.6, 56.1], [11.3, 55.9]],
  },
  // Great Britain
  {
    id: 'UK_GB',
    owner: 'UK',
    poly: [
      [-5.5, 50.1], [-3.2, 50.4], [-1.2, 50.7], [1.4, 51.2], [1.8, 52.5],
      [0.4, 53.0], [-0.2, 54.2], [-1.5, 55.4], [-2.1, 56.8], [-1.9, 57.7],
      [-4.8, 58.5], [-5.6, 57.2], [-5.2, 55.8], [-4.5, 54.6], [-3.1, 53.4],
      [-4.6, 52.3], [-4.9, 51.5], [-3.4, 51.1],
    ],
  },
  // Ireland
  {
    id: 'IRELAND',
    owner: 'NEUTRAL',
    poly: [
      [-9.8, 51.6], [-6.6, 52.2], [-6.1, 53.5], [-6.1, 54.8],
      [-7.9, 55.2], [-9.7, 54.2], [-10.1, 52.9],
    ],
  },
  // Portugal
  {
    id: 'PORTUGAL',
    owner: 'NEUTRAL',
    poly: [
      [-9.4, 37.0], [-7.4, 37.1], [-7.0, 39.2], [-6.7, 41.8],
      [-8.9, 41.9], [-9.0, 39.8], [-9.5, 38.7],
    ],
  },
  // Spain
  {
    id: 'SPAIN',
    owner: 'NEUTRAL',
    poly: [
      [-7.5, 37.0], [-5.6, 36.0], [-3.5, 36.7], [-1.7, 36.9], [-0.4, 38.3],
      [0.1, 39.9], [2.4, 41.4], [3.3, 42.4], [0.5, 42.8], [-1.8, 43.3],
      [-4.8, 43.5], [-7.8, 43.6], [-9.3, 42.9], [-8.9, 41.8], [-6.7, 41.8],
      [-7.0, 39.2],
    ],
  },
  // France
  {
    id: 'FRANCE',
    owner: 'FRANCE',
    poly: [
      [-1.8, 43.3], [0.5, 42.8], [3.3, 42.4], [3.5, 43.5], [5.4, 43.3],
      [7.5, 43.8], [7.2, 45.6], [6.4, 46.5], [7.7, 47.6], [8.2, 49.0],
      [6.3, 49.6], [4.5, 50.0], [2.6, 51.1], [1.6, 50.9], [0.2, 49.6],
      [-1.5, 49.6], [-2.5, 48.8], [-4.7, 48.3], [-3.0, 47.4], [-1.6, 46.0],
      [-1.5, 44.3],
    ],
  },
  // Corsica
  {
    id: 'CORSICA',
    owner: 'FRANCE',
    poly: [[8.5, 41.4], [9.5, 41.6], [9.5, 42.9], [8.6, 42.4]],
  },
  // Germany (Sept 1939 Reich incl. Austria & Bohemia-Moravia, Pomerania west of Polish Corridor)
  {
    id: 'GERMANY',
    owner: 'GERMANY',
    poly: [
      [6.0, 50.8], [7.0, 52.0], [7.1, 53.4], [8.6, 54.0], [8.5, 54.9],
      [9.9, 54.8], [11.2, 54.2], [13.5, 54.2], [14.8, 53.9], [16.9, 54.6],
      [18.0, 54.6], [17.4, 53.1], [15.8, 52.5], [16.6, 51.4], [18.2, 50.3],
      [18.8, 49.6], [17.1, 48.2], [16.4, 46.7], [13.7, 46.4], [10.4, 46.7],
      [9.5, 47.5], [7.6, 47.6], [8.2, 49.0], [6.3, 49.6],
    ],
  },
  // East Prussia (exclave east of Polish Corridor)
  {
    id: 'EAST_PRUSSIA',
    owner: 'GERMANY',
    poly: [[19.2, 54.3], [22.8, 54.0], [22.9, 55.3], [20.2, 55.3], [19.4, 54.9]],
  },
  // Slovakia (client state south of Poland)
  {
    id: 'SLOVAKIA',
    owner: 'GERMANY',
    poly: [[17.0, 48.1], [22.6, 48.2], [22.7, 49.4], [18.8, 49.6], [17.1, 48.8]],
  },
  // Netherlands
  {
    id: 'NETHERLANDS',
    owner: 'NEUTRAL',
    poly: [
      [3.3, 51.3], [4.9, 51.4], [6.2, 51.0], [7.1, 52.0],
      [7.2, 53.4], [5.5, 53.4], [4.6, 52.8], [4.0, 52.0],
    ],
  },
  // Belgium (6–10 hexes!)
  {
    id: 'BELGIUM',
    owner: 'NEUTRAL',
    poly: [
      [2.6, 51.1], [3.5, 51.3], [5.1, 51.4], [6.1, 50.8],
      [6.2, 50.0], [5.5, 49.6], [4.2, 49.9], [2.9, 50.6],
    ],
  },
  // Switzerland
  {
    id: 'SWITZERLAND',
    owner: 'NEUTRAL',
    poly: [[6.0, 46.1], [8.3, 45.8], [10.5, 46.6], [9.7, 47.6], [7.6, 47.6], [6.2, 46.6]],
  },
  // Pre-war Second Polish Republic (Sept 1939):
  // - Polish Corridor touching Baltic Sea west of East Prussia (17.8–19.2E)
  // - Wilno/Northeast panhandle up to Latvia (~26.5E, 55.8N)
  // - Eastern border along Zbruch/Riga Treaty line (~26.0–27.3E)
  // - Southeast corner (Lviv / Stanisławów) touching Romania & Hungary (~24.5–26.4E, 48.0–49.0N)
  {
    id: 'POLAND',
    owner: 'POLAND',
    poly: [
      [17.6, 54.6], [19.2, 54.4], [22.6, 54.1], [23.3, 54.1],
      [25.6, 54.5], [26.8, 55.8], [27.9, 55.8], [27.3, 53.8],
      [26.9, 52.2], [26.0, 50.6], [26.3, 48.8], [24.8, 47.9],
      [22.6, 49.0], [18.7, 49.5], [18.1, 50.3], [16.5, 51.4],
      [15.7, 52.6], [17.3, 53.2],
    ],
  },
  // Italy (distinct boot silhouette)
  {
    id: 'ITALY',
    owner: 'ITALY',
    poly: [
      [6.8, 45.7], [8.3, 45.9], [10.4, 46.7], [13.7, 46.5], [13.9, 45.2],
      [12.4, 44.6], [13.6, 43.3], [15.4, 42.0], [16.5, 41.3], [18.5, 40.2],
      [17.2, 40.3], [16.9, 39.2], [15.8, 38.0], [14.6, 39.5], [13.5, 41.2],
      [11.9, 42.1], [10.2, 43.8], [8.8, 44.4], [7.4, 43.8],
    ],
  },
  { id: 'SICILY', owner: 'ITALY', poly: [[12.4, 37.9], [15.6, 38.2], [15.1, 36.7], [12.7, 37.1]] },
  { id: 'SARDINIA', owner: 'ITALY', poly: [[8.1, 39.0], [9.8, 39.1], [9.6, 41.2], [8.2, 40.8]] },
  // Hungary
  {
    id: 'HUNGARY',
    owner: 'NEUTRAL',
    poly: [[16.2, 46.8], [19.4, 45.8], [22.8, 47.4], [24.2, 48.0], [22.6, 48.6], [17.0, 48.2]],
  },
  // Romania (Greater Romania 1939 incl. Bessarabia to the Dniester!)
  {
    id: 'ROMANIA',
    owner: 'NEUTRAL',
    poly: [
      [20.2, 45.9], [22.7, 47.6], [24.8, 48.0], [26.4, 48.7],
      [27.4, 48.2], [28.7, 47.3], [29.6, 45.9], [28.7, 43.7], [22.4, 44.1],
    ],
  },
  // Yugoslavia
  {
    id: 'YUGOSLAVIA',
    owner: 'NEUTRAL',
    poly: [
      [13.6, 46.1], [16.4, 46.9], [20.4, 46.1], [22.6, 44.2],
      [22.9, 41.2], [20.1, 41.6], [18.9, 42.3], [16.4, 43.4], [14.7, 44.8],
    ],
  },
  // Albania
  {
    id: 'ALBANIA',
    owner: 'ITALY',
    poly: [[19.3, 42.2], [20.5, 41.8], [20.9, 39.7], [19.5, 40.0]],
  },
  // Bulgaria (Black Sea coast ONLY)
  {
    id: 'BULGARIA',
    owner: 'NEUTRAL',
    poly: [[22.4, 44.2], [28.7, 43.8], [28.0, 42.0], [26.2, 41.5], [22.9, 41.3]],
  },
  // Greece (mainland + Peloponnese + western Thrace)
  {
    id: 'GREECE',
    owner: 'NEUTRAL',
    poly: [
      [19.9, 39.7], [22.9, 41.4], [26.3, 41.3], [25.8, 40.6],
      [23.2, 40.4], [24.2, 37.9], [22.4, 36.7], [21.3, 37.2], [20.7, 38.6],
    ],
  },
  { id: 'CRETE', owner: 'NEUTRAL', poly: [[23.5, 35.1], [26.4, 35.2], [26.2, 35.6], [23.6, 35.6]] },
  // Turkey (Anatolia + East Thrace separated by open Dardanelles/Bosporus)
  {
    id: 'TURKEY',
    owner: 'NEUTRAL',
    poly: [
      [26.5, 39.9], [27.0, 38.0], [27.4, 36.8], [32.6, 36.1], [36.2, 36.6],
      [44.2, 38.9], [41.7, 41.6], [36.0, 42.1], [31.5, 41.3], [29.2, 41.0],
    ],
  },
  // Middle East
  {
    id: 'MIDDLE_EAST',
    owner: 'UK',
    poly: [
      [34.2, 31.1], [35.6, 29.0], [49.0, 29.0], [49.0, 39.2],
      [44.2, 39.1], [36.1, 36.6], [35.5, 33.8],
    ],
  },
  { id: 'CYPRUS', owner: 'UK', poly: [[32.3, 34.7], [34.5, 35.2], [34.0, 35.6], [32.3, 35.2]] },
  // Egypt (south to Asyut at 27.18N)
  {
    id: 'EGYPT',
    owner: 'UK',
    poly: [[24.8, 31.6], [24.8, 26.8], [34.5, 26.8], [33.5, 31.2], [31.8, 31.5], [29.8, 31.2]],
  },
  // Libya
  {
    id: 'LIBYA',
    owner: 'ITALY',
    poly: [[9.4, 33.0], [9.4, 26.8], [25.0, 26.8], [25.0, 31.8], [20.5, 32.8], [15.5, 31.3], [13.0, 32.9]],
  },
  // Tunisia, Algeria, Morocco
  { id: 'TUNISIA', owner: 'FRANCE', poly: [[7.5, 37.0], [11.0, 37.0], [11.4, 33.0], [9.4, 33.0], [7.8, 34.5]] },
  { id: 'ALGERIA', owner: 'FRANCE', poly: [[-2.2, 35.1], [7.6, 37.0], [9.5, 33.0], [9.5, 26.8], [-2.2, 26.8]] },
  { id: 'MOROCCO', owner: 'FRANCE', poly: [[-9.8, 30.0], [-5.8, 35.8], [-2.1, 35.1], [-2.1, 26.8], [-10.0, 26.8]] },
];

// Subtle cartographic country watermark labels [text, lon, lat, size]
export const COUNTRY_LABELS = [
  ['GERMANY', 11.4, 51.0, 14],
  ['FRANCE', 2.4, 46.7, 14],
  ['POLAND', 21.8, 51.8, 12],
  ['USSR', 41.0, 53.5, 22],
  ['ITALY', 12.6, 43.3, 11],
  ['SPAIN', -3.8, 40.0, 14],
  ['PORTUGAL', -8.0, 39.6, 8],
  ['UK', -2.5, 53.4, 11],
  ['IRELAND', -8.0, 53.5, 8],
  ['NORWAY', 9.0, 61.5, 10],
  ['SWEDEN', 15.8, 60.5, 11],
  ['FINLAND', 25.5, 62.5, 11],
  ['YUGOSLAVIA', 18.2, 44.0, 9],
  ['ROMANIA', 24.8, 45.8, 10],
  ['HUNGARY', 19.3, 47.1, 8],
  ['BULGARIA', 25.2, 42.7, 8],
  ['GREECE', 22.0, 39.2, 8],
  ['TURKEY', 34.5, 39.0, 13],
  ['EGYPT', 29.8, 28.8, 12],
  ['LIBYA', 17.0, 29.5, 12],
  ['ALGERIA', 3.0, 31.5, 12],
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
  ['WILNO', 'Wilno', 25.28, 54.69, false, 'POLAND'],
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
  [26.5, 52.0, 2.8, 1.0],
];

// 1939 Railway connections between cities [cityA, cityB, gauge]
// Separated by gauge so break-of-gauge borders (Spain/France, Poland/USSR, Romania/USSR)
// are NOT connected. Zero duplicate pairs.
export const RAIL_LINES = [
  ['LONDON', 'MANCHESTER', 'STD'],
  ['MANCHESTER', 'GLASGOW', 'STD'],
  ['DUBLIN', 'BELFAST', 'IRE'],
  ['LISBON', 'MADRID', 'IBE'],
  ['MADRID', 'BARCELONA', 'IBE'],
  ['BORDEAUX', 'PARIS', 'STD'],
  ['PARIS', 'CALAIS', 'STD'],
  ['PARIS', 'LYON', 'STD'],
  ['LYON', 'MARSEILLE', 'STD'],
  ['PARIS', 'BRUSSELS', 'STD'],
  ['CALAIS', 'BRUSSELS', 'STD'],
  ['BRUSSELS', 'AMSTERDAM', 'STD'],
  ['BRUSSELS', 'COLOGNE', 'STD'],
  ['PARIS', 'BERN', 'STD'],
  ['LYON', 'MILAN', 'STD'],
  ['BERN', 'MILAN', 'STD'],
  ['BERN', 'MUNICH', 'STD'],
  ['COLOGNE', 'HAMBURG', 'STD'],
  ['COLOGNE', 'MUNICH', 'STD'],
  ['HAMBURG', 'BERLIN', 'STD'],
  ['MUNICH', 'BERLIN', 'STD'],
  ['MUNICH', 'VIENNA', 'STD'],
  ['BERLIN', 'PRAGUE', 'STD'],
  ['PRAGUE', 'VIENNA', 'STD'],
  ['BERLIN', 'WARSAW', 'STD'],
  ['PRAGUE', 'KRAKOW', 'STD'],
  ['WARSAW', 'KRAKOW', 'STD'],
  ['KRAKOW', 'LVIV', 'STD'],
  ['WARSAW', 'WILNO', 'STD'],
  ['WARSAW', 'KONIGSBERG', 'STD'],
  ['VIENNA', 'BUDAPEST', 'STD'],
  ['BUDAPEST', 'BELGRADE', 'STD'],
  ['BUDAPEST', 'BUCHAREST', 'STD'],
  ['BELGRADE', 'SOFIA', 'STD'],
  ['SOFIA', 'BUCHAREST', 'STD'],
  ['SOFIA', 'ATHENS', 'STD'],
  ['SOFIA', 'ISTANBUL', 'STD'],
  ['MILAN', 'ROME', 'STD'],
  ['MILAN', 'VIENNA', 'STD'],
  ['ROME', 'NAPLES', 'STD'],
  ['NAPLES', 'TARANTO', 'STD'],
  ['HAMBURG', 'COPENHAGEN', 'STD'],
  ['OSLO', 'TRONDHEIM', 'STD'],
  ['OSLO', 'STOCKHOLM', 'STD'],
  ['ISTANBUL', 'ANKARA', 'STD'],
  ['ALEXANDRIA', 'CAIRO', 'STD'],
  ['CAIRO', 'ASYUT', 'STD'],
  ['CAIRO', 'JERUSALEM', 'STD'],
  ['CASABLANCA', 'ALGIERS', 'STD'],
  ['ALGIERS', 'TUNIS', 'STD'],
  ['HELSINKI', 'LENINGRAD', 'RUS'],
  ['LENINGRAD', 'MOSCOW', 'RUS'],
  ['MOSCOW', 'GORKY', 'RUS'],
  ['GORKY', 'SVERDLOVSK', 'RUS'],
  ['MOSCOW', 'SMOLENSK', 'RUS'],
  ['SMOLENSK', 'MINSK', 'RUS'],
  ['SMOLENSK', 'KIEV', 'RUS'],
  ['KIEV', 'ODESSA', 'RUS'],
  ['KIEV', 'ROSTOV', 'RUS'],
  ['MOSCOW', 'STALINGRAD', 'RUS'],
  ['STALINGRAD', 'ROSTOV', 'RUS'],
  ['ROSTOV', 'BAKU', 'RUS'],
];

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
