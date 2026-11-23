import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../src/data/stageRoutes2026.json');

const STAGE_WAYPOINTS = {
  1: [[2.196, 41.388], [2.178, 41.374], [2.156, 41.364], [2.152, 41.365]],
  2: [[1.245, 41.119], [1.805, 41.238], [1.918, 41.331], [2.165, 41.364]],
  3: [[2.288, 41.608], [2.255, 41.930], [2.190, 42.201], [1.992, 42.335], [2.094, 42.515], [2.074, 42.577]],
  4: [[2.351, 43.213], [2.218, 43.053], [1.833, 42.876], [1.384, 42.905], [1.608, 42.966]],
  5: [[0.385, 43.127], [0.506, 43.294], [0.072, 43.232], [-0.371, 43.295]],
  6: [[-0.371, 43.295], [-0.045, 43.094], [0.358, 42.905], [0.327, 42.942], [0.146, 42.908], [-0.002, 42.872], [-0.010, 42.733]],
  7: [[-0.593, 43.654], [-0.499, 43.890], [-0.249, 44.555], [-0.579, 44.838]],
  8: [[0.721, 45.184], [1.160, 45.066], [1.216, 44.890], [0.491, 44.794], [0.483, 44.851]],
  9: [[1.560, 45.167], [1.775, 45.268], [1.854, 45.479], [2.148, 45.536], [2.309, 45.548]],
  10: [[2.445, 44.926], [2.618, 45.140], [2.676, 45.107], [2.712, 45.052], [2.785, 45.060], [2.749, 45.084]],
  11: [[3.427, 46.128], [3.333, 46.565], [3.160, 46.990]],
  12: [[3.164, 46.864], [4.035, 46.996], [4.298, 46.951], [4.854, 46.781]],
  13: [[5.490, 47.092], [6.024, 47.238], [6.360, 47.352], [6.652, 47.584], [6.863, 47.638]],
  14: [[7.336, 47.751], [7.224, 47.992], [7.128, 47.978], [7.044, 47.943], [7.029, 47.925]],
  15: [[5.909, 46.747], [5.802, 46.310], [6.396, 46.239], [6.426, 46.029]],
  16: [[6.590, 46.402], [6.578, 46.365], [6.479, 46.371]],
  17: [[5.918, 45.565], [5.925, 45.463], [5.634, 45.458], [5.590, 45.367]],
  18: [[5.590, 45.367], [5.787, 44.903], [5.868, 44.835], [5.984, 44.692], [6.326, 44.684]],
  19: [[6.080, 44.559], [6.075, 44.615], [5.967, 45.009], [6.029, 45.056], [6.070, 45.092]],
  20: [[6.029, 45.056], [6.204, 45.228], [6.474, 45.218], [6.445, 45.203], [6.408, 45.064], [6.404, 45.035], [6.144, 45.085], [6.070, 45.092]],
  21: [[1.794, 48.865], [2.120, 48.805], [2.343, 48.887], [2.308, 48.870]],
};

function perpDistance(pt, lineStart, lineEnd) {
  const dx = lineEnd[0] - lineStart[0];
  const dy = lineEnd[1] - lineStart[1];
  const mag = dx * dx + dy * dy;
  if (mag === 0) {
    return Math.hypot(pt[0] - lineStart[0], pt[1] - lineStart[1]);
  }
  const u = Math.max(0, Math.min(1, ((pt[0] - lineStart[0]) * dx + (pt[1] - lineStart[1]) * dy) / mag));
  const px = lineStart[0] + u * dx;
  const py = lineStart[1] + u * dy;
  return Math.hypot(pt[0] - px, pt[1] - py);
}

function simplifyDouglasPeucker(points, epsilon) {
  if (points.length <= 2) return points;
  let maxDist = 0;
  let index = 0;
  const end = points.length - 1;
  for (let i = 1; i < end; i++) {
    const d = perpDistance(points[i], points[0], points[end]);
    if (d > maxDist) {
      index = i;
      maxDist = d;
    }
  }
  if (maxDist > epsilon) {
    const left = simplifyDouglasPeucker(points.slice(0, index + 1), epsilon);
    const right = simplifyDouglasPeucker(points.slice(index), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [points[0], points[end]];
}

function roundCoords(coords) {
  return coords.map(([lon, lat]) => [
    Number(lon.toFixed(5)),
    Number(lat.toFixed(5)),
  ]);
}

async function fetchOsrmRoute(waypoints, attempt = 1) {
  const coordStr = waypoints.map(([lon, lat]) => `${lon},${lat}`).join(';');
  const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'TDF2026-Cartographic-Atlas/1.0' },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes?.[0]?.geometry?.coordinates?.length) {
      throw new Error(`OSRM status ${data.code}`);
    }
    return data.routes[0].geometry.coordinates;
  } catch (err) {
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 800 * attempt));
      return fetchOsrmRoute(waypoints, attempt + 1);
    }
    console.warn(`Fallback interpolation for waypoints (${err.message})`);
    return null;
  }
}

async function main() {
  const result = {};
  for (const [stageStr, waypoints] of Object.entries(STAGE_WAYPOINTS)) {
    const rawCoords = await fetchOsrmRoute(waypoints);
    const coords = rawCoords ?? waypoints;
    const simplified =
      coords.length > 24
        ? simplifyDouglasPeucker(coords, 0.00045)
        : coords;
    result[stageStr] = roundCoords(simplified);
    console.log(
      `Stage ${stageStr.padStart(2, '0')}: ${rawCoords ? 'OSRM' : 'FALLBACK'} -> ${coords.length} pts -> ${result[stageStr].length} simplified`,
    );
    await new Promise((r) => setTimeout(r, 320));
  }

  await fs.writeFile(OUT_PATH, JSON.stringify(result), 'utf8');
  console.log(`Wrote ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
