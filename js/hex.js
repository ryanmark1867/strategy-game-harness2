// Pointy-top hex grid with odd-r offset coordinates
// Matches standard hex wargame math with reliable cube distance & neighbors.

export function hexKey(col, row) {
  return `${col},${row}`;
}

export function parseKey(key) {
  const [c, r] = key.split(',').map(Number);
  return { col: c, row: r };
}

export function hexToPixel(col, row, radius) {
  const w = Math.sqrt(3) * radius;
  const h = 2 * radius;
  const x = w * (col + 0.5 * (row & 1)) + w;
  const y = (h * 0.75) * row + radius * 1.5;
  return { x, y };
}

export function pixelToHex(x, y, radius) {
  const w = Math.sqrt(3) * radius;
  const h = 2 * radius;
  const px = x - w;
  const py = y - radius * 1.5;
  const q = ((Math.sqrt(3) / 3) * px - (1 / 3) * py) / radius;
  const r = ((2 / 3) * py) / radius;
  const cube = cubeRound(q, -q - r, r);
  return axialToOddR(cube.x, cube.z);
}

export function oddRToAxial(col, row) {
  const q = col - (row - (row & 1)) / 2;
  const r = row;
  return { q, r };
}

export function axialToOddR(q, r) {
  const col = q + (r - (r & 1)) / 2;
  const row = r;
  return { col, row };
}

function cubeRound(fx, fy, fz) {
  let rx = Math.round(fx);
  let ry = Math.round(fy);
  let rz = Math.round(fz);
  const dx = Math.abs(rx - fx);
  const dy = Math.abs(ry - fy);
  const dz = Math.abs(rz - fz);
  if (dx > dy && dx > dz) rx = -ry - rz;
  else if (dy > dz) ry = -rx - rz;
  else rz = -rx - ry;
  return { x: rx, y: ry, z: rz };
}

export function hexDistance(a, b) {
  const aa = oddRToAxial(a.col, a.row);
  const ab = oddRToAxial(b.col, b.row);
  const dx = aa.q - ab.q;
  const dz = aa.r - ab.r;
  const dy = (-aa.q - aa.r) - (-ab.q - ab.r);
  return Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
}

const EVEN_DIRS = [
  [1, 0], [0, -1], [-1, -1],
  [-1, 0], [-1, 1], [0, 1],
];
const ODD_DIRS = [
  [1, 0], [1, -1], [0, -1],
  [-1, 0], [0, 1], [1, 1],
];

export function getNeighbors(col, row, maxCols, maxRows) {
  const dirs = (row & 1) ? ODD_DIRS : EVEN_DIRS;
  const res = [];
  for (const [dc, dr] of dirs) {
    const nc = col + dc;
    const nr = row + dr;
    if (nc >= 0 && nc < maxCols && nr >= 0 && nr < maxRows) {
      res.push({ col: nc, row: nr });
    }
  }
  return res;
}

export function traceHexPath(ctx, cx, cy, radius) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    const vx = cx + radius * Math.cos(angle);
    const vy = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
}
