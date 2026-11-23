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
import {
  REST_DAYS_ZH,
  STAGES_ZH,
  TOUR_METADATA_ZH,
  type RestDayTranslation,
  type StageTranslation,
} from './tdf2026Zh';
import {
  REST_DAYS_2027_ZH,
  STAGES_2027_ZH,
  TOUR_METADATA_2027_ZH,
} from './tdf2027Zh';

const METADATA_ZH_BY_YEAR: Record<TourYear, TourMetadata> = {
  2026: TOUR_METADATA_ZH,
  2027: TOUR_METADATA_2027_ZH,
};

const REST_DAYS_ZH_BY_YEAR: Record<TourYear, Partial<Record<RestDay['id'], RestDayTranslation>>> = {
  2026: REST_DAYS_ZH,
  2027: REST_DAYS_2027_ZH,
};

const STAGES_ZH_BY_YEAR: Record<TourYear, Record<number, StageTranslation>> = {
  2026: STAGES_ZH,
  2027: STAGES_2027_ZH,
};

export function getLocalizedEditionMetadata(
  edition: TourEdition,
  locale: Locale,
): TourMetadata {
  return locale === 'zh-CN' ? METADATA_ZH_BY_YEAR[edition.year] : edition.metadata;
}

export function getLocalizedRestDay(
  year: TourYear,
  restDay: RestDay,
  locale: Locale,
): RestDay {
  if (locale !== 'zh-CN') return restDay;
  const zh = REST_DAYS_ZH_BY_YEAR[year]?.[restDay.id];
  if (!zh) return restDay;
  return {
    ...restDay,
    dateLabel: zh.dateLabel,
    location: zh.location,
    region: zh.region,
    note: zh.note,
  };
}

export function getLocalizedStage(
  year: TourYear,
  stage: Stage,
  locale: Locale,
): Stage {
  if (locale !== 'zh-CN') return stage;
  const zh = STAGES_ZH_BY_YEAR[year]?.[stage.number];
  if (!zh) return stage;
  return {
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
