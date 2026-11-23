import type { Stage, TourEdition } from '../data/types';
import {
  formatClimbCategory,
  getLocalizedStage,
  getLocalizedStageTypeLabel,
} from '../i18n/localization';
import { MESSAGES, type Locale } from '../i18n/messages';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsUtcTimestamp(dateIso: string, timeCest: string): string {
  // All July Tour de France dates are in France CEST (UTC+02:00)
  const d = new Date(`${dateIso}T${timeCest}:00+02:00`);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
  );
}

function buildStageVEvent(
  edition: TourEdition,
  stage: Stage,
  stamp: string,
  locale: Locale,
): string {
  const locStage = getLocalizedStage(edition.year, stage, locale);
  const m = MESSAGES[locale].ics;
  const typeLabel =
    locale === 'zh-CN'
      ? getLocalizedStageTypeLabel(stage.type, locale)
      : stage.type.toUpperCase();

  const climbsSummary =
    locStage.climbs.length > 0
      ? m.descKeyCols(
          locStage.climbs
            .map(
              (c) =>
                `${c.name} (${formatClimbCategory(c.category, locale)}, ${c.altitudeM}m)`,
            )
            .join(locale === 'zh-CN' ? '、' : ', '),
        )
      : m.descFlatTerrain;

  const description = [
    m.descEdition(edition.year, edition.metadata.editionNumber, stage.number, typeLabel),
    m.descRoute(locStage.startTown, locStage.finishTown),
    m.descMetrics(stage.distanceKm, stage.elevationGainM),
    climbsSummary,
    locStage.summary,
  ].join('\n');

  const lines = [
    'BEGIN:VEVENT',
    `UID:tdf${edition.year}-stage-${String(stage.number).padStart(2, '0')}@tdf-cartographic-atlas`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${toIcsUtcTimestamp(stage.dateIso, stage.startTimeCest)}`,
    `DTEND:${toIcsUtcTimestamp(stage.dateIso, stage.finishTimeCest)}`,
    `SUMMARY:${escapeIcsText(
      m.stageEventTitle(
        edition.year,
        stage.number,
        locStage.startTown,
        locStage.finishTown,
        stage.distanceKm,
      ),
    )}`,
    `LOCATION:${escapeIcsText(m.location(locStage.startTown, locStage.finishTown))}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'END:VEVENT',
  ];

  return lines.join('\r\n');
}

function triggerIcsDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadStageIcs(
  edition: TourEdition,
  stage: Stage,
  locale: Locale = 'en',
): void {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${MESSAGES[locale].ics.prodId(edition.year)}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    buildStageVEvent(edition, stage, stamp, locale),
    'END:VCALENDAR',
  ].join('\r\n');

  triggerIcsDownload(
    `tour-de-france-${edition.year}-stage-${String(stage.number).padStart(2, '0')}.ics`,
    calendar,
  );
}

export function downloadFullTourIcs(
  edition: TourEdition,
  locale: Locale = 'en',
): void {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

  const events = edition.stages
    .map((s) => buildStageVEvent(edition, s, stamp, locale))
    .join('\r\n');
  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${MESSAGES[locale].ics.prodId(edition.year)}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${MESSAGES[locale].ics.calName(edition.year, edition.metadata.editionNumber)}`,
    events,
    'END:VCALENDAR',
  ].join('\r\n');

  triggerIcsDownload(`tour-de-france-${edition.year}-full-schedule.ics`, calendar);
}
