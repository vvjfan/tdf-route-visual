import stageRoutes2026Json from './stageRoutes2026.json';
import stageRoutes2027Json from './stageRoutes2027.json';
import { REST_DAYS as REST_DAYS_2026, STAGES_2026, TOUR_METADATA as TOUR_METADATA_2026 } from './tdf2026';
import { REST_DAYS_2027, STAGES_2027, TOUR_METADATA_2027 } from './tdf2027';
import type { TourEdition, TourYear } from './types';

const EDITION_STORAGE_KEY = 'tdf-edition-year';

export const TOUR_YEARS: readonly TourYear[] = [2026, 2027];
export const DEFAULT_TOUR_YEAR: TourYear = 2027;

export const TOUR_EDITIONS: Record<TourYear, TourEdition> = {
  2026: {
    year: 2026,
    metadata: TOUR_METADATA_2026,
    stages: STAGES_2026,
    restDays: REST_DAYS_2026,
    stageRoutes: stageRoutes2026Json as unknown as Record<string, [number, number][]>,
    overviewCamera: {
      desktop: { center: [2.4, 45.7], zoom: 5.2, pitch: 32, bearing: -5 },
      narrow: { center: [2.2, 46.0], zoom: 4.55, pitch: 32, bearing: -5 },
    },
    fallbackBounds: {
      lonMin: -5.4,
      lonMax: 9.4,
      latMin: 40.4,
      latMax: 51.3,
    },
    preloaderPath:
      'M0,74 L32,70 L68,38 L92,56 L128,62 L166,18 L200,72 L248,66 L286,34 L318,68 L368,26 L414,20 L452,66 L488,24 L526,16 L556,4 L584,68 L600,70',
    preloaderPeakDot: [556, 4],
  },
  2027: {
    year: 2027,
    metadata: TOUR_METADATA_2027,
    stages: STAGES_2027,
    restDays: REST_DAYS_2027,
    stageRoutes: stageRoutes2027Json as unknown as Record<string, [number, number][]>,
    overviewCamera: {
      desktop: { center: [1.4, 49.3], zoom: 4.35, pitch: 30, bearing: -5 },
      narrow: { center: [1.3, 49.4], zoom: 3.85, pitch: 28, bearing: -4 },
    },
    fallbackBounds: {
      lonMin: -6.5,
      lonMax: 9.2,
      latMin: 41.8,
      latMax: 57.2,
    },
    preloaderPath:
      'M0,72 L34,64 L68,48 L104,48 L138,58 L170,62 L202,68 L232,76 L264,46 L296,34 L330,34 L364,18 L398,66 L432,68 L466,26 L494,54 L512,4 L542,22 L572,66 L600,72',
    preloaderPeakDot: [512, 4],
  },
};

function parseTourYearToken(raw: string | null | undefined): TourYear | null {
  if (raw === '2026') return 2026;
  if (raw === '2027') return 2027;
  return null;
}

export function detectInitialTourYear(): TourYear {
  if (typeof window === 'undefined') return DEFAULT_TOUR_YEAR;

  try {
    const queryYear = new URLSearchParams(window.location.search).get('year');
    const parsedQuery = parseTourYearToken(queryYear);
    if (parsedQuery) return parsedQuery;
  } catch {
    // Ignore malformed query string
  }

  try {
    const stored = localStorage.getItem(EDITION_STORAGE_KEY);
    const parsedStored = parseTourYearToken(stored);
    if (parsedStored) return parsedStored;
  } catch {
    // Ignore storage access errors
  }

  return DEFAULT_TOUR_YEAR;
}

export function persistTourYear(year: TourYear): void {
  try {
    localStorage.setItem(EDITION_STORAGE_KEY, String(year));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
