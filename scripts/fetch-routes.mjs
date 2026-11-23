import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const STAGE_WAYPOINTS_2026 = {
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

const STAGE_WAYPOINTS_2027 = {
  1: [[-3.188, 55.953], [-2.807, 55.617], [-2.720, 55.599], [-2.785, 55.424], [-2.999, 55.151], [-2.941, 54.897]],
  2: [[-3.135, 54.601], [-3.047, 54.499], [-2.906, 54.380], [-2.801, 54.047], [-2.683, 54.018], [-2.572, 53.842], [-2.502, 53.639], [-2.996, 53.405]],
  3: [[-3.146, 52.660], [-3.379, 52.241], [-3.485, 52.043], [-3.486, 51.883], [-3.541, 51.708], [-3.452, 51.651], [-3.257, 51.663], [-3.226, 51.560], [-3.179, 51.481]],
  4: [[-1.622, 49.634], [-1.263, 49.671], [-1.469, 49.509], [-1.836, 49.662], [-1.904, 49.683], [-1.560, 49.653], [-1.617, 49.622]],
  5: [[-1.509, 48.554], [-2.044, 48.456], [-2.753, 48.178], [-2.548, 47.953], [-2.641, 47.838]],
  6: [[-2.760, 47.658], [-2.084, 47.652], [-1.376, 47.717], [-0.980, 47.560], [-0.556, 47.472]],
  7: [[1.335, 47.586], [1.456, 47.509], [1.542, 47.549], [1.517, 47.616]],
  8: [[2.396, 47.081], [3.159, 46.990], [3.933, 47.064], [3.970, 46.789], [4.254, 46.812], [4.365, 46.818], [4.436, 46.807]],
  9: [[5.026, 45.995], [5.489, 46.178], [5.635, 46.142], [5.736, 45.994], [5.782, 45.849], [5.758, 45.915]],
  10: [[6.129, 45.899], [6.191, 46.146], [6.409, 46.079], [6.484, 46.054], [6.631, 45.936], [6.647, 45.908], [6.631, 45.936]],
  11: [[6.578, 46.060], [6.476, 45.992], [6.403, 45.875], [6.420, 45.752], [6.479, 45.724], [6.575, 45.718], [6.597, 45.689], [6.529, 45.727], [6.512, 45.752], [6.539, 45.758]],
  12: [[5.918, 45.565], [5.646, 45.379], [5.590, 45.367], [5.320, 45.154], [5.051, 45.044], [4.892, 44.933]],
  13: [[4.390, 44.620], [4.228, 44.410], [4.081, 44.127], [3.999, 43.909], [4.090, 43.784], [3.877, 43.611]],
  14: [[3.877, 43.611], [3.497, 43.729], [3.510, 43.895], [3.606, 43.991], [3.575, 44.092], [3.593, 44.324], [3.550, 44.438], [3.495, 44.504]],
  15: [[2.575, 44.350], [2.433, 44.277], [2.342, 44.198], [2.158, 44.048], [1.951, 44.063], [2.084, 43.939], [2.148, 43.928]],
  16: [[1.444, 43.604], [1.390, 43.636], [1.345, 43.585], [1.448, 43.558], [1.436, 43.597]],
  17: [[1.326, 43.461], [0.724, 43.108], [0.385, 43.127], [0.072, 43.232], [-0.166, 43.443], [-0.371, 43.295]],
  18: [[-0.371, 43.295], [-0.263, 43.009], [-0.261, 42.961], [-0.002, 42.872], [0.146, 42.908], [0.228, 43.016], [0.295, 42.898], [0.323, 42.816], [0.236, 42.833]],
  19: [[-1.305, 43.384], [-1.236, 43.164], [-1.089, 43.059], [-1.024, 43.038], [-0.810, 42.996], [-0.755, 42.987], [-0.716, 43.095], [-0.507, 43.071], [-0.427, 42.988]],
  20: [[0.036, 43.469], [-0.263, 43.702], [-0.500, 43.890], [-0.211, 44.431], [-0.156, 44.894], [-0.244, 44.915]],
  21: [[2.036, 48.787], [2.120, 48.805], [2.337, 48.886], [2.308, 48.870]],
};

const WAYPOINTS_BY_YEAR = {
  2026: STAGE_WAYPOINTS_2026,
  2027: STAGE_WAYPOINTS_2027,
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

async function fetchOsrmRoute(waypoints, year, attempt = 1) {
  const coordStr = waypoints.map(([lon, lat]) => `${lon},${lat}`).join(';');
  const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': `TDF${year}-Cartographic-Atlas/1.0` },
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
      return fetchOsrmRoute(waypoints, year, attempt + 1);
    }
    console.warn(`Fallback interpolation for waypoints (${err.message})`);
    return null;
  }
}

async function fetchYear(year) {
  const stageWaypoints = WAYPOINTS_BY_YEAR[year];
  if (!stageWaypoints) {
    throw new Error(`Unsupported year: ${year}. Use 2026, 2027, or all.`);
  }
  const outPath = path.resolve(__dirname, `../src/data/stageRoutes${year}.json`);
  const result = {};

  console.log(`Fetching Tour de France ${year} routes...`);
  for (const [stageStr, waypoints] of Object.entries(stageWaypoints)) {
    const rawCoords = await fetchOsrmRoute(waypoints, year);
    const coords = rawCoords ?? waypoints;
    const simplified =
      coords.length > 24
        ? simplifyDouglasPeucker(coords, 0.00045)
        : coords;
    result[stageStr] = roundCoords(simplified);
    console.log(
      `[${year}] Stage ${stageStr.padStart(2, '0')}: ${rawCoords ? 'OSRM' : 'FALLBACK'} -> ${coords.length} pts -> ${result[stageStr].length} simplified`,
    );
    await new Promise((r) => setTimeout(r, 320));
  }

  await fs.writeFile(outPath, JSON.stringify(result), 'utf8');
  console.log(`Wrote ${outPath}`);
}

async function main() {
  const yearArg = process.argv.find((a) => a.startsWith('--year='))?.split('=')[1] ?? '2027';
  const years = yearArg === 'all' ? [2026, 2027] : [Number(yearArg)];

  for (const year of years) {
    await fetchYear(year);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
