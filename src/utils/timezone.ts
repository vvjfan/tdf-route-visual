import { useEffect, useState } from 'react';
import type { Locale } from '../i18n/messages';

interface TemporalPlainDateLike {
  toString(): string;
  since(other: TemporalPlainDateLike): { days: number };
}

interface TemporalZonedDateTimeLike {
  withTimeZone(tz: string): TemporalZonedDateTimeLike;
  toLocaleString(
    locales?: string | string[],
    options?: Intl.DateTimeFormatOptions,
  ): string;
  toPlainDate(): TemporalPlainDateLike;
  epochMilliseconds: number;
}

interface TemporalNamespaceLike {
  ZonedDateTime: {
    from(
      item: string,
      options?: { disambiguation?: 'compatible' | 'earlier' | 'later' | 'reject' },
    ): TemporalZonedDateTimeLike;
  };
}

let temporalLoadPromise: Promise<void> | null = null;

function getGlobalTemporal(): TemporalNamespaceLike | undefined {
  return (globalThis as unknown as { Temporal?: TemporalNamespaceLike }).Temporal;
}

/**
 * Ensures `globalThis.Temporal` is available, conditionally loading `temporal-polyfill`
 * only on browsers without native Temporal support.
 */
export async function ensureTemporal(): Promise<void> {
  if (typeof getGlobalTemporal() !== 'undefined') return;
  if (!temporalLoadPromise) {
    temporalLoadPromise = import('temporal-polyfill').then((mod) => {
      if (typeof getGlobalTemporal() === 'undefined') {
        (globalThis as unknown as { Temporal: unknown }).Temporal = mod.Temporal;
      }
    });
  }
  await temporalLoadPromise;
}

export function useTemporalReady(): boolean {
  const [ready, setReady] = useState(() => typeof getGlobalTemporal() !== 'undefined');

  useEffect(() => {
    if (ready) return;
    let active = true;
    ensureTemporal()
      .then(() => {
        if (active) setReady(true);
      })
      .catch(() => {
        // Fallback formatter remains active if polyfill cannot load
      });
    return () => {
      active = false;
    };
  }, [ready]);

  return ready;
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

function getTimeZoneAbbr(tz: string, date: Date, intlLocale: string): string {
  try {
    const parts = new Intl.DateTimeFormat(intlLocale, {
      timeZone: tz,
      timeZoneName: 'short',
    }).formatToParts(date);
    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value;
    return tzPart || tz;
  } catch {
    return tz;
  }
}

export function getUserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris';
  } catch {
    return 'Europe/Paris';
  }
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
  const raceTz = 'Europe/Paris';
  const localTz = getUserTimeZone();
  const isSameTimezone = localTz === raceTz;
  const cestRange = `${startCest} – ${finishCest} CEST`;
  const intlLocale = locale === 'zh-CN' ? 'zh-CN' : 'en-US';
  const daySuffix = locale === 'zh-CN' ? '天' : 'd';

  const TemporalApi = getGlobalTemporal();

  if (TemporalApi) {
    const startRace = TemporalApi.ZonedDateTime.from(
      `${dateIso}T${startCest}[${raceTz}]`,
      { disambiguation: 'compatible' },
    );
    const finishRace = TemporalApi.ZonedDateTime.from(
      `${dateIso}T${finishCest}[${raceTz}]`,
      { disambiguation: 'compatible' },
    );

    const startLocal = startRace.withTimeZone(localTz);
    const finishLocal = finishRace.withTimeZone(localTz);

    const fmtOpts: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    };

    const startStr = startLocal.toLocaleString(intlLocale, fmtOpts);
    const finishStr = finishLocal.toLocaleString(intlLocale, fmtOpts);
    const refDate = new Date(startRace.epochMilliseconds);
    const localTzAbbr = getTimeZoneAbbr(localTz, refDate, intlLocale);

    const dayDiff = startLocal.toPlainDate().since(startRace.toPlainDate()).days;
    const dayOffsetLabel =
      dayDiff > 0 ? `+${dayDiff}${daySuffix}` : dayDiff < 0 ? `${dayDiff}${daySuffix}` : null;

    const raceDateLabel = new Intl.DateTimeFormat(intlLocale, {
      timeZone: raceTz,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(refDate);

    return {
      cestRange,
      localRange: `${startStr} – ${finishStr} ${localTzAbbr}`,
      localTzName: localTz,
      localTzAbbr,
      isSameTimezone,
      dayOffsetLabel,
      raceDateLabel,
    };
  }

  // Synchronous fallback during first render tick while polyfill resolves
  // July dates in France are always CEST (UTC+02:00)
  const startUtc = new Date(`${dateIso}T${startCest}:00+02:00`);
  const finishUtc = new Date(`${dateIso}T${finishCest}:00+02:00`);

  const timeFmt = new Intl.DateTimeFormat(intlLocale, {
    timeZone: localTz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const localTzAbbr = getTimeZoneAbbr(localTz, startUtc, intlLocale);
  const raceDayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: raceTz });
  const localDayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: localTz });
  const rDay = raceDayFmt.format(startUtc);
  const lDay = localDayFmt.format(startUtc);
  let dayOffsetLabel: string | null = null;
  if (lDay > rDay) dayOffsetLabel = `+1${daySuffix}`;
  else if (lDay < rDay) dayOffsetLabel = `-1${daySuffix}`;

  const raceDateLabel = new Intl.DateTimeFormat(intlLocale, {
    timeZone: raceTz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(startUtc);

  return {
    cestRange,
    localRange: `${timeFmt.format(startUtc)} – ${timeFmt.format(finishUtc)} ${localTzAbbr}`,
    localTzName: localTz,
    localTzAbbr,
    isSameTimezone,
    dayOffsetLabel,
    raceDateLabel,
  };
}
