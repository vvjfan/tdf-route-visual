export type StageType = 'flat' | 'hilly' | 'mountain' | 'itt' | 'ttt';

export type ClimbCategory = 'HC' | '1' | '2' | '3' | '4';

export type TourYear = 2026 | 2027;

export interface Climb {
  name: string;
  category: ClimbCategory;
  kmMarker: number;
  altitudeM: number;
  lengthKm: number;
  avgGradientPct: number;
  maxGradientPct?: number;
  isSummitFinish?: boolean;
  lonLat: [number, number];
}

export interface ElevationPoint {
  km: number;
  altitudeM: number;
  gradientPct: number;
}

export interface RestDay {
  id: 'rest-1' | 'rest-2' | 'rest-3';
  afterStage: number;
  dateIso: string;
  dateLabel: string;
  location: string;
  region: string;
  note: string;
}

export interface Stage {
  number: number;
  dateIso: string;
  dateLabel: string;
  startTown: string;
  finishTown: string;
  region: string;
  distanceKm: number;
  type: StageType;
  elevationGainM: number;
  startAltitudeM: number;
  finishAltitudeM: number;
  isSummitFinish: boolean;
  startTimeCest: string;
  finishTimeCest: string;
  headline: string;
  summary: string;
  tacticalNote: string;
  waypoints: [number, number][]; // [lon, lat][]
  climbs: Climb[];
}

export interface TourMetadata {
  edition: string;
  editionNumber: number;
  year: TourYear;
  title: string;
  brandShort: string;
  routeLabel: string;
  datesLabel: string;
  datesCompact: string;
  latSpanLabel: string;
  geoDefaultLabel: string;
  heroLine1: string;
  heroLine2: string;
  heroBody: string;
  preloaderEyebrow: string;
  preloaderAccent: string;
  overviewTitle: string;
  documentTitle: string;
  documentDescription: string;
  totalStages: number;
  totalRestDays: number;
  totalDistanceKm: number;
  totalElevationGainM: number;
  maxStageGainM: number;
  maxStageAltitudeM: number;
}

export interface OverviewCameraConfig {
  desktop: { center: [number, number]; zoom: number; pitch: number; bearing: number };
  narrow: { center: [number, number]; zoom: number; pitch: number; bearing: number };
}

export interface FallbackMapBounds {
  lonMin: number;
  lonMax: number;
  latMin: number;
  latMax: number;
}

export interface TourEdition {
  year: TourYear;
  metadata: TourMetadata;
  stages: Stage[];
  restDays: RestDay[];
  stageRoutes: Record<string, [number, number][]>;
  overviewCamera: OverviewCameraConfig;
  fallbackBounds: FallbackMapBounds;
  preloaderPath: string;
  preloaderPeakDot: [number, number];
}

const profileCache = new Map<string, ElevationPoint[]>();

/**
 * Generates a smooth, deterministic 56-point 2D elevation profile using
 * piecewise valley-to-summit interpolation anchored at the stage's true
 * start/finish altitudes and every categorized climb.
 */
export function buildElevationProfile(stage: Stage): ElevationPoint[] {
  const cacheKey = `${stage.dateIso}-${stage.number}`;
  const cached = profileCache.get(cacheKey);
  if (cached) return cached;

  const samples = 56;
  const dist = stage.distanceKm;

  // Build sorted key anchor nodes: [km, altitude]
  const anchors: { km: number; alt: number; isPeak?: boolean }[] = [
    { km: 0, alt: stage.startAltitudeM },
  ];

  const sortedClimbs = [...stage.climbs].sort((a, b) => a.kmMarker - b.kmMarker);
  for (let cIdx = 0; cIdx < sortedClimbs.length; cIdx++) {
    const climb = sortedClimbs[cIdx];
    const baseEst = Math.max(
      18,
      Math.round(climb.altitudeM - climb.lengthKm * 10 * climb.avgGradientPct),
    );
    const footKm = Math.max(0.5, climb.kmMarker - climb.lengthKm);

    // Add climb foot valley anchor if there is room after previous anchor
    const prevAnchor = anchors[anchors.length - 1];
    if (footKm - prevAnchor.km > 2.5) {
      anchors.push({ km: footKm, alt: baseEst });
    }

    anchors.push({ km: climb.kmMarker, alt: climb.altitudeM, isPeak: true });

    // Add descent valley after non-summit climbs if space remains before next climb or finish
    const nextKm =
      cIdx < sortedClimbs.length - 1
        ? Math.max(
            climb.kmMarker + 1,
            sortedClimbs[cIdx + 1].kmMarker - sortedClimbs[cIdx + 1].lengthKm,
          )
        : dist;

    if (!climb.isSummitFinish && nextKm - climb.kmMarker > 4.0) {
      const descKm =
        climb.kmMarker +
        Math.min((nextKm - climb.kmMarker) * 0.45, Math.max(4, climb.lengthKm * 0.85));
      const valleyAlt = Math.max(
        25,
        Math.round(
          Math.min(
            baseEst + 60,
            climb.altitudeM * 0.55 + stage.finishAltitudeM * 0.45,
          ),
        ),
      );
      anchors.push({ km: descKm, alt: valleyAlt });
    }
  }

  const lastAnchor = anchors[anchors.length - 1];
  if (Math.abs(lastAnchor.km - dist) > 0.6) {
    anchors.push({ km: dist, alt: stage.finishAltitudeM });
  } else {
    lastAnchor.km = dist;
    lastAnchor.alt = stage.finishAltitudeM;
  }

  const interpolateAnchor = (km: number): number => {
    if (km <= anchors[0].km) return anchors[0].alt;
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i];
      const b = anchors[i + 1];
      if (km >= a.km && km <= b.km) {
        const span = Math.max(0.01, b.km - a.km);
        const u = (km - a.km) / span;
        // Smoothstep S-curve for natural road grade transitions
        const s = u * u * (3 - 2 * u);
        return a.alt + (b.alt - a.alt) * s;
      }
    }
    return anchors[anchors.length - 1].alt;
  };

  const rawAlts: number[] = [];
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    const km = t * dist;
    let alt = interpolateAnchor(km);

    // Subtle organic road undulation only on flat/hilly stretches without climbs
    if (stage.climbs.length <= 1) {
      const waveAmp = stage.type === 'flat' ? 28 : stage.type === 'hilly' ? 75 : 18;
      const envelope = Math.sin(t * Math.PI);
      const ripple =
        Math.sin(t * Math.PI * 5 + stage.number) * 0.55 +
        Math.cos(t * Math.PI * 10 + stage.number * 1.7) * 0.3;
      alt += ripple * waveAmp * envelope;
    }

    rawAlts.push(Math.max(8, alt));
  }

  rawAlts[0] = stage.startAltitudeM;
  rawAlts[samples - 1] = stage.finishAltitudeM;

  const smoothed = rawAlts.map((val, idx) => {
    if (idx === 0 || idx === samples - 1) return val;
    return rawAlts[idx - 1] * 0.12 + val * 0.76 + rawAlts[idx + 1] * 0.12;
  });

  const points: ElevationPoint[] = smoothed.map((altitudeM, idx) => {
    const km = (idx / (samples - 1)) * dist;
    let gradientPct = 0;
    if (idx > 0) {
      const dKm = dist / (samples - 1);
      const dAlt = altitudeM - smoothed[idx - 1];
      gradientPct = Math.max(-13.5, Math.min(16.5, (dAlt / (dKm * 1000)) * 100));
    }
    return {
      km: Number(km.toFixed(1)),
      altitudeM: Math.round(altitudeM),
      gradientPct: Number(gradientPct.toFixed(1)),
    };
  });

  profileCache.set(cacheKey, points);
  return points;
}

export function getStageTypeLabel(type: StageType): string {
  switch (type) {
    case 'mountain':
      return 'Mountain';
    case 'hilly':
      return 'Hilly';
    case 'flat':
      return 'Flat';
    case 'itt':
      return 'Time Trial';
    case 'ttt':
      return 'Team TT';
  }
}

export function getStageTypeAccent(type: StageType): {
  badgeBg: string;
  badgeText: string;
  dotColor: string;
} {
  switch (type) {
    case 'mountain':
      return {
        badgeBg: 'bg-[#D62828]/10 border-[#D62828]/30',
        badgeText: 'text-[#A81B1B]',
        dotColor: '#D62828',
      };
    case 'hilly':
      return {
        badgeBg: 'bg-[#FFD400]/30 border-[#8C6D00]/35',
        badgeText: 'text-[#5C4700]',
        dotColor: '#B88B00',
      };
    case 'flat':
      return {
        badgeBg: 'bg-[#1B7A43]/10 border-[#1B7A43]/30',
        badgeText: 'text-[#145D33]',
        dotColor: '#1B7A43',
      };
    case 'itt':
    case 'ttt':
      return {
        badgeBg: 'bg-[#1E4D8C]/10 border-[#1E4D8C]/30',
        badgeText: 'text-[#183E72]',
        dotColor: '#1E4D8C',
      };
  }
}

const sparklineCache = new WeakMap<
  ElevationPoint[],
  Map<string, { linePath: string; areaPath: string }>
>();

export function buildSparklineSvgPath(
  points: ElevationPoint[],
  width: number,
  height: number,
  maxRefAlt?: number,
): { linePath: string; areaPath: string } {
  if (points.length === 0) return { linePath: '', areaPath: '' };

  const cacheKey = `${width}:${height}:${maxRefAlt ?? ''}`;
  let byDims = sparklineCache.get(points);
  if (byDims) {
    const cached = byDims.get(cacheKey);
    if (cached) return cached;
  }

  let minAlt = 0;
  let maxAlt = Math.max(maxRefAlt ?? 0, 320);
  for (let i = 0; i < points.length; i++) {
    const alt = points[i].altitudeM;
    if (alt < minAlt) minAlt = alt;
    if (alt > maxAlt) maxAlt = alt;
  }
  const span = Math.max(200, maxAlt - minAlt);

  const wStr = width.toFixed(1);
  const hStr = height.toFixed(1);
  const denom = Math.max(1, points.length - 1);
  const parts: string[] = new Array(points.length);

  for (let idx = 0; idx < points.length; idx++) {
    const x = points.length === 1 ? 0 : (idx / denom) * width;
    const norm = (points[idx].altitudeM - minAlt) / span;
    const y = height - 2 - norm * (height - 5);
    parts[idx] = `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }

  const linePath = parts.join(' ');
  const areaPath = `${linePath} L${wStr},${hStr} L0,${hStr} Z`;
  const result = { linePath, areaPath };

  if (!byDims) {
    byDims = new Map();
    sparklineCache.set(points, byDims);
  }
  byDims.set(cacheKey, result);
  return result;
}

const stageMaxAltitudeCache = new WeakMap<Stage, number>();

export function getStageMaxAltitudeM(stage: Stage): number {
  const cached = stageMaxAltitudeCache.get(stage);
  if (cached !== undefined) return cached;

  let maxAlt = Math.max(stage.startAltitudeM, stage.finishAltitudeM);
  for (let i = 0; i < stage.climbs.length; i++) {
    const alt = stage.climbs[i].altitudeM;
    if (alt > maxAlt) maxAlt = alt;
  }
  stageMaxAltitudeCache.set(stage, maxAlt);
  return maxAlt;
}
