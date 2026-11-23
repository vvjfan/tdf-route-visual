import type { Stage } from '../data/tdf2026';
import { MESSAGES, type Locale } from '../i18n/messages';
import {
  formatClimbCategory,
  getLocalizedStage,
  getLocalizedStageTypeLabel,
} from '../i18n/tdf2026Zh';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsUtcTimestamp(dateIso: string, timeCest: string): string {
  // All 2026 Tour de France dates (July 4–26) are in France CEST (UTC+02:00)
  const d = new Date(`${dateIso}T${timeCest}:00+02:00`);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
  );
}

function buildStageVEvent(stage: Stage, stamp: string, locale: Locale): string {
  const locStage = getLocalizedStage(stage, locale);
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
    m.descEdition(stage.number, typeLabel),
    m.descRoute(locStage.startTown, locStage.finishTown),
    m.descMetrics(stage.distanceKm, stage.elevationGainM),
    climbsSummary,
    locStage.summary,
  ].join('\n');

  const lines = [
    'BEGIN:VEVENT',
    `UID:tdf2026-stage-${String(stage.number).padStart(2, '0')}@tdf-cartographic-atlas`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${toIcsUtcTimestamp(stage.dateIso, stage.startTimeCest)}`,
    `DTEND:${toIcsUtcTimestamp(stage.dateIso, stage.finishTimeCest)}`,
    `SUMMARY:${escapeIcsText(
      m.stageEventTitle(stage.number, locStage.startTown, locStage.finishTown, stage.distanceKm),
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

export function downloadStageIcs(stage: Stage, locale: Locale = 'en'): void {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${MESSAGES[locale].ics.prodId}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    buildStageVEvent(stage, stamp, locale),
    'END:VCALENDAR',
  ].join('\r\n');

  triggerIcsDownload(
    `tour-de-france-2026-stage-${String(stage.number).padStart(2, '0')}.ics`,
    calendar,
  );
}

export function downloadFullTourIcs(stages: Stage[], locale: Locale = 'en'): void {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

  const events = stages.map((s) => buildStageVEvent(s, stamp, locale)).join('\r\n');
  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${MESSAGES[locale].ics.prodId}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${MESSAGES[locale].ics.calName}`,
    events,
    'END:VCALENDAR',
  ].join('\r\n');

  triggerIcsDownload('tour-de-france-2026-full-schedule.ics', calendar);
}
