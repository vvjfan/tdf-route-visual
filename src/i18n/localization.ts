import {
  getStageTypeLabel,
  type ClimbCategory,
  type RestDay,
  type Stage,
  type StageType,
  type TourEdition,
  type TourMetadata,
  type TourYear,
} from '../data/types';
import type { Locale } from './messages';
import type { RestDayTranslation, StageTranslation } from './tdf2026Zh';

const METADATA_ZH_BY_YEAR: Partial<Record<TourYear, TourMetadata>> = {};
const REST_DAYS_ZH_BY_YEAR: Partial<
  Record<TourYear, Partial<Record<RestDay['id'], RestDayTranslation>>>
> = {};
const STAGES_ZH_BY_YEAR: Partial<Record<TourYear, Record<number, StageTranslation>>> = {};

const stageCache = new Map<string, Stage>();
const restDayCache = new Map<string, RestDay>();
const searchIndexCache = new WeakMap<
  Stage[],
  Map<string, { revision: number; index: Map<number, string> }>
>();

const zhLoadPromises: Partial<Record<TourYear, Promise<boolean>>> = {};
let allZhLoadPromise: Promise<boolean> | null = null;
let zhRevision = 0;
const zhListeners = new Set<() => void>();

function notifyZhLoaded(): void {
  zhRevision += 1;
  stageCache.clear();
  restDayCache.clear();
  for (const listener of zhListeners) {
    listener();
  }
}

export function getZhLoadedRevision(): number {
  return zhRevision;
}

export function subscribeZhLoaded(listener: () => void): () => void {
  zhListeners.add(listener);
  return () => {
    zhListeners.delete(listener);
  };
}

export function ensureZhLocaleLoaded(year: TourYear): Promise<boolean> {
  if (METADATA_ZH_BY_YEAR[year]) {
    return Promise.resolve(false);
  }

  const pending = zhLoadPromises[year];
  if (pending) return pending;

  const promise = (
    year === 2026
      ? import('./tdf2026Zh').then((mod) => {
          METADATA_ZH_BY_YEAR[2026] = mod.TOUR_METADATA_ZH;
          REST_DAYS_ZH_BY_YEAR[2026] = mod.REST_DAYS_ZH;
          STAGES_ZH_BY_YEAR[2026] = mod.STAGES_ZH;
        })
      : import('./tdf2027Zh').then((mod) => {
          METADATA_ZH_BY_YEAR[2027] = mod.TOUR_METADATA_2027_ZH;
          REST_DAYS_ZH_BY_YEAR[2027] = mod.REST_DAYS_2027_ZH;
          STAGES_ZH_BY_YEAR[2027] = mod.STAGES_2027_ZH;
        })
  )
    .then(() => {
      delete zhLoadPromises[year];
      notifyZhLoaded();
      return true;
    })
    .catch(() => {
      delete zhLoadPromises[year];
      return false;
    });

  zhLoadPromises[year] = promise;
  return promise;
}

export function ensureAllZhLoaded(): Promise<boolean> {
  if (METADATA_ZH_BY_YEAR[2026] && METADATA_ZH_BY_YEAR[2027]) {
    return Promise.resolve(false);
  }
  if (allZhLoadPromise) return allZhLoadPromise;

  allZhLoadPromise = Promise.all([
    ensureZhLocaleLoaded(2026),
    ensureZhLocaleLoaded(2027),
  ])
    .then(([loaded26, loaded27]) => loaded26 || loaded27)
    .finally(() => {
      allZhLoadPromise = null;
    });

  return allZhLoadPromise;
}

export function getLocalizedEditionMetadata(
  edition: TourEdition,
  locale: Locale,
): TourMetadata {
  if (locale === 'zh-CN') {
    return METADATA_ZH_BY_YEAR[edition.year] ?? edition.metadata;
  }
  return edition.metadata;
}

export function getLocalizedRestDay(
  year: TourYear,
  restDay: RestDay,
  locale: Locale,
): RestDay {
  if (locale !== 'zh-CN') return restDay;

  const cacheKey = `${year}:${locale}:${restDay.id}`;
  const cached = restDayCache.get(cacheKey);
  if (cached) return cached;

  const zh = REST_DAYS_ZH_BY_YEAR[year]?.[restDay.id];
  if (!zh) return restDay;

  const localized: RestDay = {
    ...restDay,
    dateLabel: zh.dateLabel,
    location: zh.location,
    region: zh.region,
    note: zh.note,
  };
  restDayCache.set(cacheKey, localized);
  return localized;
}

export function getLocalizedStage(
  year: TourYear,
  stage: Stage,
  locale: Locale,
): Stage {
  if (locale !== 'zh-CN') return stage;

  const cacheKey = `${year}:${locale}:${stage.number}`;
  const cached = stageCache.get(cacheKey);
  if (cached) return cached;

  const zh = STAGES_ZH_BY_YEAR[year]?.[stage.number];
  if (!zh) return stage;

  const localized: Stage = {
    ...stage,
    dateLabel: zh.dateLabel,
    startTown: zh.startTown,
    finishTown: zh.finishTown,
    region: zh.region,
    headline: zh.headline,
    summary: zh.summary,
    tacticalNote: zh.tacticalNote,
    climbs: stage.climbs.map((climb, idx) => ({
      ...climb,
      name: zh.climbNames[idx] ?? climb.name,
    })),
  };
  stageCache.set(cacheKey, localized);
  return localized;
}

export function getStageSearchIndex(
  year: TourYear,
  stages: Stage[],
  locale: Locale,
): Map<number, string> {
  const key = `${year}:${locale}`;
  let byKey = searchIndexCache.get(stages);
  if (byKey) {
    const entry = byKey.get(key);
    if (entry && entry.revision === zhRevision) {
      return entry.index;
    }
  } else {
    byKey = new Map();
    searchIndexCache.set(stages, byKey);
  }

  const zhStages = STAGES_ZH_BY_YEAR[year];
  const index = new Map<number, string>();

  for (let i = 0; i < stages.length; i++) {
    const stage = stages[i];
    const parts: string[] = [
      String(stage.number),
      String(stage.number).padStart(2, '0'),
      stage.startTown,
      stage.finishTown,
      stage.region,
    ];
    for (let j = 0; j < stage.climbs.length; j++) {
      parts.push(stage.climbs[j].name);
    }
    const zh = zhStages?.[stage.number];
    if (zh) {
      parts.push(zh.startTown, zh.finishTown, zh.region);
      for (let j = 0; j < zh.climbNames.length; j++) {
        parts.push(zh.climbNames[j]);
      }
    }
    index.set(stage.number, parts.join(' ').toLowerCase());
  }

  byKey.set(key, { revision: zhRevision, index });
  return index;
}

export function getLocalizedStageTypeLabel(type: StageType, locale: Locale): string {
  if (locale !== 'zh-CN') return getStageTypeLabel(type);
  switch (type) {
    case 'mountain':
      return '山地赛段';
    case 'hilly':
      return '丘陵赛段';
    case 'flat':
      return '平路赛段';
    case 'itt':
      return '个人计时赛';
    case 'ttt':
      return '团体计时赛';
  }
}

export function formatClimbCategory(
  category: ClimbCategory,
  locale: Locale,
  compact = false,
): string {
  if (compact || locale !== 'zh-CN' || category === 'HC') {
    return category;
  }
  return `${category}级`;
}
