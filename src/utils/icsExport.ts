import type { Stage } from '../data/tdf2026';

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

function buildStageVEvent(stage: Stage, stamp: string): string {
  const climbsSummary =
    stage.climbs.length > 0
      ? `Key Cols: ${stage.climbs
          .map((c) => `${c.name} (${c.category}, ${c.altitudeM}m)`)
          .join(', ')}`
      : 'Flat / Sprinter Terrain';

  const description = [
    `Tour de France 2026 (113e Edition) — Stage ${stage.number} (${stage.type.toUpperCase()})`,
    `Route: ${stage.startTown} -> ${stage.finishTown}`,
    `Distance: ${stage.distanceKm} km | Elevation Gain: ${stage.elevationGainM} m`,
    climbsSummary,
    stage.summary,
  ].join('\n');

  const lines = [
    'BEGIN:VEVENT',
    `UID:tdf2026-stage-${String(stage.number).padStart(2, '0')}@tdf-cartographic-atlas`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${toIcsUtcTimestamp(stage.dateIso, stage.startTimeCest)}`,
    `DTEND:${toIcsUtcTimestamp(stage.dateIso, stage.finishTimeCest)}`,
    `SUMMARY:${escapeIcsText(
      `TDF 2026 Stage ${stage.number}: ${stage.startTown} → ${stage.finishTown} (${stage.distanceKm} km)`,
    )}`,
    `LOCATION:${escapeIcsText(`${stage.startTown} to ${stage.finishTown}`)}`,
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

export function downloadStageIcs(stage: Stage): void {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TDF 2026 Cartographic Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    buildStageVEvent(stage, stamp),
    'END:VCALENDAR',
  ].join('\r\n');

  triggerIcsDownload(
    `tour-de-france-2026-stage-${String(stage.number).padStart(2, '0')}.ics`,
    calendar,
  );
}

export function downloadFullTourIcs(stages: Stage[]): void {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

  const events = stages.map((s) => buildStageVEvent(s, stamp)).join('\r\n');
  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TDF 2026 Cartographic Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Tour de France 2026 (113e Edition)',
    events,
    'END:VCALENDAR',
  ].join('\r\n');

  triggerIcsDownload('tour-de-france-2026-full-schedule.ics', calendar);
}
