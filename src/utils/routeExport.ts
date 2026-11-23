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

function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * toRad;
  const dLon = (b[0] - a[0]) * toRad;
  const lat1 = a[1] * toRad;
  const lat2 = b[1] * toRad;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function interpolateElevationAtKm(
  profile: { km: number; altitudeM: number }[],
  km: number,
): number {
  if (profile.length === 0) return 0;
  if (km <= profile[0].km) return profile[0].altitudeM;
  if (km >= profile[profile.length - 1].km) return profile[profile.length - 1].altitudeM;

  for (let i = 0; i < profile.length - 1; i++) {
    const a = profile[i];
    const b = profile[i + 1];
    if (km >= a.km && km <= b.km) {
      const span = Math.max(0.0001, b.km - a.km);
      const t = (km - a.km) / span;
      return a.altitudeM + (b.altitudeM - a.altitudeM) * t;
    }
  }
  return profile[profile.length - 1].altitudeM;
}

function interpolateCoordAtKm(
  coords: [number, number][],
  kmVertices: number[],
  targetKm: number,
): [number, number] {
  if (targetKm <= kmVertices[0]) return coords[0];
  const lastIdx = coords.length - 1;
  if (targetKm >= kmVertices[lastIdx]) return coords[lastIdx];

  for (let i = 0; i < lastIdx; i++) {
    const k0 = kmVertices[i];
    const k1 = kmVertices[i + 1];
    if (targetKm >= k0 && targetKm <= k1) {
      const span = Math.max(1e-6, k1 - k0);
      const t = (targetKm - k0) / span;
      return [
        coords[i][0] + (coords[i + 1][0] - coords[i][0]) * t,
        coords[i][1] + (coords[i + 1][1] - coords[i][1]) * t,
      ];
    }
  }
  return coords[lastIdx];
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
  const routed = edition.stageRoutes[String(stage.number)];
  const rawCoords = routed?.length >= 2 ? routed : stage.waypoints;

  const cumGeo: number[] = [0];
  for (let i = 1; i < rawCoords.length; i++) {
    cumGeo.push(cumGeo[i - 1] + haversineKm(rawCoords[i - 1], rawCoords[i]));
  }
  const totalGeo = cumGeo[cumGeo.length - 1];
  const kmVertices = rawCoords.map((_, idx) =>
    totalGeo > 0
      ? (cumGeo[idx] / totalGeo) * stage.distanceKm
      : (idx / Math.max(1, rawCoords.length - 1)) * stage.distanceKm,
  );

  const clampedStart = Math.max(0, Math.min(stage.distanceKm - 0.5, startKm));
  const clampedEnd = Math.max(
    Math.min(stage.distanceKm, clampedStart + 0.5),
    Math.min(stage.distanceKm, endKm),
  );

  const sliced: { coord: [number, number]; km: number }[] = [
    {
      coord: interpolateCoordAtKm(rawCoords, kmVertices, clampedStart),
      km: clampedStart,
    },
  ];

  for (let i = 0; i < rawCoords.length; i++) {
    const k = kmVertices[i];
    if (k > clampedStart + 0.01 && k < clampedEnd - 0.01) {
      sliced.push({ coord: rawCoords[i], km: k });
    }
  }

  sliced.push({
    coord: interpolateCoordAtKm(rawCoords, kmVertices, clampedEnd),
    km: clampedEnd,
  });

  // Subdivide spans > 0.35 km so smart trainers & bike computers get smooth elevation steps
  const densified: { coord: [number, number]; km: number }[] = [sliced[0]];
  for (let i = 0; i < sliced.length - 1; i++) {
    const a = sliced[i];
    const b = sliced[i + 1];
    const spanKm = b.km - a.km;
    if (spanKm > 0.35) {
      const steps = Math.ceil(spanKm / 0.3);
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        densified.push({
          coord: [
            a.coord[0] + (b.coord[0] - a.coord[0]) * t,
            a.coord[1] + (b.coord[1] - a.coord[1]) * t,
          ],
          km: a.km + spanKm * t,
        });
      }
    }
    densified.push(b);
  }

  const profile = buildElevationProfile(stage);
  const rawEles = densified.map((p) => interpolateElevationAtKm(profile, p.km));

  // Light 3-tap smoothing on interior points to avoid step artifacts in virtual cycling apps
  const smoothedEles = rawEles.map((val, idx) => {
    if (idx === 0 || idx === rawEles.length - 1) return val;
    return rawEles[idx - 1] * 0.2 + val * 0.6 + rawEles[idx + 1] * 0.2;
  });

  const stageStartMs = new Date(`${stage.dateIso}T${stage.startTimeCest}:00+02:00`).getTime();
  let currentMs = stageStartMs + Math.round((clampedStart / 38) * 3600 * 1000);

  let elevationGainM = 0;
  let elevationLossM = 0;
  let minEleM = Infinity;
  let maxEleM = -Infinity;

  const trackpoints: RouteTrackpoint[] = densified.map((pt, idx) => {
    const eleM = Number(smoothedEles[idx].toFixed(1));
    if (eleM < minEleM) minEleM = eleM;
    if (eleM > maxEleM) maxEleM = eleM;

    if (idx > 0) {
      const dKm = Math.max(0.001, pt.km - densified[idx - 1].km);
      const dEle = smoothedEles[idx] - smoothedEles[idx - 1];
      if (dEle > 0) elevationGainM += dEle;
      else elevationLossM += Math.abs(dEle);

      const gradPct = (dEle / (dKm * 1000)) * 100;
      const speedKmh = Math.max(11, Math.min(56, 38 - gradPct * 2.1));
      const dtMs = Math.max(1000, Math.round((dKm / speedKmh) * 3600 * 1000));
      currentMs += dtMs;
    }

    return {
      lon: Number(pt.coord[0].toFixed(5)),
      lat: Number(pt.coord[1].toFixed(5)),
      kmFromStageStart: Number(pt.km.toFixed(3)),
      kmInSegment: Number((pt.km - clampedStart).toFixed(3)),
      eleM,
      timeIso: new Date(currentMs).toISOString().replace(/\.\d{3}Z$/, 'Z'),
    };
  });

  const totalDurationSec = Math.max(
    1,
    Math.round(
      (new Date(trackpoints[trackpoints.length - 1].timeIso).getTime() -
        new Date(trackpoints[0].timeIso).getTime()) /
        1000,
    ),
  );

  const climbsInSegment = stage.climbs.filter(
    (c) => c.kmMarker >= clampedStart - 0.3 && c.kmMarker <= clampedEnd + 0.3,
  );

  return {
    startKm: Number(clampedStart.toFixed(1)),
    endKm: Number(clampedEnd.toFixed(1)),
    distanceKm: Number((clampedEnd - clampedStart).toFixed(1)),
    elevationGainM: Math.round(elevationGainM),
    elevationLossM: Math.round(elevationLossM),
    minEleM: Math.round(minEleM),
    maxEleM: Math.round(maxEleM),
    totalDurationSec,
    coordinates: trackpoints.map((p) => [p.lon, p.lat]),
    trackpoints,
    climbsInSegment,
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
