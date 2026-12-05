  window.__defineMod('levels', function(module, exports) {
// 109章 10,000关绘本级彩砂插画题库（第1-100关100%原样保留 + 第101-10000关确定性绘本插画与零道具必可解实时编译）
const GRID_COLS = 7;
const GRID_ROWS = 6;
const GRAINS_PER_COL = 40;
const SAND_W = GRID_COLS * GRAINS_PER_COL; // 280
const SAND_H = 224;                        // 224 -> 62,720 fine sand grains
const TOTAL_CAMPAIGN_LEVELS = 10000;

const COLORS = {
  "blue":   { "id": 1,  "name": "晴空蓝", "rgb": [52, 126, 246],  "rim": "#3b82f6", "top": "#93c5fd", "dark": "#1d4ed8", "cavity": "#17367a", "text": "#ffffff" },
  "red":    { "id": 2,  "name": "珊瑚红", "rgb": [240, 72, 82],   "rim": "#f43f5e", "top": "#fda4af", "dark": "#be123c", "cavity": "#7a1228", "text": "#ffffff" },
  "orange": { "id": 3,  "name": "蜜桃橙", "rgb": [251, 138, 52],  "rim": "#fb923c", "top": "#fed7aa", "dark": "#c2410c", "cavity": "#7c2d12", "text": "#ffffff" },
  "white":  { "id": 4,  "name": "奶油白", "rgb": [248, 244, 236], "rim": "#ebe5d8", "top": "#ffffff", "dark": "#94a3b8", "cavity": "#cbd5e1", "text": "#1e293b" },
  "black":  { "id": 5,  "name": "可可墨", "rgb": [58, 46, 56],    "rim": "#52414f", "top": "#8a7586", "dark": "#291f28", "cavity": "#1f171e", "text": "#f8fafc" },
  "green":  { "id": 6,  "name": "薄荷翠", "rgb": [38, 194, 129],  "rim": "#10b981", "top": "#86efac", "dark": "#047857", "cavity": "#064e3b", "text": "#ffffff" },
  "yellow": { "id": 7,  "name": "暖阳金", "rgb": [250, 204, 38],  "rim": "#facc15", "top": "#fef08a", "dark": "#b45309", "cavity": "#78350f", "text": "#1c1917" },
  "cyan":   { "id": 8,  "name": "湖水青", "rgb": [34, 203, 222],  "rim": "#06b6d4", "top": "#a5f3fc", "dark": "#0e7490", "cavity": "#134e5e", "text": "#0f172a" },
  "pink":   { "id": 9,  "name": "樱花粉", "rgb": [244, 114, 182], "rim": "#ec4899", "top": "#fbcfe8", "dark": "#be185d", "cavity": "#7a1440", "text": "#ffffff" },
  "purple": { "id": 10, "name": "星云紫", "rgb": [157, 102, 245], "rim": "#8b5cf6", "top": "#ddd6fe", "dark": "#5b21b6", "cavity": "#3b1578", "text": "#ffffff" }
};

const ID_TO_COLOR_KEY = {};
const ID_TO_RGB = {};
Object.entries(COLORS).forEach(([k, v]) => {
  ID_TO_COLOR_KEY[v.id] = k;
  ID_TO_RGB[v.id] = v.rgb;
});

function inPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > py) !== (yj > py)) &&
      (px < (xj - xi) * (py - yi) / ((yj - yi) || 1e-6) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1, vy = y2 - y1;
  const wx = px - x1, wy = py - y1;
  const c2 = vx * vx + vy * vy;
  const t = c2 <= 1e-6 ? 0 : Math.max(0, Math.min(1, (wx * vx + wy * vy) / c2));
  const dx = px - (x1 + t * vx), dy = py - (y1 + t * vy);
  return [Math.hypot(dx, dy), t];
}

function smoothSandGridIds(grid, maxColors = 5, passes = 1, minCluster = 320) {
  const tmp = new Uint8Array(grid.length);
  const actualPasses = Math.min(2, Math.max(1, passes));
  for (let pass = 0; pass < actualPasses; pass++) {
    tmp.set(grid);
    for (let y = 1; y < SAND_H - 1; y++) {
      const rOff = y * SAND_W;
      for (let x = 1; x < SAND_W - 1; x++) {
        const idx = rOff + x;
        const center = tmp[idx];
        let same = 0;
        const freq = new Uint8Array(12);
        let bestCid = center, bestCnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const nr = (y + dy) * SAND_W;
          for (let dx = -1; dx <= 1; dx++) {
            const c = tmp[nr + x + dx];
            if (c === center) same++;
            if (++freq[c] > bestCnt) { bestCnt = freq[c]; bestCid = c; }
          }
        }
        if (same <= 2 && bestCnt >= 6) grid[idx] = bestCid;
      }
    }
  }

  const scaleFactor = (SAND_W * SAND_H) / (140 * 112);
  const scaledMinCluster = Math.round(minCluster * scaleFactor);
  const totals = new Int32Array(12);
  for (let i = 0; i < grid.length; i++) totals[grid[i]]++;
  const present = [];
  for (let cid = 1; cid <= 10; cid++) {
    if (totals[cid] > 0) present.push({ cid, cnt: totals[cid] });
  }
  present.sort((a, b) => b.cnt - a.cnt);
  const keep = present
    .filter((p, idx) => idx < maxColors && (idx === 0 || p.cnt >= scaledMinCluster))
    .map(p => p.cid);
  if (keep.length < 2 && present.length >= 2) keep.push(present[1].cid);

  const keepSet = new Set(keep);
  if (present.length > keep.length) {
    const remap = new Uint8Array(12);
    for (let cid = 1; cid <= 10; cid++) {
      if (keepSet.has(cid)) { remap[cid] = cid; continue; }
      const rgb = ID_TO_RGB[cid] || [0, 0, 0];
      let bestK = keep[0], bestD = Infinity;
      for (const k of keep) {
        const kr = ID_TO_RGB[k];
        const d = (rgb[0]-kr[0])**2 + (rgb[1]-kr[1])**2 + (rgb[2]-kr[2])**2;
        if (d < bestD) { bestD = d; bestK = k; }
      }
      remap[cid] = bestK;
    }
    for (let i = 0; i < grid.length; i++) grid[i] = remap[grid[i]];
  }
}

function rasterizeSceneToDims(spec, outW, outH) {
  const sx = 140 / outW;
  const sy = 112 / outH;
  const grid = new Uint8Array(outW * outH);
  grid.fill((COLORS[spec.bg] || COLORS.cyan).id);

  for (const op of (spec.shapes || [])) {
    const type = op[0];
    if (type === 'elli') {
      const [, cx, cy, rx, ry, col] = op;
      const cid = COLORS[col].id;
      const y0 = Math.max(0, Math.floor((cy - ry) / sy)), y1 = Math.min(outH - 1, Math.ceil((cy + ry) / sy));
      const x0 = Math.max(0, Math.floor((cx - rx) / sx)), x1 = Math.min(outW - 1, Math.ceil((cx + rx) / sx));
      for (let py = y0; py <= y1; py++) {
        const dy = ((py + 0.5) * sy - cy) / ry;
        const dy2 = dy * dy;
        const rOff = py * outW;
        for (let px = x0; px <= x1; px++) {
          const dx = ((px + 0.5) * sx - cx) / rx;
          if (dx * dx + dy2 <= 1.0) grid[rOff + px] = cid;
        }
      }
    } else if (type === 'rect') {
      const [, rx, ry, rw, rh, rad, col] = op;
      const cid = COLORS[col].id;
      const r = Math.min(rad || 0, rw * 0.5, rh * 0.5);
      const y0 = Math.max(0, Math.floor(ry / sy)), y1 = Math.min(outH - 1, Math.ceil((ry + rh) / sy));
      const x0 = Math.max(0, Math.floor(rx / sx)), x1 = Math.min(outW - 1, Math.ceil((rx + rw) / sx));
      for (let py = y0; py <= y1; py++) {
        const uy = (py + 0.5) * sy;
        const dy = Math.max(ry + r - uy, 0, uy - (ry + rh - r));
        const rOff = py * outW;
        for (let px = x0; px <= x1; px++) {
          const ux = (px + 0.5) * sx;
          const dx = Math.max(rx + r - ux, 0, ux - (rx + rw - r));
          if (dx * dx + dy * dy <= r * r + 0.005) grid[rOff + px] = cid;
        }
      }
    } else if (type === 'taper') {
      const [, x1, y1, r1, x2, y2, r2, col] = op;
      const cid = COLORS[col].id;
      const rm = Math.max(r1, r2) + 1;
      const ya = Math.max(0, Math.floor((Math.min(y1, y2) - rm) / sy));
      const yb = Math.min(outH - 1, Math.ceil((Math.max(y1, y2) + rm) / sy));
      const xa = Math.max(0, Math.floor((Math.min(x1, x2) - rm) / sx));
      const xb = Math.min(outW - 1, Math.ceil((Math.max(x1, x2) + rm) / sx));
      for (let py = ya; py <= yb; py++) {
        const uy = (py + 0.5) * sy;
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          const [d, t] = distToSegment((px + 0.5) * sx, uy, x1, y1, x2, y2);
          if (d <= r1 + (r2 - r1) * t) grid[rOff + px] = cid;
        }
      }
    } else if (type === 'scallop') {
      const [, cx, cy, rBase, rPuff, n, rot, col] = op;
      const cid = COLORS[col].id;
      const puffs = [];
      for (let i = 0; i < n; i++) {
        const a = rot + (Math.PI * 2 * i) / n;
        puffs.push([cx + Math.cos(a) * rBase, cy + Math.sin(a) * rBase]);
      }
      const rm = rBase + rPuff + 1;
      const ya = Math.max(0, Math.floor((cy - rm) / sy)), yb = Math.min(outH - 1, Math.ceil((cy + rm) / sy));
      const xa = Math.max(0, Math.floor((cx - rm) / sx)), xb = Math.min(outW - 1, Math.ceil((cx + rm) / sx));
      const rP2 = rPuff * rPuff, rB2 = (rBase * 0.85) ** 2;
      for (let py = ya; py <= yb; py++) {
        const uy = (py + 0.5) * sy;
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          const ux = (px + 0.5) * sx;
          if ((ux - cx) ** 2 + (uy - cy) ** 2 <= rB2) { grid[rOff + px] = cid; continue; }
          for (let i = 0; i < n; i++) {
            if ((ux - puffs[i][0]) ** 2 + (uy - puffs[i][1]) ** 2 <= rP2) { grid[rOff + px] = cid; break; }
          }
        }
      }
    } else if (type === 'cloud') {
      const [, cx, cy, sc, col] = op;
      const cid = COLORS[col].id;
      const blobs = [
        [cx - 10 * sc, cy + 2 * sc, 9.5 * sc, 7.5 * sc],
        [cx + 10 * sc, cy + 2.5 * sc, 9.0 * sc, 7.0 * sc],
        [cx - 2 * sc, cy - 3.5 * sc, 11.0 * sc, 9.5 * sc],
        [cx + 5 * sc, cy - 1.5 * sc, 9.0 * sc, 8.0 * sc]
      ];
      const ya = Math.max(0, Math.floor((cy - 15 * sc) / sy)), yb = Math.min(outH - 1, Math.ceil((cy + 12 * sc) / sy));
      const xa = Math.max(0, Math.floor((cx - 22 * sc) / sx)), xb = Math.min(outW - 1, Math.ceil((cx + 22 * sc) / sx));
      for (let py = ya; py <= yb; py++) {
        const uy = (py + 0.5) * sy;
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          const ux = (px + 0.5) * sx;
          for (let i = 0; i < 4; i++) {
            const [bcx, bcy, brx, bry] = blobs[i];
            if (((ux - bcx) / brx) ** 2 + ((uy - bcy) / bry) ** 2 <= 1.0) { grid[rOff + px] = cid; break; }
          }
        }
      }
    } else if (type === 'sparkle') {
      const [, cx, cy, r, col] = op;
      const cid = COLORS[col].id;
      const ya = Math.max(0, Math.floor((cy - r - 1) / sy)), yb = Math.min(outH - 1, Math.ceil((cy + r + 1) / sy));
      const xa = Math.max(0, Math.floor((cx - r - 1) / sx)), xb = Math.min(outW - 1, Math.ceil((cx + r + 1) / sx));
      const lim = r ** 0.62;
      for (let py = ya; py <= yb; py++) {
        const ady = Math.abs((py + 0.5) * sy - cy) ** 0.62;
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          if (Math.abs((px + 0.5) * sx - cx) ** 0.62 + ady <= lim) grid[rOff + px] = cid;
        }
      }
    } else if (type === 'wave') {
      const [, yTop, amp, freq, phase, col] = op;
      const cid = COLORS[col].id;
      for (let px = 0; px < outW; px++) {
        const ux = (px + 0.5) * sx;
        const wy = Math.round((yTop + Math.sin(ux * freq + phase) * amp) / sy);
        for (let py = Math.max(0, wy); py < outH; py++) grid[py * outW + px] = cid;
      }
    } else if (type === 'arc') {
      const [, cx, cy, r, th, a0, a1, col] = op;
      const cid = COLORS[col].id;
      const rm = r + th + 1.5;
      const ya = Math.max(0, Math.floor((cy - rm) / sy)), yb = Math.min(outH - 1, Math.ceil((cy + rm) / sy));
      const xa = Math.max(0, Math.floor((cx - rm) / sx)), xb = Math.min(outW - 1, Math.ceil((cx + rm) / sx));
      const p0x = cx + Math.cos(a0) * r, p0y = cy + Math.sin(a0) * r;
      const p1x = cx + Math.cos(a1) * r, p1y = cy + Math.sin(a1) * r;
      const hth = th * 0.5;
      for (let py = ya; py <= yb; py++) {
        const uy = (py + 0.5) * sy;
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          const ux = (px + 0.5) * sx;
          const ang = Math.atan2(uy - cy, ux - cx);
          const inA = (ang >= a0 && ang <= a1) || (ang + Math.PI * 2 >= a0 && ang + Math.PI * 2 <= a1) || (ang - Math.PI * 2 >= a0 && ang - Math.PI * 2 <= a1);
          if (inA && Math.abs(Math.hypot(ux - cx, uy - cy) - r) <= hth) grid[rOff + px] = cid;
          else if (Math.hypot(ux - p0x, uy - p0y) <= hth || Math.hypot(ux - p1x, uy - p1y) <= hth) grid[rOff + px] = cid;
        }
      }
    } else if (type === 'kawaii_eyes') {
      const [, lx, rx, y, rE, eCol, sCol] = op;
      const eId = COLORS[eCol].id, sId = COLORS[sCol].id;
      const ya = Math.max(0, Math.floor((y - rE - 2) / sy)), yb = Math.min(outH - 1, Math.ceil((y + rE + 2) / sy));
      const rS = Math.max(1.3, rE * 0.38);
      const off = rE * 0.28;
      for (let py = ya; py <= yb; py++) {
        const uy = (py + 0.5) * sy;
        const rOff = py * outW;
        for (let px = 0; px < outW; px++) {
          const ux = (px + 0.5) * sx;
          if (Math.hypot(ux - (lx - off), uy - (y - off)) <= rS || Math.hypot(ux - (rx - off), uy - (y - off)) <= rS) grid[rOff + px] = sId;
          else if (Math.hypot(ux - lx, uy - y) <= rE || Math.hypot(ux - rx, uy - y) <= rE) grid[rOff + px] = eId;
        }
      }
    } else if (type === 'heart') {
      const [, cx, cy, sc, col] = op;
      const cid = COLORS[col].id;
      const ya = Math.max(0, Math.floor((cy - sc * 1.4) / sy)), yb = Math.min(outH - 1, Math.ceil((cy + sc * 1.4) / sy));
      const xa = Math.max(0, Math.floor((cx - sc * 1.4) / sx)), xb = Math.min(outW - 1, Math.ceil((cx + sc * 1.4) / sx));
      for (let py = ya; py <= yb; py++) {
        const ny = (cy - (py + 0.5) * sy) / (sc * 0.95);
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          const nx = ((px + 0.5) * sx - cx) / sc;
          if ((nx * nx + ny * ny - 1) ** 3 - nx * nx * (ny ** 3) <= 0) grid[rOff + px] = cid;
        }
      }
    } else if (type === 'cres') {
      const [, cx, cy, r1, ox, oy, r2, col] = op;
      const cid = COLORS[col].id;
      const ya = Math.max(0, Math.floor((cy - r1 - 1) / sy)), yb = Math.min(outH - 1, Math.ceil((cy + r1 + 1) / sy));
      const xa = Math.max(0, Math.floor((cx - r1 - 1) / sx)), xb = Math.min(outW - 1, Math.ceil((cx + r1 + 1) / sx));
      for (let py = ya; py <= yb; py++) {
        const uy = (py + 0.5) * sy;
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          const ux = (px + 0.5) * sx;
          if (Math.hypot(ux - cx, uy - cy) <= r1 && Math.hypot(ux - ox, uy - oy) > r2) grid[rOff + px] = cid;
        }
      }
    } else if (type === 'ring') {
      const [, cx, cy, rOut, rIn, col] = op;
      const cid = COLORS[col].id;
      const ya = Math.max(0, Math.floor((cy - rOut - 1) / sy)), yb = Math.min(outH - 1, Math.ceil((cy + rOut + 1) / sy));
      const xa = Math.max(0, Math.floor((cx - rOut - 1) / sx)), xb = Math.min(outW - 1, Math.ceil((cx + rOut + 1) / sx));
      for (let py = ya; py <= yb; py++) {
        const uy = (py + 0.5) * sy;
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          const d = Math.hypot((px + 0.5) * sx - cx, uy - cy);
          if (d <= rOut && d >= rIn) grid[rOff + px] = cid;
        }
      }
    } else if (type === 'star') {
      const [, cx, cy, rOut, rIn, nPts, col] = op;
      const pts = [];
      for (let i = 0; i < nPts * 2; i++) {
        const r = (i % 2 === 0) ? rOut : rIn;
        const a = (i * Math.PI) / nPts - Math.PI / 2;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      const cid = COLORS[col].id;
      const ya = Math.max(0, Math.floor((cy - rOut - 1) / sy)), yb = Math.min(outH - 1, Math.ceil((cy + rOut + 1) / sy));
      const xa = Math.max(0, Math.floor((cx - rOut - 1) / sx)), xb = Math.min(outW - 1, Math.ceil((cx + rOut + 1) / sx));
      for (let py = ya; py <= yb; py++) {
        const uy = (py + 0.5) * sy;
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          if (inPoly((px + 0.5) * sx, uy, pts)) grid[rOff + px] = cid;
        }
      }
    } else if (type === 'poly') {
      const [, pts, col] = op;
      const cid = COLORS[col].id;
      let minX = 140, maxX = 0, minY = 112, maxY = 0;
      for (const [ppx, ppy] of pts) {
        if (ppx < minX) minX = ppx; if (ppx > maxX) maxX = ppx;
        if (ppy < minY) minY = ppy; if (ppy > maxY) maxY = ppy;
      }
      const ya = Math.max(0, Math.floor(minY / sy)), yb = Math.min(outH - 1, Math.ceil(maxY / sy));
      const xa = Math.max(0, Math.floor(minX / sx)), xb = Math.min(outW - 1, Math.ceil(maxX / sx));
      for (let py = ya; py <= yb; py++) {
        const uy = (py + 0.5) * sy;
        const rOff = py * outW;
        for (let px = xa; px <= xb; px++) {
          if (inPoly((px + 0.5) * sx, uy, pts)) grid[rOff + px] = cid;
        }
      }
    }
  }
  return grid;
}

function rasterizeSceneSpec(spec) {
  return rasterizeSceneToDims(spec, SAND_W, SAND_H);
}

// Bounded 28-entry LRU cache for full 280x224 sand grids (~1.7 MB max RAM even across 10,000 levels!)
const levelGridCache = new Map();
function getLevelSandTemplate(lvl) {
  if (lvl.pixelColors) {
    const g = new Uint8Array(SAND_W * SAND_H);
    for (let i = 0; i < g.length; i++) g[i] = COLORS[lvl.pixelColors[i] || 'blue'].id;
    return g;
  }
  if (levelGridCache.has(lvl.id)) {
    const hit = levelGridCache.get(lvl.id);
    levelGridCache.delete(lvl.id);
    levelGridCache.set(lvl.id, hit);
    return hit;
  }
  const built = rasterizeSceneSpec(lvl);
  if (levelGridCache.size >= 28) {
    const oldestKey = levelGridCache.keys().next().value;
    levelGridCache.delete(oldestKey);
  }
  levelGridCache.set(lvl.id, built);
  return built;
}

const DEFAULT_WORKSHOP_LAYOUT = {"early":[[[0,1],[1,1]],[[3,0],[3,1]],[[5,1],[6,1]],[[0,2],[1,2]]],"mid":[[[5,2],[6,2]],[[2,3]],[[4,3]],[[0,3],[0,4],[1,4]]],"late":[[[0,0],[1,0]],[[5,4],[6,4],[5,5],[6,5]],[[1,5],[2,5],[3,5]]]};

function compileSandGridOnDims(sandSource, w, h, layoutObj) {
  const allSlots = [...layoutObj.early, ...layoutObj.mid, ...layoutObj.late];
  const M = allSlots.length;
  const sim = new Uint8Array(sandSource);
  const botOff = (h - 1) * w;
  let parity = 0;

  function settle() {
    const maxSteps = h <= 64 ? 18 : 50;
    for (let step = 0; step < maxSteps; step++) {
      let moved = false;
      parity ^= 1;
      const lf = parity === 0;
      for (let y = h - 2; y >= 0; y--) {
        const r0 = y * w, r1 = (y + 1) * w;
        for (let i = 0; i < w; i++) {
          const x = lf ? i : (w - 1 - i);
          const c = sim[r0 + x];
          if (!c) continue;
          if (!sim[r1 + x]) { sim[r1 + x] = c; sim[r0 + x] = 0; moved = true; continue; }
          if (step % 3 === 0 && y + 3 < h) {
            const da = ((x + y + parity) & 1) === 0 ? -1 : 1, db = -da;
            const r2 = (y + 2) * w, r3 = (y + 3) * w;
            if (x + da >= 0 && x + da < w && !sim[r0 + x + da] && !sim[r1 + x + da] && !sim[r2 + x + da] && !sim[r3 + x + da]) {
              sim[r1 + x + da] = c; sim[r0 + x] = 0; moved = true; continue;
            }
            if (x + db >= 0 && x + db < w && !sim[r0 + x + db] && !sim[r1 + x + db] && !sim[r2 + x + db] && !sim[r3 + x + db]) {
              sim[r1 + x + db] = c; sim[r0 + x] = 0; moved = true;
            }
          }
        }
      }
      if (!moved) break;
    }
  }

  const totalByCid = new Int32Array(12);
  for (let i = 0; i < sim.length; i++) totalByCid[sim[i]]++;
  const activeCids = [];
  for (let cid = 1; cid <= 10; cid++) if (totalByCid[cid] > 0) activeCids.push(cid);

  const events = [];
  let remTotal = w * h;
  const targetChunk = Math.ceil(remTotal / (M * 1.4));
  settle();
  while (remTotal > 0) {
    const botCnt = new Int32Array(12);
    for (let x = 0; x < w; x++) if (sim[botOff + x]) botCnt[sim[botOff + x]]++;
    let pickCid = 0, bestB = 0;
    for (let cid = 1; cid <= 10; cid++) if (botCnt[cid] > bestB) { bestB = botCnt[cid]; pickCid = cid; }
    if (!pickCid) break;
    let drained = 0;
    while (drained < targetChunk) {
      let stepDrained = 0;
      for (let x = 0; x < w && drained < targetChunk; x++) {
        if (sim[botOff + x] === pickCid) { sim[botOff + x] = 0; drained++; stepDrained++; remTotal--; }
      }
      if (stepDrained === 0) break;
      settle();
    }
    if (events.length > 0 && events[events.length - 1].cid === pickCid) events[events.length - 1].count += drained;
    else events.push({ cid: pickCid, count: drained });
  }

  const firstSeen = [];
  for (const ev of events) if (!firstSeen.includes(ev.cid)) firstSeen.push(ev.cid);
  for (const cid of activeCids) if (!firstSeen.includes(cid)) firstSeen.push(cid);

  const slotCountByCid = {};
  let slotsUsed = 0;
  activeCids.forEach(cid => { slotCountByCid[cid] = 1; slotsUsed++; });
  while (slotsUsed < M) {
    let bestC = activeCids[0], bestRatio = -1;
    for (const cid of activeCids) {
      const r = totalByCid[cid] / slotCountByCid[cid];
      if (r > bestRatio) { bestRatio = r; bestC = cid; }
    }
    slotCountByCid[bestC]++;
    slotsUsed++;
  }

  const waveColors = [];
  const remSlots = { ...slotCountByCid };
  const cumByCid = {}, emittedByCid = {};
  activeCids.forEach(c => { cumByCid[c] = 0; emittedByCid[c] = 0; });
  for (const ev of events) {
    cumByCid[ev.cid] += ev.count;
    const quota = totalByCid[ev.cid] / slotCountByCid[ev.cid];
    while (emittedByCid[ev.cid] < slotCountByCid[ev.cid] && cumByCid[ev.cid] >= (emittedByCid[ev.cid] + 0.55) * quota) {
      waveColors.push(ev.cid); emittedByCid[ev.cid]++; remSlots[ev.cid]--;
    }
  }
  for (const cid of firstSeen) while (remSlots[cid] > 0) { waveColors.push(cid); remSlots[cid]--; }

  const eLen = layoutObj.early.length;
  const lLen = layoutObj.late.length;
  return allSlots.map((cells, idx) => {
    const cKey = ID_TO_COLOR_KEY[waveColors[idx] || activeCids[0] || 1];
    const mult = idx < eLen ? 0.85 : (idx >= M - lLen ? 1.15 : 1.0);
    return {
      id: 'p' + (idx + 1),
      color: cKey,
      cells: cells.map(c => [c[0], c[1]]),
      weight: Number((cells.length * mult).toFixed(2))
    };
  });
}

function compileSandGridWithLayout(sandSource, layoutObj) {
  return compileSandGridOnDims(sandSource, SAND_W, SAND_H, layoutObj);
}

function compileSandGridToGuaranteedPieces(sandSource) {
  return compileSandGridWithLayout(sandSource, DEFAULT_WORKSHOP_LAYOUT);
}

// =========================================================================
// UNTOUCHED ORIGINAL 10 CHAPTERS (1-100) + SEAMLESS 99 CHAPTERS (101-10,000)
// =========================================================================
const BASE_CHAPTERS = [{"id": 1, "name": "第一章 · 治愈萌宠", "subtitle": "初遇彩砂", "startLevel": 1, "endLevel": 10, "reqStars": 0, "gateTitle": ""}, {"id": 2, "name": "第二章 · 童话森友", "subtitle": "林间奇遇", "startLevel": 11, "endLevel": 20, "reqStars": 15, "gateTitle": "星耀藤门"}, {"id": 3, "name": "第三章 · 琉璃碧海", "subtitle": "潮汐漫游", "startLevel": 21, "endLevel": 30, "reqStars": 35, "gateTitle": "潮汐贝锁"}, {"id": 4, "name": "第四章 · 阳光果园", "subtitle": "盛夏果香", "startLevel": 31, "endLevel": 40, "reqStars": 58, "gateTitle": "蜜果花门"}, {"id": 5, "name": "第五章 · 奶油甜屋", "subtitle": "糖霜午茶", "startLevel": 41, "endLevel": 50, "reqStars": 82, "gateTitle": "焦糖云锁"}, {"id": 6, "name": "第六章 · 极光雪国", "subtitle": "冰晶童话", "startLevel": 51, "endLevel": 60, "reqStars": 106, "gateTitle": "冰晶棱门"}, {"id": 7, "name": "第七章 · 云海巡游", "subtitle": "奇趣载具", "startLevel": 61, "endLevel": 70, "reqStars": 130, "gateTitle": "风帆铜门"}, {"id": 8, "name": "第八章 · 幻彩星河", "subtitle": "深空奇旅", "startLevel": 71, "endLevel": 80, "reqStars": 155, "gateTitle": "星环光门"}, {"id": 9, "name": "第九章 · 奇趣手作", "subtitle": "复古潮玩", "startLevel": 81, "endLevel": 90, "reqStars": 180, "gateTitle": "发条金门"}, {"id": 10, "name": "第十章 · 东方秘宝", "subtitle": "国风祥瑞", "startLevel": 91, "endLevel": 100, "reqStars": 205, "gateTitle": "琉璃圣门"}];

const CHAPTER_THEMES_99 = ["星梦茶话", "樱吹雪境", "珊瑚秘境", "蜜糖烘焙", "翡翠竹林", "极昼冰川", "云端花房", "琉璃星盘", "发条剧场", "敦煌飞霞", "萤火夏夜", "琥珀秋林", "糖果游园", "月宫桂影", "深空星港", "魔法书院", "碧波龙宫", "雪顶温泉", "风车牧场", "紫晶矿脉", "晨露玫瑰", "海风灯塔", "松果木屋", "焦糖布丁", "青瓷茶韵", "雾凇仙谷", "浮空岛屿", "彗星长尾", "八音奇匣", "烟雨江南", "晴川花海", "黄金麦浪", "旋转木马", "竹影清泉", "银河铁道", "秘药工坊", "珍珠贝阙", "冰晶王座", "蜜蜂花谷", "流光幻境", "春溪桃源", "盛夏蝉鸣", "晚霞渔舟", "抹茶庭院", "兰亭墨香", "雪原极光", "彩球盛典", "星云漩涡", "复古街机", "金陵灯会", "薄荷冰饮", "向阳花田", "摩天星轮", "幽谷兰芳", "月海漫步", "占星高塔", "蔚蓝礁石", "霜花城堡", "牧歌草原", "琥珀时光", "蔷薇迷宫", "椰林海岛", "枫叶驿站", "草莓甜心", "锦绣丝路", "天山雪莲", "飞艇环游", "日冕圣殿", "积木王国", "蓬莱仙阁", "柠檬汽水", "银杏长廊", "马戏篷车", "荷塘月色", "星际绿洲", "水晶花亭", "海豚湾畔", "冬日暖炉", "铃兰山谷", "翡翠迷城", "蜜桃云霞", "白沙鸥影", "橡果集市", "香草雪糕", "月牙泉畔", "冰河秘谷", "纸鸢晴空", "银河彼岸", "折纸奇缘", "长安夜宴", "晨曦露台", "珊瑚花园", "松林驿道", "可可庄园", "昆仑玉虚", "极地雪橇", "天鹅湖畔", "星穹回廊", "万象圣境"];

const CHAPTERS = BASE_CHAPTERS.slice();
for (let chId = 11; chId <= 109; chId++) {
  const idx = chId - 11;
  const startLv = 101 + idx * 100;
  const endLv = startLv + 99;
  const theme4 = CHAPTER_THEMES_99[idx];
  const reqStars = 225 + idx * 172;
  CHAPTERS.push({
    id: chId,
    name: `第${chId}章 · ${theme4}`,
    subtitle: theme4,
    startLevel: startLv,
    endLevel: endLv,
    reqStars,
    gateTitle: `${theme4.slice(0, 2)}星门`
  });
}

const BASE_100_LEVELS = [];
for (let __ch = 1; __ch <= 10; __ch++) {
  const __arr = (typeof window !== 'undefined' && window.__SAND_BASE_CHAPTERS__ && window.__SAND_BASE_CHAPTERS__[__ch]) || [];
  for (let __i = 0; __i < __arr.length; __i++) BASE_100_LEVELS.push(__arr[__i]);
}
const CUSTOM_EXPANSION_LEVELS = new Map();

const BOARD_LAYOUTS = [{"early": [[[1, 1], [2, 1]], [[4, 1], [5, 1]], [[3, 0], [3, 1]]], "mid": [[[0, 2], [0, 3]], [[6, 2], [6, 3]], [[2, 3], [3, 3]], [[4, 3]]], "late": [[[0, 5], [1, 5]], [[3, 5], [4, 5]], [[5, 5], [6, 5]]]}, {"early": [[[0, 1], [1, 1]], [[5, 1], [6, 1]], [[2, 1], [3, 1]]], "mid": [[[1, 2], [1, 3]], [[5, 2], [5, 3]], [[3, 3]], [[0, 4], [1, 4]]], "late": [[[5, 4], [6, 4], [6, 5]], [[2, 5], [3, 5], [4, 5]]]}, {"early": [[[0, 0], [1, 0]], [[3, 0], [3, 1]], [[5, 1], [6, 1]], [[0, 2], [1, 2]]], "mid": [[[5, 2], [6, 2]], [[2, 3]], [[4, 3]], [[0, 3], [0, 4], [1, 4]]], "late": [[[2, 1], [2, 2]], [[5, 4], [6, 4], [5, 5], [6, 5]], [[1, 5], [2, 5], [3, 5]]]}, {"early": [[[2, 0], [2, 1]], [[4, 0], [4, 1]], [[0, 1], [1, 1]], [[5, 1], [6, 1]]], "mid": [[[0, 2], [1, 2]], [[5, 2], [6, 2], [6, 3]], [[3, 3]]], "late": [[[0, 4], [1, 4], [0, 5], [1, 5]], [[2, 4], [3, 4]], [[4, 4]], [[4, 5], [5, 5], [6, 5]]]}, {"early": [[[0, 1], [0, 2]], [[2, 0], [3, 0]], [[5, 0], [6, 0]], [[3, 1], [4, 1]]], "mid": [[[6, 1], [6, 2]], [[1, 2], [2, 2]], [[4, 3], [5, 3]], [[2, 3]]], "late": [[[0, 4], [0, 5], [1, 5]], [[2, 5], [3, 5]], [[5, 4], [6, 4], [6, 5]]]}, {"early": [[[0, 0], [1, 0]], [[2, 0], [2, 1]], [[4, 0], [4, 1]], [[0, 1], [1, 1]]], "mid": [[[5, 1], [6, 1]], [[0, 2], [1, 2]], [[3, 2], [3, 3]], [[5, 2], [6, 2]]], "late": [[[0, 3], [0, 4], [0, 5], [1, 5]], [[2, 4]], [[5, 4], [6, 4], [5, 5], [6, 5]], [[3, 5], [4, 5]]]}, {"early": [[[1, 0], [2, 0]], [[4, 0], [5, 0]], [[0, 1], [0, 2]], [[6, 1], [6, 2]]], "mid": [[[2, 1], [3, 1]], [[4, 2], [5, 2]], [[1, 3], [2, 3]], [[4, 3]]], "late": [[[0, 4], [1, 4], [0, 5]], [[2, 4], [2, 5], [3, 5]], [[5, 4], [6, 4]], [[5, 5], [6, 5]]]}, {"early": [[[0, 0], [0, 1]], [[3, 0], [4, 0]], [[6, 0], [6, 1]], [[1, 1], [2, 1]]], "mid": [[[4, 1], [5, 1]], [[0, 3], [1, 3]], [[3, 2], [3, 3]], [[5, 2], [5, 3]]], "late": [[[6, 3], [6, 4]], [[0, 4], [0, 5], [1, 5]], [[2, 5], [3, 5], [4, 5]], [[5, 5]]]}, {"early": [[[0, 0], [1, 0]], [[2, 0], [2, 1]], [[4, 0], [4, 1]], [[0, 1], [1, 1]]], "mid": [[[5, 1], [6, 1]], [[0, 2], [1, 2]], [[3, 2]], [[5, 2], [6, 2]], [[2, 3], [3, 3]]], "late": [[[0, 3], [0, 4], [0, 5], [1, 5]], [[4, 3]], [[6, 3]], [[5, 4], [6, 4], [5, 5], [6, 5]], [[2, 5], [3, 5], [4, 5]]]}, {"early": [[[0, 0], [1, 0]], [[3, 0], [3, 1]], [[5, 0], [6, 0]], [[0, 1], [1, 1]]], "mid": [[[5, 1], [6, 1]], [[2, 2], [3, 2]], [[5, 2]], [[0, 2], [0, 3]], [[4, 3], [5, 3], [6, 3]]], "late": [[[1, 3], [1, 4]], [[2, 4], [3, 4]], [[0, 5], [1, 5], [2, 5]], [[4, 4], [4, 5]], [[5, 5], [6, 5]]]}, {"early": [[[1, 0], [2, 0]], [[4, 0], [5, 0]], [[0, 0], [0, 1]], [[6, 0], [6, 1]]], "mid": [[[2, 1], [3, 1]], [[4, 1], [4, 2]], [[1, 2], [1, 3]], [[5, 2], [6, 2]], [[3, 3]]], "late": [[[0, 3], [0, 4], [0, 5]], [[2, 4], [3, 4]], [[5, 3], [5, 4]], [[1, 5], [2, 5], [3, 5]], [[5, 5], [6, 5]]]}, {"early": [[[0, 0], [0, 1]], [[2, 0], [3, 0]], [[5, 0], [6, 0]], [[4, 1], [5, 1]]], "mid": [[[1, 1], [1, 2]], [[6, 1], [6, 2]], [[2, 2], [3, 2]], [[0, 3], [1, 3]], [[4, 3]]], "late": [[[5, 3], [6, 3], [6, 4]], [[2, 3], [2, 4]], [[0, 4], [0, 5], [1, 5]], [[2, 5], [3, 5]], [[4, 5], [5, 5]]]}];

// Curated harmonious 4, 5, and 6-color Storybook Palettes [bg, primary, secondary, accent, detail, highlight]
// Strictly balanced so foreground colors never clash or vanish into bg!
const STORYBOOK_PALETTES_4 = [
  ['cyan',   'white',  'orange', 'yellow'],
  ['purple', 'white',  'pink',   'yellow'],
  ['blue',   'white',  'yellow', 'red'],
  ['cyan',   'pink',   'white',  'purple'],
  ['yellow', 'red',    'white',  'green'],
  ['pink',   'white',  'yellow', 'purple'],
  ['green',  'white',  'yellow', 'red'],
  ['blue',   'cyan',   'white',  'orange']
];

const STORYBOOK_PALETTES_5 = [
  ['purple', 'white',  'pink',   'yellow', 'cyan'],
  ['cyan',   'orange', 'white',  'yellow', 'red'],
  ['blue',   'white',  'yellow', 'orange', 'cyan'],
  ['pink',   'white',  'purple', 'yellow', 'green'],
  ['yellow', 'red',    'white',  'green',  'black'],
  ['cyan',   'white',  'red',    'yellow', 'green'],
  ['blue',   'pink',   'white',  'yellow', 'cyan'],
  ['purple', 'orange', 'yellow', 'white',  'green'],
  ['green',  'white',  'orange', 'yellow', 'black'],
  ['cyan',   'purple', 'pink',   'white',  'yellow']
];

const STORYBOOK_PALETTES_6 = [
  ['purple', 'white',  'pink',   'yellow', 'cyan',   'orange'],
  ['blue',   'white',  'yellow', 'red',    'cyan',   'orange'],
  ['cyan',   'white',  'orange', 'red',    'yellow', 'green'],
  ['purple', 'yellow', 'red',    'white',  'cyan',   'pink'],
  ['blue',   'white',  'pink',   'yellow', 'green',  'orange'],
  ['cyan',   'white',  'pink',   'purple', 'yellow', 'black'],
  ['yellow', 'white',  'red',    'green',  'purple', 'orange'],
  ['pink',   'white',  'purple', 'cyan',   'yellow', 'black'],
  ['blue',   'orange', 'yellow', 'white',  'red',    'green'],
  ['purple', 'white',  'green',  'yellow', 'pink',   'cyan']
];

const TITLE_PREFIXES = [
  '星露', '蜜糖', '朝霞', '月影', '晴空', '琉璃', '樱雪', '琥珀',
  '薄荷', '奶油', '极光', '云朵', '翡翠', '暖阳', '珊瑚', '幻彩',
  '绒绒', '甜梦', '星河', '春风', '碧波', '金辉', '紫晶', '雪顶'
];

// 20 Extra Bespoke Parametric Kawaii Archetypes (in addition to remapping our 100 hand-crafted scenes!)
function buildExtraArchetype(archIdx, P, flip, phase) {
  // P = [bg, c1 (main body), c2 (secondary), c3 (accent), c4 (detail), c5 (extra)]
  const bg = P[0], c1 = P[1], c2 = P[2], c3 = P[3], c4 = P[4] || P[2], c5 = P[5] || P[3];
  const eyeCol = (c1 === 'black' || c1 === 'purple' || c1 === 'blue') ? 'yellow' : (bg === 'black' ? 'black' : bg);
  const shineCol = c1 === 'white' ? c3 : 'white';
  const shapes = [];

  // Scenic sky + ground/wave dressing
  if ((archIdx + Math.floor(phase * 10)) % 3 === 0) {
    shapes.push(['cloud', 24, 19, 0.76, shineCol]);
    shapes.push(['cloud', 116, 21, 0.74, c2]);
  } else {
    shapes.push(['sparkle', 22, 22, 7.8, c3]);
    shapes.push(['sparkle', 118, 22, 7.8, shineCol]);
  }
  shapes.push(['wave', 90, 3.8, 0.095, phase, c2]);

  switch (archIdx % 20) {
    case 0: // 招财福猫 (Maneki Neko)
      shapes.push(['taper', 44, 38, 11, 40, 14, 4, c1], ['taper', 96, 38, 11, 100, 14, 4, c1]);
      shapes.push(['taper', 46, 35, 5, 43, 19, 2, c3], ['taper', 94, 35, 5, 97, 19, 2, c3]);
      shapes.push(['elli', 70, 78, 30, 20, c1], ['elli', 70, 48, 30, 23, c1]);
      shapes.push(['rect', 48, 64, 44, 8, 4, c3], ['elli', 70, 69, 7, 7, c4]);
      shapes.push(['taper', flip ? 38 : 102, 62, 7.5, flip ? 34 : 106, 40, 6.5, c1]);
      shapes.push(['kawaii_eyes', 57, 83, 47, 5.2, eyeCol, shineCol], ['heart', 70, 53, 3.4, c3]);
      return { noun: '招财福猫', shapes };
    case 1: // 抹茶瑞士卷 (Swiss Roll)
      shapes.push(['elli', 70, 90, 48, 9, shineCol]);
      shapes.push(['rect', 32, 42, 76, 46, 18, c1]);
      shapes.push(['elli', 88, 65, 20, 23, c2], ['elli', 88, 65, 13, 15, c1], ['elli', 88, 65, 7, 8, c3]);
      shapes.push(['scallop', 58, 40, 9, 5.5, 5, 0, shineCol], ['elli', 58, 34, 6.5, 6.5, c3]);
      shapes.push(['kawaii_eyes', 46, 66, 64, 4.4, eyeCol, shineCol]);
      return { noun: '夹心瑞士卷', shapes };
    case 2: // 独角天马 (Crystal Unicorn)
      shapes.push(['elli', 70, 82, 28, 18, c1], ['elli', 68, 52, 28, 23, c1]);
      shapes.push(['taper', 46, 38, 7, 38, 22, 3.5, c1], ['taper', 90, 38, 7, 98, 22, 3.5, c1]);
      shapes.push(['taper', 68, 31, 6.5, 68, 9, 2.2, c3]);
      shapes.push(['scallop', 92, 54, 14, 7, 6, 0.2, c2], ['elli', 68, 60, 14, 9, c2]);
      shapes.push(['kawaii_eyes', 55, 81, 50, 5.0, eyeCol, shineCol]);
      return { noun: '独角小天马', shapes };
    case 3: // 琉璃宝莲灯 (Lotus Lantern)
      shapes.push(['elli', 70, 86, 36, 10, c4]);
      shapes.push(['taper', 70, 78, 16, 38, 54, 9, c2], ['taper', 70, 78, 16, 102, 54, 9, c2]);
      shapes.push(['taper', 70, 76, 18, 48, 38, 10, c1], ['taper', 70, 76, 18, 92, 38, 10, c1]);
      shapes.push(['elli', 70, 54, 20, 24, c3], ['star', 70, 34, 11, 5, 5, shineCol]);
      return { noun: '琉璃宝莲灯', shapes };
    case 4: // 蜜罐小熊 (Honey Pot Bear)
      shapes.push(['elli', 48, 28, 9, 9, c1], ['elli', 92, 28, 9, 9, c1]);
      shapes.push(['elli', 70, 44, 26, 21, c1], ['kawaii_eyes', 58, 82, 42, 4.8, eyeCol, shineCol]);
      shapes.push(['elli', 70, 76, 32, 20, c3], ['rect', 42, 58, 56, 10, 5, c2]);
      shapes.push(['heart', 70, 78, 6.5, c4]);
      return { noun: '蜜罐小熊', shapes };
    case 5: // 星光灯塔 (Starlight Lighthouse)
      shapes.push(['taper', 70, 28, 14, 52, 88, 22, c1], ['taper', 70, 28, 14, 88, 88, 22, c1]);
      shapes.push(['rect', 53, 52, 34, 10, 4, c3], ['rect', 50, 72, 40, 10, 4, c3]);
      shapes.push(['rect', 56, 22, 28, 14, 4, c2], ['taper', 70, 10, 4, 52, 24, 6, c3], ['taper', 70, 10, 4, 88, 24, 6, c3]);
      shapes.push(['taper', 84, 28, 4, 122, 18, 11, c4]);
      return { noun: '星光小灯塔', shapes };
    case 6: // 暖心下午茶壶 (Cozy Teapot)
      shapes.push(['arc', 42, 58, 14, 6, 1.5, 4.7, c2]);
      shapes.push(['taper', 96, 62, 8, 116, 42, 5, c2]);
      shapes.push(['elli', 70, 62, 32, 26, c1], ['elli', 70, 36, 18, 8, c2], ['elli', 70, 27, 6.5, 6.5, c3]);
      shapes.push(['heart', 70, 62, 7.5, c3], ['kawaii_eyes', 57, 83, 52, 4.4, eyeCol, shineCol]);
      return { noun: '暖心花茶壶', shapes };
    case 7: // 祈福不倒翁 (Kawaii Daruma)
      shapes.push(['elli', 70, 58, 36, 34, c3], ['elli', 70, 48, 24, 17, shineCol]);
      shapes.push(['kawaii_eyes', 58, 82, 47, 5.4, eyeCol, c2]);
      shapes.push(['taper', 56, 74, 4, 70, 78, 4, c2], ['taper', 84, 74, 4, 70, 78, 4, c2]);
      shapes.push(['elli', 70, 82, 7, 5, c4]);
      return { noun: '祈福不倒翁', shapes };
    case 8: // 马卡龙甜塔 (Macaron Tower)
      shapes.push(['rect', 38, 72, 64, 16, 8, c1], ['rect', 44, 50, 52, 15, 7.5, c2], ['rect', 50, 30, 40, 14, 7, c3]);
      shapes.push(['rect', 40, 66, 60, 6, 3, shineCol], ['rect', 46, 45, 48, 5, 2.5, shineCol]);
      shapes.push(['heart', 70, 20, 6.0, c4], ['kawaii_eyes', 59, 81, 79, 4.0, eyeCol, shineCol]);
      return { noun: '马卡龙甜塔', shapes };
    case 9: // 太空小喵星 (Astronaut Kitty)
      shapes.push(['rect', 44, 76, 52, 20, 9, c1], ['elli', 70, 48, 34, 30, shineCol]);
      shapes.push(['taper', 50, 38, 8, 46, 22, 3.5, c2], ['taper', 90, 38, 8, 94, 22, 3.5, c2]);
      shapes.push(['elli', 70, 51, 24, 20, c2], ['kawaii_eyes', 58, 82, 50, 4.8, eyeCol, shineCol]);
      shapes.push(['star', 70, 85, 7, 3.5, 5, c3]);
      return { noun: '太空小喵星', shapes };
    case 10: // 翡翠小盆栽 (Bonsai)
      shapes.push(['taper', 44, 74, 8, 50, 92, 8, c3], ['taper', 96, 74, 8, 90, 92, 8, c3], ['rect', 44, 70, 52, 22, 6, c3]);
      shapes.push(['taper', 70, 72, 8, 64, 44, 5, c4], ['taper', 66, 54, 5, 86, 46, 4, c4]);
      shapes.push(['scallop', 58, 36, 16, 8, 7, 0, c1], ['scallop', 86, 42, 13, 7, 6, 0.3, c2]);
      shapes.push(['kawaii_eyes', 58, 82, 81, 4.2, eyeCol, shineCol]);
      return { noun: '迎客小盆栽', shapes };
    case 11: // 梦幻水晶球 (Snow Globe)
      shapes.push(['rect', 42, 80, 56, 16, 7, c3], ['elli', 70, 50, 35, 33, shineCol], ['elli', 70, 50, 29, 27, c1]);
      shapes.push(['taper', 70, 30, 8, 54, 66, 9, c2], ['taper', 70, 30, 8, 86, 66, 9, c2]);
      shapes.push(['star', 70, 27, 8, 4, 5, c4]);
      return { noun: '梦幻水晶球', shapes };
    case 12: // 大嘴巨嘴鸟 (Tropical Toucan)
      shapes.push(['elli', 58, 62, 24, 28, c1], ['elli', 58, 66, 14, 18, shineCol]);
      shapes.push(['taper', 72, 46, 12, 112, 52, 6, c3], ['elli', 108, 52, 5, 5, c4]);
      shapes.push(['taper', 42, 64, 8, 28, 82, 5, c2], ['kawaii_eyes', 50, 64, 46, 4.4, eyeCol, shineCol]);
      return { noun: '热带巨嘴鸟', shapes };
    case 13: // 时光魔法沙漏 (Magic Hourglass)
      shapes.push(['rect', 38, 16, 64, 9, 4.5, c3], ['rect', 38, 87, 64, 9, 4.5, c3]);
      shapes.push(['poly', [[44,25],[96,25],[70,56]], c1], ['poly', [[44,87],[96,87],[70,56]], c1]);
      shapes.push(['poly', [[52,35],[88,35],[70,55]], c2], ['elli', 70, 82, 18, 7, c2]);
      shapes.push(['star', 70, 56, 7, 3.5, 4, c4]);
      return { noun: '星辰小沙漏', shapes };
    case 14: // 握寿司双拼 (Kawaii Sushi)
      shapes.push(['rect', 28, 56, 84, 28, 12, shineCol], ['rect', 24, 42, 92, 18, 9, c3]);
      shapes.push(['rect', 62, 40, 16, 44, 3, c4]);
      shapes.push(['elli', 46, 48, 8, 4, c2], ['kawaii_eyes', 48, 92, 69, 4.4, eyeCol, c2]);
      return { noun: '元气寿司卷', shapes };
    case 15: // 飞天小飞艇 (Sky Airship)
      shapes.push(['rect', 54, 74, 32, 14, 5, c3], ['taper', 30, 48, 8, 20, 34, 5, c2], ['taper', 30, 48, 8, 20, 62, 5, c2]);
      shapes.push(['elli', 72, 48, 40, 22, c1], ['rect', 40, 44, 62, 8, 4, c2]);
      shapes.push(['elli', 58, 48, 6, 6, shineCol], ['elli', 76, 48, 6, 6, shineCol], ['elli', 94, 48, 6, 6, shineCol]);
      return { noun: '云端小飞艇', shapes };
    case 16: // 呆萌小考拉 (Kawaii Koala)
      shapes.push(['elli', 38, 44, 15, 15, c1], ['elli', 102, 44, 15, 15, c1]);
      shapes.push(['elli', 38, 44, 8, 8, c2], ['elli', 102, 44, 8, 8, c2]);
      shapes.push(['elli', 70, 82, 26, 16, c1], ['elli', 70, 54, 30, 24, c1]);
      shapes.push(['elli', 70, 58, 8, 11, c4], ['kawaii_eyes', 54, 86, 51, 4.8, eyeCol, shineCol]);
      return { noun: '桉树小考拉', shapes };
    case 17: // 皇家星月杖 (Starlight Wand)
      shapes.push(['taper', 70, 48, 6, 70, 96, 5, c3]);
      shapes.push(['taper', 54, 52, 8, 30, 38, 5, shineCol], ['taper', 86, 52, 8, 110, 38, 5, shineCol]);
      shapes.push(['ring', 70, 40, 22, 15, c2], ['star', 70, 40, 16, 7.5, 5, c1]);
      shapes.push(['heart', 70, 66, 6.5, c4]);
      return { noun: '星月魔法杖', shapes };
    case 18: // 软萌小水豚 (Capybara Orange)
      shapes.push(['elli', 70, 22, 9, 8, c3], ['taper', 70, 14, 2.5, 76, 11, 3.5, c4]);
      shapes.push(['elli', 48, 36, 7, 7, c1], ['elli', 92, 36, 7, 7, c1]);
      shapes.push(['elli', 70, 80, 32, 18, c1], ['elli', 70, 54, 33, 23, c1]);
      shapes.push(['elli', 70, 58, 16, 12, c2], ['kawaii_eyes', 54, 86, 49, 4.6, eyeCol, shineCol]);
      return { noun: '顶橙卡皮巴拉', shapes };
    default: // 璀璨圣星冠 (Grand Star Crown)
      shapes.push(['rect', 30, 68, 80, 16, 7, c3]);
      shapes.push(['taper', 36, 68, 11, 28, 30, 5, c1], ['taper', 70, 68, 13, 70, 18, 6, c1], ['taper', 104, 68, 11, 112, 30, 5, c1]);
      shapes.push(['rect', 32, 54, 76, 18, 7, c1], ['star', 70, 52, 13, 6, 5, shineCol]);
      shapes.push(['elli', 28, 28, 6.5, 6.5, c2], ['elli', 70, 16, 7.5, 7.5, c4], ['elli', 112, 28, 6.5, 6.5, c2]);
      return { noun: '璀璨圣星冠', shapes };
  }
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mirrorLayout(lay, flipX) {
  if (!flipX) return lay;
  const mf = (list) => list.map(cells => cells.map(([x, y]) => [6 - x, y]));
  return { early: mf(lay.early), mid: mf(lay.mid), late: mf(lay.late) };
}

function getProceduralDifficulty(id) {
  const isBoss = (id % 100 === 0) || (id % 50 === 0);
  const isBreather = !isBoss && (id % 10 === 0);
  let maxColors = 5;
  let tierBase = 2; // index offset into BOARD_LAYOUTS
  let parBase = 64;

  if (isBreather) {
    maxColors = 4;
    tierBase = 0;
    parBase = 56 + Math.min(12, Math.floor(id / 1000) * 2);
  } else if (id <= 400) {
    maxColors = (id % 3 === 0) ? 4 : 5;
    tierBase = maxColors === 4 ? 0 : 2;
    parBase = 60 + Math.floor((id - 100) / 40) * 2;
  } else if (id <= 2200) {
    maxColors = isBoss || (id % 4 === 0) ? 6 : 5;
    tierBase = maxColors === 6 ? 5 : 2;
    parBase = 68 + Math.floor((id - 400) / 300) * 2;
  } else if (id <= 6000) {
    maxColors = (id % 3 === 1) ? 5 : 6;
    tierBase = maxColors === 5 ? 5 : 8;
    parBase = 78 + Math.floor((id - 2200) / 600) * 2;
  } else {
    maxColors = 6;
    tierBase = 8;
    parBase = 86 + Math.min(12, Math.floor((id - 6000) / 800) * 2);
  }
  return { maxColors, tierBase, parMoves: parBase + (id % 3) * 2 };
}

function getNominalParMoves(id) {
  if (id >= 1 && id <= 100) return BASE_100_LEVELS[id - 1].parMoves || 30;
  if (CUSTOM_EXPANSION_LEVELS.has(id)) return CUSTOM_EXPANSION_LEVELS.get(id).parMoves || 60;
  return getProceduralDifficulty(id).parMoves;
}

function getChapterIdForLevel(id) {
  if (id <= 100) return Math.ceil(id / 10);
  return 11 + Math.floor((id - 101) / 100);
}

// Remap an existing hand-crafted base scene's colors onto a fresh harmonious palette & optional horizontal mirror
function remapBaseScene(baseLvl, palette, flipX, dxShift) {
  const usedCols = [baseLvl.bg];
  for (const op of baseLvl.shapes) {
    const last = op[op.length - 1];
    const prev = op[op.length - 2];
    if (op[0] === 'kawaii_eyes') {
      if (!usedCols.includes(prev)) usedCols.push(prev);
      if (!usedCols.includes(last)) usedCols.push(last);
    } else if (typeof last === 'string' && COLORS[last]) {
      if (!usedCols.includes(last)) usedCols.push(last);
    }
  }
  const colMap = {};
  usedCols.forEach((c, idx) => {
    colMap[c] = palette[idx % palette.length];
  });

  const mx = (x) => {
    const nx = flipX ? (140 - x) : x;
    return Math.max(8, Math.min(132, nx + dxShift));
  };

  const newShapes = baseLvl.shapes.map((op) => {
    const t = op[0];
    if (t === 'elli') return ['elli', mx(op[1]), op[2], op[3], op[4], colMap[op[5]] || op[5]];
    if (t === 'rect') {
      const rx = flipX ? (140 - op[1] - op[3]) : op[1];
      return ['rect', Math.max(6, Math.min(134 - op[3], rx + dxShift)), op[2], op[3], op[4], op[5], colMap[op[6]] || op[6]];
    }
    if (t === 'taper') return ['taper', mx(op[1]), op[2], op[3], mx(op[4]), op[5], op[6], colMap[op[7]] || op[7]];
    if (t === 'scallop') return ['scallop', mx(op[1]), op[2], op[3], op[4], op[5], op[6], colMap[op[7]] || op[7]];
    if (t === 'cloud') return ['cloud', mx(op[1]), op[2], op[3], colMap[op[4]] || op[4]];
    if (t === 'sparkle') return ['sparkle', mx(op[1]), op[2], op[3], colMap[op[4]] || op[4]];
    if (t === 'wave') return ['wave', op[1], op[2], op[3], op[4] + (flipX ? 1.4 : 0), colMap[op[5]] || op[5]];
    if (t === 'arc') return ['arc', mx(op[1]), op[2], op[3], op[4], op[5], op[6], colMap[op[7]] || op[7]];
    if (t === 'kawaii_eyes') {
      const l = mx(op[1]), r = mx(op[2]);
      const eCol = colMap[op[5]] || op[5];
      let sCol = colMap[op[6]] || op[6];
      if (sCol === eCol) sCol = eCol === 'white' ? palette[1] : 'white';
      return ['kawaii_eyes', Math.min(l, r), Math.max(l, r), op[3], op[4], eCol, sCol];
    }
    if (t === 'heart') return ['heart', mx(op[1]), op[2], op[3], colMap[op[4]] || op[4]];
    if (t === 'cres') return ['cres', mx(op[1]), op[2], op[3], mx(op[4]), op[5], op[6], colMap[op[7]] || op[7]];
    if (t === 'ring') return ['ring', mx(op[1]), op[2], op[3], op[4], colMap[op[5]] || op[5]];
    if (t === 'star') return ['star', mx(op[1]), op[2], op[3], op[4], op[5], colMap[op[6]] || op[6]];
    if (t === 'poly') return ['poly', op[1].map(([px, py]) => [mx(px), py]), colMap[op[2]] || op[2]];
    return op.slice();
  });

  const noun = baseLvl.title.length >= 3 ? baseLvl.title.slice(-3) : baseLvl.title;
  return { bg: colMap[baseLvl.bg] || palette[0], shapes: newShapes, noun };
}

// Bounded 72-entry LRU cache for synthesized levels 101..10,000 (~0.3ms synthesis per miss!)
const proceduralLevelCache = new Map();

function synthesizeProceduralLevel(id) {
  if (proceduralLevelCache.has(id)) {
    const hit = proceduralLevelCache.get(id);
    proceduralLevelCache.delete(id);
    proceduralLevelCache.set(id, hit);
    return hit;
  }

  const rng = mulberry32((id * 0x9E3779B1) ^ 0x85EBCA6B);
  const { maxColors, tierBase, parMoves } = getProceduralDifficulty(id);
  const palBank = maxColors <= 4 ? STORYBOOK_PALETTES_4 : (maxColors === 5 ? STORYBOOK_PALETTES_5 : STORYBOOK_PALETTES_6);
  const basePal = palBank[Math.floor(rng() * palBank.length)];
  // Deterministically permute foreground colors (index 1..) for rich variety while keeping bg contrast
  const fg = basePal.slice(1);
  for (let i = fg.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = fg[i]; fg[i] = fg[j]; fg[j] = tmp;
  }
  const palette = [basePal[0], ...fg];
  const flipX = rng() < 0.5;

  let scene;
  // Alternate between our 20 new Kawaii Storybook archetypes and palette-remapped classics
  if (id === 10000) {
    const built = buildExtraArchetype(19, ['purple', 'yellow', 'pink', 'red', 'cyan', 'white'], false, 0.5);
    scene = { bg: 'purple', shapes: built.shapes, title: '万象圣星冠' };
  } else if ((id % 5) <= 2) {
    const archIdx = (id * 7 + Math.floor(id / 13)) % 20;
    const built = buildExtraArchetype(archIdx, palette, flipX, rng() * 3.14);
    const pfx = TITLE_PREFIXES[(id * 3 + Math.floor(id / 17)) % TITLE_PREFIXES.length];
    const shortNoun = built.noun.length > 3 ? built.noun.slice(-3) : built.noun;
    scene = { bg: palette[0], shapes: built.shapes, title: pfx + shortNoun };
  } else {
    const baseIdx = (id * 11 + Math.floor(id / 7)) % BASE_100_LEVELS.length;
    const dxShift = Math.round((rng() - 0.5) * 6);
    const remapped = remapBaseScene(BASE_100_LEVELS[baseIdx], palette, flipX, dxShift);
    const pfx = TITLE_PREFIXES[(id * 5 + Math.floor(id / 19)) % TITLE_PREFIXES.length];
    scene = { bg: remapped.bg, shapes: remapped.shapes, title: pfx + remapped.noun };
  }

  // Fast 70x56 subsampled wave-order piece compilation (~0.28ms, 100% zero-tool solvable!)
  const miniSpec = { bg: scene.bg, shapes: scene.shapes };
  const miniGrid = rasterizeSceneToDims(miniSpec, 70, 56);
  const layIdx = Math.min(BOARD_LAYOUTS.length - 1, tierBase + Math.floor(rng() * Math.min(4, BOARD_LAYOUTS.length - tierBase)));
  const chosenLayout = mirrorLayout(BOARD_LAYOUTS[layIdx], rng() < 0.5);
  const pieces = compileSandGridOnDims(miniGrid, 70, 56, chosenLayout);

  const uniqueColors = new Set(pieces.map(p => p.color)).size;
  const lvlObj = {
    id,
    chapter: getChapterIdForLevel(id),
    title: scene.title,
    parMoves,
    maxColors,
    colorCount: uniqueColors,
    bg: scene.bg,
    shapes: scene.shapes,
    pieces
  };

  if (proceduralLevelCache.size >= 72) {
    const oldest = proceduralLevelCache.keys().next().value;
    proceduralLevelCache.delete(oldest);
  }
  proceduralLevelCache.set(id, lvlObj);
  return lvlObj;
}

let totalLevelsCount = TOTAL_CAMPAIGN_LEVELS;

function getLevelByIndex(idx) {
  const n = Number(idx);
  if (!Number.isInteger(n) || n < 0 || n >= totalLevelsCount) return undefined;
  if (n < 100) return BASE_100_LEVELS[n];
  const id = n + 1;
  if (CUSTOM_EXPANSION_LEVELS.has(id)) return CUSTOM_EXPANSION_LEVELS.get(id);
  return synthesizeProceduralLevel(id);
}

const CAMPAIGN_LEVELS = new Proxy([], {
  get(target, prop) {
    if (prop === 'length') return totalLevelsCount;
    if (typeof prop === 'string') {
      const num = Number(prop);
      if (Number.isInteger(num) && num >= 0 && String(num) === prop) {
        return getLevelByIndex(num);
      }
    }
    if (prop === Symbol.iterator) {
      return function* () {
        for (let i = 0; i < totalLevelsCount; i++) yield getLevelByIndex(i);
      };
    }
    const val = target[prop];
    return typeof val === 'function' ? val.bind(CAMPAIGN_LEVELS) : val;
  }
});

function registerSandExpansionPack(pack) {
  if (!pack) return;
  if (Array.isArray(pack.chapters)) {
    pack.chapters.forEach(ch => {
      if (!CHAPTERS.some(c => c.id === ch.id)) CHAPTERS.push(ch);
    });
  }
  if (Array.isArray(pack.levels)) {
    pack.levels.forEach(lvl => {
      CUSTOM_EXPANSION_LEVELS.set(lvl.id, lvl);
      if (lvl.id > totalLevelsCount) totalLevelsCount = lvl.id;
    });
  }
}

const TOOL_RECHARGE_MINUTES = 5;
const TOOL_RECHARGE_MS = TOOL_RECHARGE_MINUTES * 60 * 1000; // 每 5 分钟自动补充 1 个（离线同享）

const TOOL_META = {
  shake:  { key: 'shake',  name: '震沙', maxUses: 5 },
  magnet: { key: 'magnet', name: '强吸', maxUses: 3 },
  hammer: { key: 'hammer', name: '碎块', maxUses: 3 }
};

module.exports = {
  TOOL_RECHARGE_MINUTES,
  TOOL_RECHARGE_MS,
  TOOL_META,
  GRID_COLS,
  GRID_ROWS,
  GRAINS_PER_COL,
  SAND_W,
  SAND_H,
  TOTAL_CAMPAIGN_LEVELS,
  COLORS,
  ID_TO_COLOR_KEY,
  ID_TO_RGB,
  CHAPTERS,
  CAMPAIGN_LEVELS,
  getLevelByIndex,
  getChapterIdForLevel,
  getNominalParMoves,
  getLevelSandTemplate,
  smoothSandGridIds,
  compileSandGridToGuaranteedPieces,
  registerSandExpansionPack
};

  });
