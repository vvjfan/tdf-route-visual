import { useMemo, useState } from 'react';
import { Check, Download, Route } from 'lucide-react';
import type { Stage } from '../data/tdf2026';
import {
  downloadStageRoute,
  extractStageSegment,
  type RouteExportFormat,
} from '../utils/routeExport';

interface RouteExportPanelProps {
  stage: Stage;
  range: [number, number];
  selectedPresetLabel: string | null;
  onChangeRange: (next: [number, number], presetLabel: string | null) => void;
}

const FORMAT_OPTIONS: { id: RouteExportFormat; label: string; hint: string }[] = [
  { id: 'gpx', label: 'GPX 1.1', hint: 'Garmin · Wahoo · Komoot · Strava' },
  { id: 'tcx', label: 'TCX', hint: 'Garmin Courses · Rouvy · Tacx' },
  { id: 'geojson', label: 'GeoJSON', hint: 'GIS · Custom Mapping Apps' },
];

export function RouteExportPanel({
  stage,
  range,
  selectedPresetLabel,
  onChangeRange,
}: RouteExportPanelProps) {
  const [format, setFormat] = useState<RouteExportFormat>('gpx');
  const [exportedFile, setExportedFile] = useState<string | null>(null);

  const segment = useMemo(
    () => extractStageSegment(stage, range[0], range[1]),
    [stage, range],
  );

  const isFullStage = range[0] <= 0.15 && range[1] >= stage.distanceKm - 0.15;
  const activeLabel = isFullStage
    ? 'Full Stage'
    : selectedPresetLabel ?? `${segment.startKm.toFixed(1)}–${segment.endKm.toFixed(1)} km`;

  const handleDownload = () => {
    const filename = downloadStageRoute(
      stage,
      format,
      range[0],
      range[1],
      selectedPresetLabel ?? undefined,
    );
    setExportedFile(filename);
    window.setTimeout(() => {
      setExportedFile((curr) => (curr === filename ? null : curr));
    }, 3200);
  };

  return (
    <section
      aria-label="Export Route Segment for Bike Computer or Virtual Cycling"
      className="rounded-xl border border-[var(--ink-hairline-strong)] bg-[var(--paper)] p-4 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[var(--ink-hairline)]">
        <div>
          <div className="flex items-center gap-1.5 font-mono-telemetry text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink)]">
            <Route className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Route · Cycling Computer &amp; Trainer</span>
          </div>
          <p className="mt-0.5 font-mono-telemetry text-[10px] text-[var(--ink-muted)]">
            Garmin Edge · Wahoo ELEMNT · Karoo · Rouvy · Tacx · Strava · Komoot
          </p>
        </div>
      </div>

      {/* Quick Segment Presets */}
      <div>
        <span className="block font-mono-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-1.5">
          Segment Preset
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onChangeRange([0, stage.distanceKm], null)}
            className={`rounded-full border px-2.5 py-1 font-mono-telemetry text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
              isFullStage
                ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper-elevated)]'
                : 'border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] text-[var(--ink)] hover:border-[var(--ink)]'
            }`}
          >
            Full Stage ({stage.distanceKm.toFixed(1)} km)
          </button>

          {stage.climbs.map((climb, idx) => {
            const cStart = Number(Math.max(0, climb.kmMarker - climb.lengthKm).toFixed(1));
            const cEnd = Number(Math.min(stage.distanceKm, climb.kmMarker).toFixed(1));
            const adjustedStart =
              cEnd - cStart < 1 ? Number(Math.max(0, cEnd - 1.0).toFixed(1)) : cStart;
            const isSelected =
              !isFullStage &&
              selectedPresetLabel === climb.name &&
              Math.abs(range[0] - adjustedStart) < 0.3 &&
              Math.abs(range[1] - cEnd) < 0.3;

            return (
              <button
                key={`${climb.name}-${idx}`}
                type="button"
                onClick={() => onChangeRange([adjustedStart, cEnd], climb.name)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono-telemetry text-[10px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--pois)] bg-[var(--pois)] text-white'
                    : 'border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] text-[var(--ink)] hover:border-[var(--ink)]'
                }`}
              >
                <span className="font-bold">{climb.category}</span>
                <span className="truncate max-w-[165px]">{climb.name}</span>
                <span className="opacity-75">· {climb.lengthKm}km</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Range Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div>
          <div className="flex items-center justify-between font-mono-telemetry text-[10px] mb-1">
            <label htmlFor={`seg-start-${stage.number}`} className="text-[var(--ink-muted)] uppercase">
              Start KM
            </label>
            <span className="font-semibold text-[var(--ink)]">{range[0].toFixed(1)} km</span>
          </div>
          <input
            id={`seg-start-${stage.number}`}
            type="range"
            min={0}
            max={stage.distanceKm}
            step={0.5}
            value={range[0]}
            onChange={(e) => {
              const nextStart = Math.min(Number(e.target.value), Math.max(0, range[1] - 1));
              onChangeRange([Number(nextStart.toFixed(1)), range[1]], null);
            }}
            className="w-full accent-[#111110] cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between font-mono-telemetry text-[10px] mb-1">
            <label htmlFor={`seg-end-${stage.number}`} className="text-[var(--ink-muted)] uppercase">
              End KM
            </label>
            <span className="font-semibold text-[var(--ink)]">{range[1].toFixed(1)} km</span>
          </div>
          <input
            id={`seg-end-${stage.number}`}
            type="range"
            min={0}
            max={stage.distanceKm}
            step={0.5}
            value={range[1]}
            onChange={(e) => {
              const nextEnd = Math.max(
                Number(e.target.value),
                Math.min(stage.distanceKm, range[0] + 1),
              );
              onChangeRange([range[0], Number(nextEnd.toFixed(1))], null);
            }}
            className="w-full accent-[#111110] cursor-pointer"
          />
        </div>
      </div>

      {/* Segment Telemetry Preview */}
      <dl className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--ink-hairline)] rounded-lg bg-[var(--paper-elevated)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--ink-hairline)] font-mono-telemetry">
        <div className="px-2.5 py-2">
          <dt className="text-[9px] uppercase text-[var(--ink-muted)]">Slice Dist</dt>
          <dd className="text-xs font-semibold text-[var(--ink)]">{segment.distanceKm} km</dd>
        </div>
        <div className="px-2.5 py-2">
          <dt className="text-[9px] uppercase text-[var(--ink-muted)]">Slice D+</dt>
          <dd className="text-xs font-semibold text-[var(--ink)]">
            {segment.elevationGainM.toLocaleString()} m
          </dd>
        </div>
        <div className="px-2.5 py-2">
          <dt className="text-[9px] uppercase text-[var(--ink-muted)]">Elev Span</dt>
          <dd className="text-xs font-semibold text-[var(--ink)]">
            {segment.minEleM}–{segment.maxEleM}m
          </dd>
        </div>
        <div className="px-2.5 py-2">
          <dt className="text-[9px] uppercase text-[var(--ink-muted)]">GPS Pts</dt>
          <dd className="text-xs font-semibold text-[var(--ink)]">{segment.trackpoints.length}</dd>
        </div>
      </dl>

      {/* Format Selector + Download CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="inline-flex rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] p-0.5">
          {FORMAT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFormat(opt.id)}
              title={opt.hint}
              className={`rounded-full px-3 py-1 font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                format === opt.id
                  ? 'bg-[var(--ink)] text-[var(--paper-elevated)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--ink)] bg-[var(--jaune)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate max-w-[230px]">
            Download {format.toUpperCase()} — {activeLabel}
          </span>
        </button>
      </div>

      {/* Confirmation status */}
      <div aria-live="polite" className="min-h-[16px]">
        {exportedFile ? (
          <p className="inline-flex items-center gap-1.5 font-mono-telemetry text-[10px] font-medium text-[var(--vert)]">
            <Check className="h-3 w-3" aria-hidden="true" />
            <span>Exported {exportedFile} — ready to import into your device or trainer</span>
          </p>
        ) : (
          <p className="font-mono-telemetry text-[10px] text-[var(--ink-muted)]">
            {FORMAT_OPTIONS.find((f) => f.id === format)?.hint}
          </p>
        )}
      </div>
    </section>
  );
}
