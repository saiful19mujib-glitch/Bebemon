const fs = require('fs');

const fx = 2400 / 3600;
const fy = 1350 / 2010;
const rx = (v) => Math.round(v * fx);
const ry = (v) => Math.round(v * fy);

// 1. Update gameData.ts
let gd = fs.readFileSync('/app/applet/src/data/gameData.ts', 'utf8');

gd = gd.replace('export const WORLD_WIDTH = 3600;', 'export const WORLD_WIDTH = 2400;');
gd = gd.replace('export const WORLD_HEIGHT = 2010;', 'export const WORLD_HEIGHT = 1350;');

// GARDEN_ORIGIN
gd = gd.replace(
  /export const GARDEN_ORIGIN = \{[\s\S]*?\};/,
  `export const GARDEN_ORIGIN = {
  x: ${rx(2388)},
  y: ${ry(860)},
  cols: 8,
  rows: 4,
  cellW: ${rx(50)},
  cellH: ${ry(44)},
  gap: ${rx(6)},
};`
);

// BUILDINGS
gd = gd.replace(
  /x:\s*(\d+),\s*y:\s*(\d+),\s*width:\s*(\d+),\s*height:\s*(\d+),\s*doorX:\s*(\d+),\s*doorY:\s*(\d+)/g,
  (m, x, y, w, h, dx, dy) =>
    `x: ${rx(Number(x))}, y: ${ry(Number(y))}, width: ${rx(Number(w))}, height: ${ry(Number(h))}, doorX: ${rx(Number(dx))}, doorY: ${ry(Number(dy))}`
);

// PORTALS
gd = gd.replace(
  /x:\s*(\d+),\s*y:\s*(\d+),\s*radius:\s*(\d+),\s*targetArea:\s*'([^']+)',\s*targetX:\s*(\d+),\s*targetY:\s*(\d+)/g,
  (m, x, y, rad, ta, tx, ty) =>
    `x: ${rx(Number(x))}, y: ${ry(Number(y))}, radius: ${Math.round(Number(rad) * fx)}, targetArea: '${ta}', targetX: ${rx(Number(tx))}, targetY: ${ry(Number(ty))}`
);

// SIGNPOSTS: x: N, y: N
gd = gd.replace(
  /id:\s*'s_[^']+',\s*x:\s*(\d+),\s*y:\s*(\d+)/g,
  (m, x, y) => m.replace(`x: ${x}`, `x: ${rx(Number(x))}`).replace(`y: ${y}`, `y: ${ry(Number(y))}`)
);

// ROAD MARKINGS: x1: N, y1: N, x2: N, y2: N
gd = gd.replace(
  /x1:\s*(\d+),\s*y1:\s*(\d+),\s*x2:\s*(\d+),\s*y2:\s*(\d+)/g,
  (m, x1, y1, x2, y2) =>
    `x1: ${rx(Number(x1))}, y1: ${ry(Number(y1))}, x2: ${rx(Number(x2))}, y2: ${ry(Number(y2))}`
);

// WAYPOINTS: { x: N, y: N }
gd = gd.replace(
  /\{\s*x:\s*(\d+),\s*y:\s*(\d+)\s*\}/g,
  (m, x, y) => `{ x: ${rx(Number(x))}, y: ${ry(Number(y))} }`
);

// FORAGE NODES: x: N, y: N
gd = gd.replace(
  /id:\s*'fg_[^']+',\s*areaId:\s*'[^']+',\s*x:\s*(\d+),\s*y:\s*(\d+)/g,
  (m, x, y) => m.replace(`x: ${x}`, `x: ${rx(Number(x))}`).replace(`y: ${y}`, `y: ${ry(Number(y))}`)
);

fs.writeFileSync('/app/applet/src/data/gameData.ts', gd);
console.log('gameData.ts scaled successfully.');

// 2. Update tilesetRenderer.ts AREA_SCENE_LAYOUTS
let tr = fs.readFileSync('/app/applet/src/utils/tilesetRenderer.ts', 'utf8');

// Roads
tr = tr.replace(
  /\{ x:\s*(\d+),\s*y:\s*(\d+),\s*w:\s*(\d+),\s*h:\s*(\d+),\s*style:\s*'([^']+)' \}/g,
  (m, x, y, w, h, s) =>
    `{ x: ${rx(Number(x))}, y: ${ry(Number(y))}, w: ${rx(Number(w))}, h: ${ry(Number(h))}, style: '${s}' }`
);

// WaterRects
tr = tr.replace(
  /\{ x:\s*(\d+),\s*y:\s*(\d+),\s*w:\s*(\d+),\s*h:\s*(\d+)([^}]*)\}/g,
  (m, x, y, w, h, rest) => {
    let scaledRest = rest;
    if (rest.includes('hasBridgeAtX:')) {
      scaledRest = scaledRest.replace(/hasBridgeAtX:\s*\[([^\]]+)\]/, (bm, arrStr) => {
        const scaledArr = arrStr.split(',').map((n) => ry(Number(n.trim()))).join(', ');
        return `hasBridgeAtX: [${scaledArr}]`;
      });
    }
    return `{ x: ${rx(Number(x))}, y: ${ry(Number(y))}, w: ${rx(Number(w))}, h: ${ry(Number(h))}${scaledRest}}`;
  }
);

// ScenePropPlacement props
tr = tr.replace(
  /\{[\s\S]*?id:\s*'([^']+)',[\s\S]*?sprite:\s*'([^']+)',[\s\S]*?x:\s*(\d+),[\s\S]*?y:\s*(\d+),[\s\S]*?w:\s*(\d+),[\s\S]*?h:\s*(\d+)([\s\S]*?)\}/g,
  (m, id, sprite, x, y, w, h, rest) => {
    return m
      .replace(`x: ${x}`, `x: ${rx(Number(x))}`)
      .replace(`y: ${y}`, `y: ${ry(Number(y))}`)
      .replace(`w: ${w}`, `w: ${rx(Number(w))}`)
      .replace(`h: ${h}`, `h: ${ry(Number(h))}`);
  }
);

fs.writeFileSync('/app/applet/src/utils/tilesetRenderer.ts', tr);
console.log('tilesetRenderer.ts scaled successfully.');
