import { buildElevationProfile, type Climb, type Stage, type TourEdition } from '../data/types';

export type RouteExportFormat = 'gpx' | 'tcx' | 'geojson';

export interface RouteTrackpoint {
  lon: number;
  lat: number;
  kmFromStageStart: number;
  kmInSegment: number;
  eleM: number;
  timeIso: string;
}

export interface StageSegmentPreview {
  startKm: number;
  endKm: number;
  distanceKm: number;
  elevationGainM: number;
  elevationLossM: number;
  minEleM: number;
  maxEleM: number;
  pointCount: number;
  coordinates: [number, number][];
  climbsInSegment: Climb[];
}

export interface StageSegmentData {
  startKm: number;
  endKm: number;
  distanceKm: number;
  elevationGainM: number;
  elevationLossM: number;
  minEleM: number;
  maxEleM: number;
  totalDurationSec: number;
  coordinates: [number, number][];
  trackpoints: RouteTrackpoint[];
  climbsInSegment: Climb[];
}

interface StageGeometryIndex {
  coords: [number, number][];
  cumKm: Float64Array;
  totalGeoKm: number;
}

interface SegmentCoreResult {
  clampedStart: number;
  clampedEnd: number;
  startKm: number;
  endKm: number;
  distanceKm: number;
  elevationGainM: number;
  elevationLossM: number;
  minEleM: number;
  maxEleM: number;
  pointCount: number;
  coordinates: [number, number][];
  densifiedKms: Float64Array;
  smoothedEles: Float64Array;
  climbsInSegment: Climb[];
}

const geometryIndexCache = new WeakMap<[number, number][], StageGeometryIndex>();

function round1(val: number): number {
  const r = Math.round(val * 10) / 10;
  return r === 0 ? 0 : r;
}

function round3(val: number): number {
  const r = Math.round(val * 1000) / 1000;
  return r === 0 ? 0 : r;
}

function round5(val: number): number {
  const r = Math.round(val * 100000) / 100000;
  return r === 0 ? 0 : r;
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * toRad;
  const dLon = (b[0] - a[0]) * toRad;
  const lat1 = a[1] * toRad;
  const lat2 = b[1] * toRad;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function getGeometryIndex(coords: [number, number][]): StageGeometryIndex {
  const cached = geometryIndexCache.get(coords);
  if (cached) return cached;

  const n = coords.length;
  const cumKm = new Float64Array(n);
  for (let i = 1; i < n; i++) {
    cumKm[i] = cumKm[i - 1] + haversineKm(coords[i - 1], coords[i]);
  }
  const totalGeoKm = n > 0 ? cumKm[n - 1] : 0;
  const index: StageGeometryIndex = { coords, cumKm, totalGeoKm };
  geometryIndexCache.set(coords, index);
  return index;
}

function interpolateCoordAtKm(
  index: StageGeometryIndex,
  stageDistanceKm: number,
  targetKm: number,
): [number, number] {
  const { coords, cumKm, totalGeoKm } = index;
  const n = coords.length;
  if (n === 0) return [0, 0];
  if (n === 1 || targetKm <= 0) return coords[0];

  const lastIdx = n - 1;
  const useGeo = totalGeoKm > 0;
  const kmScale = useGeo ? stageDistanceKm / totalGeoKm : stageDistanceKm / lastIdx;
  const getKm = (idx: number): number => (useGeo ? cumKm[idx] * kmScale : idx * kmScale);

  if (targetKm >= getKm(lastIdx)) return coords[lastIdx];

  let lo = 0;
  let hi = lastIdx - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (getKm(mid) <= targetKm) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }

  const k0 = getKm(lo);
  const k1 = getKm(lo + 1);
  const span = Math.max(1e-6, k1 - k0);
  const t = Math.max(0, Math.min(1, (targetKm - k0) / span));
  return [
    coords[lo][0] + (coords[lo + 1][0] - coords[lo][0]) * t,
    coords[lo][1] + (coords[lo + 1][1] - coords[lo][1]) * t,
  ];
}

function computeStageSegmentCore(
  edition: TourEdition,
  stage: Stage,
  startKm: number,
  endKm: number,
): SegmentCoreResult {
  const routed = edition.stageRoutes[String(stage.number)];
  const rawCoords = routed && routed.length >= 2 ? routed : stage.waypoints;
  const index = getGeometryIndex(rawCoords);

  const clampedStart = Math.max(0, Math.min(stage.distanceKm - 0.5, startKm));
  const clampedEnd = Math.max(
    Math.min(stage.distanceKm, clampedStart + 0.5),
    Math.min(stage.distanceKm, endKm),
  );

  const n = rawCoords.length;
  if (n === 0) {
    return {
      clampedStart,
      clampedEnd,
      startKm: round1(clampedStart),
      endKm: round1(clampedEnd),
      distanceKm: round1(clampedEnd - clampedStart),
      elevationGainM: 0,
      elevationLossM: 0,
      minEleM: 0,
      maxEleM: 0,
      pointCount: 0,
      coordinates: [],
      densifiedKms: new Float64Array(0),
      smoothedEles: new Float64Array(0),
      climbsInSegment: [],
    };
  }

  const useGeo = index.totalGeoKm > 0;
  const kmScale = useGeo
    ? stage.distanceKm / index.totalGeoKm
    : stage.distanceKm / Math.max(1, n - 1);
  const getKm = (idx: number): number =>
    useGeo ? index.cumKm[idx] * kmScale : idx * kmScale;

  const startCoord = interpolateCoordAtKm(index, stage.distanceKm, clampedStart);
  const endCoord = interpolateCoordAtKm(index, stage.distanceKm, clampedEnd);

  const startThreshold = clampedStart + 0.01;
  const endThreshold = clampedEnd - 0.01;

  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (getKm(mid) <= startThreshold) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  const firstInterior = lo;

  lo = firstInterior;
  hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (getKm(mid) < endThreshold) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  const endInterior = Math.max(firstInterior, lo);

  const interiorCount = endInterior - firstInterior;
  const slicedLen = interiorCount + 2;
  const slicedLons = new Float64Array(slicedLen);
  const slicedLats = new Float64Array(slicedLen);
  const slicedKms = new Float64Array(slicedLen);

  slicedLons[0] = startCoord[0];
  slicedLats[0] = startCoord[1];
  slicedKms[0] = clampedStart;

  for (let i = 0; i < interiorCount; i++) {
    const vIdx = firstInterior + i;
    const c = rawCoords[vIdx];
    slicedLons[i + 1] = c[0];
    slicedLats[i + 1] = c[1];
    slicedKms[i + 1] = getKm(vIdx);
  }

  slicedLons[slicedLen - 1] = endCoord[0];
  slicedLats[slicedLen - 1] = endCoord[1];
  slicedKms[slicedLen - 1] = clampedEnd;

  // Subdivide spans > 0.35 km so smart trainers & bike computers get smooth elevation steps
  let totalPts = 1;
  for (let i = 0; i < slicedLen - 1; i++) {
    const spanKm = slicedKms[i + 1] - slicedKms[i];
    totalPts += spanKm > 0.35 ? Math.ceil(spanKm / 0.3) : 1;
  }

  const densifiedLons = new Float64Array(totalPts);
  const densifiedLats = new Float64Array(totalPts);
  const densifiedKms = new Float64Array(totalPts);

  densifiedLons[0] = slicedLons[0];
  densifiedLats[0] = slicedLats[0];
  densifiedKms[0] = slicedKms[0];

  let writeIdx = 1;
  for (let i = 0; i < slicedLen - 1; i++) {
    const lonA = slicedLons[i];
    const latA = slicedLats[i];
    const kmA = slicedKms[i];
    const lonB = slicedLons[i + 1];
    const latB = slicedLats[i + 1];
    const kmB = slicedKms[i + 1];
    const spanKm = kmB - kmA;

    if (spanKm > 0.35) {
      const steps = Math.ceil(spanKm / 0.3);
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        densifiedLons[writeIdx] = lonA + (lonB - lonA) * t;
        densifiedLats[writeIdx] = latA + (latB - latA) * t;
        densifiedKms[writeIdx] = kmA + spanKm * t;
        writeIdx++;
      }
    }

    densifiedLons[writeIdx] = lonB;
    densifiedLats[writeIdx] = latB;
    densifiedKms[writeIdx] = kmB;
    writeIdx++;
  }

  // Two-pointer O(N + M) elevation profile interpolation
  const profile = buildElevationProfile(stage);
  const profLen = profile.length;
  const rawEles = new Float64Array(totalPts);

  if (profLen === 1) {
    rawEles.fill(profile[0].altitudeM);
  } else if (profLen > 1) {
    let pIdx = 0;
    const lastProfIdx = profLen - 1;
    const firstProfKm = profile[0].km;
    const lastProfKm = profile[lastProfIdx].km;

    for (let i = 0; i < totalPts; i++) {
      const km = densifiedKms[i];
      if (km <= firstProfKm) {
        rawEles[i] = profile[0].altitudeM;
        continue;
      }
      if (km >= lastProfKm) {
        rawEles[i] = profile[lastProfIdx].altitudeM;
        continue;
      }
      while (pIdx < lastProfIdx - 1 && profile[pIdx + 1].km < km) {
        pIdx++;
      }
      const a = profile[pIdx];
      const b = profile[pIdx + 1];
      const span = Math.max(0.0001, b.km - a.km);
      const t = Math.max(0, Math.min(1, (km - a.km) / span));
      rawEles[i] = a.altitudeM + (b.altitudeM - a.altitudeM) * t;
    }
  }

  // Light 3-tap smoothing on interior points to avoid step artifacts in virtual cycling apps
  const smoothedEles = new Float64Array(totalPts);
  smoothedEles[0] = rawEles[0];
  if (totalPts > 1) {
    smoothedEles[totalPts - 1] = rawEles[totalPts - 1];
  }
  for (let i = 1; i < totalPts - 1; i++) {
    smoothedEles[i] = rawEles[i - 1] * 0.2 + rawEles[i] * 0.6 + rawEles[i + 1] * 0.2;
  }

  const coordinates: [number, number][] = new Array(totalPts);
  let elevationGainM = 0;
  let elevationLossM = 0;
  let minEleM = Infinity;
  let maxEleM = -Infinity;

  for (let i = 0; i < totalPts; i++) {
    const eleM = round1(smoothedEles[i]);
    if (eleM < minEleM) minEleM = eleM;
    if (eleM > maxEleM) maxEleM = eleM;

    if (i > 0) {
      const dEle = smoothedEles[i] - smoothedEles[i - 1];
      if (dEle > 0) elevationGainM += dEle;
      else elevationLossM += -dEle;
    }

    coordinates[i] = [round5(densifiedLons[i]), round5(densifiedLats[i])];
  }

  const climbsInSegment = stage.climbs.filter(
    (c) => c.kmMarker >= clampedStart - 0.3 && c.kmMarker <= clampedEnd + 0.3,
  );

  return {
    clampedStart,
    clampedEnd,
    startKm: round1(clampedStart),
    endKm: round1(clampedEnd),
    distanceKm: round1(clampedEnd - clampedStart),
    elevationGainM: Math.round(elevationGainM),
    elevationLossM: Math.round(elevationLossM),
    minEleM: Math.round(minEleM),
    maxEleM: Math.round(maxEleM),
    pointCount: totalPts,
    coordinates,
    densifiedKms,
    smoothedEles,
    climbsInSegment,
  };
}

/**
 * Lightweight preview slice for interactive sliders & 3D map highlighting,
 * with zero Date/toISOString allocations.
 */
export function extractStageSegmentPreview(
  edition: TourEdition,
  stage: Stage,
  startKm: number,
  endKm: number,
): StageSegmentPreview {
  const core = computeStageSegmentCore(edition, stage, startKm, endKm);
  return {
    startKm: core.startKm,
    endKm: core.endKm,
    distanceKm: core.distanceKm,
    elevationGainM: core.elevationGainM,
    elevationLossM: core.elevationLossM,
    minEleM: core.minEleM,
    maxEleM: core.maxEleM,
    pointCount: core.pointCount,
    coordinates: core.coordinates,
    climbsInSegment: core.climbsInSegment,
  };
}

/**
 * Slices a Tour de France stage's road-snapped polyline to `[startKm, endKm]`,
 * densifies long gaps for smooth smart-trainer grades, interpolates smooth altitudes,
 * and computes monotonic grade-adjusted UTC timestamps.
 */
export function extractStageSegment(
  edition: TourEdition,
  stage: Stage,
  startKm: number,
  endKm: number,
): StageSegmentData {
  const core = computeStageSegmentCore(edition, stage, startKm, endKm);
  const totalPts = core.pointCount;

  const stageStartMs = new Date(`${stage.dateIso}T${stage.startTimeCest}:00+02:00`).getTime();
  let currentMs = stageStartMs + Math.round((core.clampedStart / 38) * 3600 * 1000);
  const firstMs = currentMs;

  const trackpoints: RouteTrackpoint[] = new Array(totalPts);
  for (let i = 0; i < totalPts; i++) {
    const km = core.densifiedKms[i];
    if (i > 0) {
      const dKm = Math.max(0.001, km - core.densifiedKms[i - 1]);
      const dEle = core.smoothedEles[i] - core.smoothedEles[i - 1];
      const gradPct = (dEle / (dKm * 1000)) * 100;
      const speedKmh = Math.max(11, Math.min(56, 38 - gradPct * 2.1));
      const dtMs = Math.max(1000, Math.round((dKm / speedKmh) * 3600 * 1000));
      currentMs += dtMs;
    }

    trackpoints[i] = {
      lon: core.coordinates[i][0],
      lat: core.coordinates[i][1],
      kmFromStageStart: round3(km),
      kmInSegment: round3(km - core.clampedStart),
      eleM: round1(core.smoothedEles[i]),
      timeIso: `${new Date(currentMs).toISOString().slice(0, 19)}Z`,
    };
  }

  const totalDurationSec =
    totalPts > 0
      ? Math.max(1, Math.floor(currentMs / 1000) - Math.floor(firstMs / 1000))
      : 1;

  return {
    startKm: core.startKm,
    endKm: core.endKm,
    distanceKm: core.distanceKm,
    elevationGainM: core.elevationGainM,
    elevationLossM: core.elevationLossM,
    minEleM: core.minEleM,
    maxEleM: core.maxEleM,
    totalDurationSec,
    coordinates: core.coordinates,
    trackpoints,
    climbsInSegment: core.climbsInSegment,
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function slugify(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function buildGpxXml(
  edition: TourEdition,
  stage: Stage,
  segment: StageSegmentData,
  segmentLabel: string,
): string {
  const title = `TDF ${edition.year} Stage ${stage.number}: ${segmentLabel}`;
  const desc = `${stage.startTown} to ${stage.finishTown} | ${segment.distanceKm} km | ${segment.elevationGainM} m D+`;
  const startTime = segment.trackpoints[0]?.timeIso ?? `${stage.dateIso}T12:00:00Z`;

  const wpts = segment.climbsInSegment
    .map((c) => {
      const cat = c.category === 'HC' ? 'HC' : `Cat ${c.category}`;
      return [
        `  <wpt lat="${c.lonLat[1].toFixed(5)}" lon="${c.lonLat[0].toFixed(5)}">`,
        `    <ele>${c.altitudeM}</ele>`,
        `    <name>${escapeXml(`${c.name} (${cat})`)}</name>`,
        `    <desc>${escapeXml(`${c.lengthKm} km @ ${c.avgGradientPct}%`)}</desc>`,
        `    <sym>Summit</sym>`,
        `  </wpt>`,
      ].join('\n');
    })
    .join('\n');

  const trkpts = segment.trackpoints
    .map(
      (tp) =>
        `      <trkpt lat="${tp.lat.toFixed(5)}" lon="${tp.lon.toFixed(5)}"><ele>${tp.eleM.toFixed(1)}</ele><time>${tp.timeIso}</time></trkpt>`,
    )
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<gpx version="1.1" creator="Tour de France ${edition.year} Cartographic Atlas" xmlns="http://www.topografix.com/GPX/1/1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">`,
    '  <metadata>',
    `    <name>${escapeXml(title)}</name>`,
    `    <desc>${escapeXml(desc)}</desc>`,
    `    <time>${startTime}</time>`,
    '  </metadata>',
    wpts,
    '  <trk>',
    `    <name>${escapeXml(title)}</name>`,
    '    <type>cycling</type>',
    '    <trkseg>',
    trkpts,
    '    </trkseg>',
    '  </trk>',
    '</gpx>',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildTcxXml(
  edition: TourEdition,
  stage: Stage,
  segment: StageSegmentData,
  segmentLabel: string,
): string {
  const shortYear = String(edition.year).slice(2);
  const courseName = `TDF${shortYear} S${String(stage.number).padStart(2, '0')} ${segmentLabel}`.slice(0, 48);
  const first = segment.trackpoints[0];
  const last = segment.trackpoints[segment.trackpoints.length - 1];
  const distanceMeters = (segment.distanceKm * 1000).toFixed(1);

  const trackpointsXml = segment.trackpoints
    .map((tp) => {
      const distM = (tp.kmInSegment * 1000).toFixed(1);
      return [
        '          <Trackpoint>',
        `            <Time>${tp.timeIso}</Time>`,
        '            <Position>',
        `              <LatitudeDegrees>${tp.lat.toFixed(5)}</LatitudeDegrees>`,
        `              <LongitudeDegrees>${tp.lon.toFixed(5)}</LongitudeDegrees>`,
        '            </Position>',
        `            <AltitudeMeters>${tp.eleM.toFixed(1)}</AltitudeMeters>`,
        `            <DistanceMeters>${distM}</DistanceMeters>`,
        '          </Trackpoint>',
      ].join('\n');
    })
    .join('\n');

  const coursePointsXml = segment.climbsInSegment
    .map((c) => {
      const approxTp =
        segment.trackpoints.reduce((best, tp) =>
          Math.abs(tp.kmFromStageStart - c.kmMarker) <
          Math.abs(best.kmFromStageStart - c.kmMarker)
            ? tp
            : best,
        ) ?? last;
      return [
        '        <CoursePoint>',
        `          <Name>${escapeXml(c.name.slice(0, 15))}</Name>`,
        `          <Time>${approxTp.timeIso}</Time>`,
        '          <Position>',
        `            <LatitudeDegrees>${c.lonLat[1].toFixed(5)}</LatitudeDegrees>`,
        `            <LongitudeDegrees>${c.lonLat[0].toFixed(5)}</LongitudeDegrees>`,
        '          </Position>',
        '          <PointType>Summit</PointType>',
        `          <Notes>${escapeXml(`${c.name} (${c.category}) · ${c.altitudeM}m`)}</Notes>`,
        '        </CoursePoint>',
      ].join('\n');
    })
    .join('\n');

  const finishCoursePoint = [
    '        <CoursePoint>',
    '          <Name>Finish</Name>',
    `          <Time>${last.timeIso}</Time>`,
    '          <Position>',
    `            <LatitudeDegrees>${last.lat.toFixed(5)}</LatitudeDegrees>`,
    `            <LongitudeDegrees>${last.lon.toFixed(5)}</LongitudeDegrees>`,
    '          </Position>',
    '          <PointType>Generic</PointType>',
    `          <Notes>${escapeXml(`${stage.finishTown} · ${segment.distanceKm} km`)}</Notes>`,
    '        </CoursePoint>',
  ].join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2 http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2/TrainingCenterDatabasev2.xsd">',
    '  <Courses>',
    '    <Course>',
    `      <Name>${escapeXml(courseName)}</Name>`,
    '      <Lap>',
    `        <TotalTimeSeconds>${segment.totalDurationSec}</TotalTimeSeconds>`,
    `        <DistanceMeters>${distanceMeters}</DistanceMeters>`,
    '        <BeginPosition>',
    `          <LatitudeDegrees>${first.lat.toFixed(5)}</LatitudeDegrees>`,
    `          <LongitudeDegrees>${first.lon.toFixed(5)}</LongitudeDegrees>`,
    '        </BeginPosition>',
    '        <EndPosition>',
    `          <LatitudeDegrees>${last.lat.toFixed(5)}</LatitudeDegrees>`,
    `          <LongitudeDegrees>${last.lon.toFixed(5)}</LongitudeDegrees>`,
    '        </EndPosition>',
    '        <Intensity>Active</Intensity>',
    '      </Lap>',
    '      <Track>',
    trackpointsXml,
    '      </Track>',
    coursePointsXml,
    finishCoursePoint,
    '    </Course>',
    '  </Courses>',
    '</TrainingCenterDatabase>',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildRouteGeoJson(
  edition: TourEdition,
  stage: Stage,
  segment: StageSegmentData,
  segmentLabel: string,
): string {
  const features: GeoJSON.Feature[] = [
    {
      type: 'Feature',
      properties: {
        name: `Tour de France ${edition.year} Stage ${stage.number}: ${segmentLabel}`,
        edition: edition.year,
        stage: stage.number,
        startTown: stage.startTown,
        finishTown: stage.finishTown,
        startKm: segment.startKm,
        endKm: segment.endKm,
        distanceKm: segment.distanceKm,
        elevationGainM: segment.elevationGainM,
      },
      geometry: {
        type: 'LineString',
        coordinates: segment.trackpoints.map((tp) => [tp.lon, tp.lat, tp.eleM]),
      },
    },
    ...segment.climbsInSegment.map(
      (climb): GeoJSON.Feature => ({
        type: 'Feature',
        properties: {
          name: climb.name,
          category: climb.category,
          altitudeM: climb.altitudeM,
          kmMarker: climb.kmMarker,
          lengthKm: climb.lengthKm,
          avgGradientPct: climb.avgGradientPct,
        },
        geometry: {
          type: 'Point',
          coordinates: [climb.lonLat[0], climb.lonLat[1], climb.altitudeM],
        },
      }),
    ),
  ];

  return JSON.stringify(
    {
      type: 'FeatureCollection',
      features,
    },
    null,
    2,
  );
}

export const buildGeoJson = buildRouteGeoJson;

export function downloadStageRoute(
  edition: TourEdition,
  stage: Stage,
  format: RouteExportFormat,
  startKm = 0,
  endKm = stage.distanceKm,
  segmentLabel?: string,
  segmentSlugSource?: string,
): string {
  const segment = extractStageSegment(edition, stage, startKm, endKm);
  const isFull = startKm <= 0.15 && endKm >= stage.distanceKm - 0.15;
  const label =
    segmentLabel ??
    (isFull ? 'Full Stage' : `${segment.startKm.toFixed(0)}–${segment.endKm.toFixed(0)} km`);

  const stagePart = `tdf-${edition.year}-stage-${String(stage.number).padStart(2, '0')}`;
  const slugBase = segmentSlugSource ?? segmentLabel;
  const slugged = slugBase ? slugify(slugBase).slice(0, 40) : '';
  const segmentSlug = isFull
    ? 'full'
    : slugged || `km${Math.round(segment.startKm)}-${Math.round(segment.endKm)}`;

  const filename = `${stagePart}-${segmentSlug}.${format}`;

  let content: string;
  let mimeType: string;

  if (format === 'gpx') {
    content = buildGpxXml(edition, stage, segment, label);
    mimeType = 'application/gpx+xml;charset=utf-8';
  } else if (format === 'tcx') {
    content = buildTcxXml(edition, stage, segment, label);
    mimeType = 'application/vnd.garmin.tcx+xml;charset=utf-8';
  } else {
    content = buildRouteGeoJson(edition, stage, segment, label);
    mimeType = 'application/geo+json;charset=utf-8';
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return filename;
}
