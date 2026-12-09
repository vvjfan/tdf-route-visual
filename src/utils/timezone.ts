import type { Locale } from '../i18n/messages';

export function useTemporalReady(): boolean {
  return true;
}

export interface FormattedStageTimes {
  cestRange: string;
  localRange: string;
  localTzName: string;
  localTzAbbr: string;
  isSameTimezone: boolean;
  dayOffsetLabel: string | null;
  raceDateLabel: string;
}

const RACE_TZ = 'Europe/Paris';

type FormatterKind = 'time' | 'tzShort' | 'tzLongOffset' | 'ymd' | 'raceDate';

const formatterCache = new Map<string, Intl.DateTimeFormat>();
const parisOffsetCache = new Map<string, string>();
const stageScheduleCache = new Map<string, FormattedStageTimes>();
const userTzShortCache = new Map<string, string>();
let cachedUserTimeZone: string | null = null;

function getCachedFormatter(
  intlLocale: string,
  tz: string,
  kind: FormatterKind,
): Intl.DateTimeFormat {
  const key = `${intlLocale}|${tz}|${kind}`;
  let fmt = formatterCache.get(key);
  if (fmt) return fmt;

  switch (kind) {
    case 'time':
      fmt = new Intl.DateTimeFormat(intlLocale, {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      break;
    case 'tzShort':
      fmt = new Intl.DateTimeFormat(intlLocale, {
        timeZone: tz,
        timeZoneName: 'short',
      });
      break;
    case 'tzLongOffset':
      fmt = new Intl.DateTimeFormat(intlLocale, {
        timeZone: tz,
        timeZoneName: 'longOffset',
      });
      break;
    case 'ymd':
      fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
      });
      break;
    case 'raceDate':
      fmt = new Intl.DateTimeFormat(intlLocale, {
        timeZone: tz,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      break;
  }

  formatterCache.set(key, fmt);
  return fmt;
}

function getParisOffset(dateIso: string): string {
  const yearMonth = dateIso.slice(0, 7);
  const cached = parisOffsetCache.get(yearMonth);
  if (cached) return cached;

  let offset = '+02:00';
  try {
    const probe = new Date(`${yearMonth}-15T12:00:00Z`);
    if (!Number.isNaN(probe.getTime())) {
      const parts = getCachedFormatter('en-US', RACE_TZ, 'tzLongOffset').formatToParts(probe);
      const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value;
      if (tzPart) {
        const match = /^GMT([+-]\d{2}:\d{2})$/.exec(tzPart);
        if (match) {
          offset = match[1];
        } else if (tzPart === 'GMT') {
          offset = '+00:00';
        }
      }
    }
  } catch {
    offset = '+02:00';
  }

  parisOffsetCache.set(yearMonth, offset);
  return offset;
}

function getTimeZoneAbbr(tz: string, date: Date, intlLocale: string): string {
  try {
    const parts = getCachedFormatter(intlLocale, tz, 'tzShort').formatToParts(date);
    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value;
    return tzPart || tz;
  } catch {
    return tz;
  }
}

function parseYmdUtcMs(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return Number.NaN;
  return Date.UTC(y, m - 1, d);
}

export function getUserTimeZone(): string {
  if (cachedUserTimeZone) return cachedUserTimeZone;
  try {
    cachedUserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || RACE_TZ;
  } catch {
    cachedUserTimeZone = RACE_TZ;
  }
  return cachedUserTimeZone;
}

export function getUserTimeZoneShort(locale: Locale = 'en'): string {
  const localTz = getUserTimeZone();
  const cacheKey = `${locale}|${localTz}`;
  const cached = userTzShortCache.get(cacheKey);
  if (cached) return cached;

  const intlLocale = locale === 'zh-CN' ? 'zh-CN' : 'en-US';
  const abbr = getTimeZoneAbbr(localTz, new Date(), intlLocale);
  userTzShortCache.set(cacheKey, abbr);
  return abbr;
}

/**
 * Formats a Tour de France stage start and estimated finish time anchored to
 * `Europe/Paris` into both France CEST and the user's local IANA time zone.
 */
export function formatStageScheduleTimes(
  dateIso: string,
  startCest: string,
  finishCest: string,
  locale: Locale = 'en',
): FormattedStageTimes {
  const localTz = getUserTimeZone();
  const cacheKey = `${dateIso}|${startCest}|${finishCest}|${locale}|${localTz}`;
  const cached = stageScheduleCache.get(cacheKey);
  if (cached) return cached;

  const isSameTimezone = localTz === RACE_TZ;
  const cestRange = `${startCest} – ${finishCest} CEST`;
  const intlLocale = locale === 'zh-CN' ? 'zh-CN' : 'en-US';
  const daySuffix = locale === 'zh-CN' ? '天' : 'd';

  const parisOffset = getParisOffset(dateIso);
  const startTimeToken = startCest.length === 5 ? `${startCest}:00` : startCest;
  const finishTimeToken = finishCest.length === 5 ? `${finishCest}:00` : finishCest;
  const startUtc = new Date(`${dateIso}T${startTimeToken}${parisOffset}`);
  const finishUtc = new Date(`${dateIso}T${finishTimeToken}${parisOffset}`);

  const timeFmt = getCachedFormatter(intlLocale, localTz, 'time');
  const localTzAbbr = getTimeZoneAbbr(localTz, startUtc, intlLocale);

  const rDay = getCachedFormatter('en-CA', RACE_TZ, 'ymd').format(startUtc);
  const lDay = getCachedFormatter('en-CA', localTz, 'ymd').format(startUtc);
  const rMs = parseYmdUtcMs(rDay);
  const lMs = parseYmdUtcMs(lDay);

  let dayDiff = 0;
  if (!Number.isNaN(rMs) && !Number.isNaN(lMs)) {
    dayDiff = Math.round((lMs - rMs) / 86_400_000);
  } else if (lDay > rDay) {
    dayDiff = 1;
  } else if (lDay < rDay) {
    dayDiff = -1;
  }

  const dayOffsetLabel =
    dayDiff > 0 ? `+${dayDiff}${daySuffix}` : dayDiff < 0 ? `${dayDiff}${daySuffix}` : null;

  const raceDateLabel = getCachedFormatter(intlLocale, RACE_TZ, 'raceDate').format(startUtc);

  const result: FormattedStageTimes = {
    cestRange,
    localRange: `${timeFmt.format(startUtc)} – ${timeFmt.format(finishUtc)} ${localTzAbbr}`,
    localTzName: localTz,
    localTzAbbr,
    isSameTimezone,
    dayOffsetLabel,
    raceDateLabel,
  };

  stageScheduleCache.set(cacheKey, result);
  return result;
}
