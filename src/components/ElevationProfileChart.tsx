import { useMemo, useState } from 'react';
import {
  buildElevationProfile,
  type ClimbCategory,
  type Stage,
  type TourEdition,
} from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import { formatClimbCategory, getLocalizedStage } from '../i18n/localization';

interface ElevationProfileChartProps {
  edition: TourEdition;
  stage: Stage;
  selectedRange?: [number, number];
}

function getCatColor(category: ClimbCategory): string {
  switch (category) {
    case 'HC':
      return '#D62828';
    case '1':
      return '#B52222';
    case '2':
      return '#8C6D00';
    case '3':
    case '4':
      return '#111110';
  }
}

export function ElevationProfileChart({
  edition,
  stage,
  selectedRange,
}: ElevationProfileChartProps) {
  const { locale, t } = useI18n();
  const locStage = useMemo(
    () => getLocalizedStage(edition.year, stage, locale),
    [edition.year, stage, locale],
  );
  const points = useMemo(() => buildElevationProfile(stage), [stage]);
  const [activeIdx, setActiveIdx] = useState<number>(() =>
    Math.floor(points.length * 0.65),
  );

  // Reset cursor near highest peak when stage changes
  const peakIndex = useMemo(() => {
    let best = 0;
    for (let i = 1; i < points.length; i++) {
      if (points[i].altitudeM > points[best].altitudeM) best = i;
    }
    return best;
  }, [points]);

  const safeIdx = Math.min(points.length - 1, Math.max(0, activeIdx));
  const current = points[safeIdx] ?? points[peakIndex];

  const width = 560;
  const height = 210;
  const padL = 40;
  const padR = 16;
  const padT = 34;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxDataAlt = Math.max(...points.map((p) => p.altitudeM), 300);
  const yCeiling = Math.ceil((maxDataAlt * 1.12) / 250) * 250;
  const yMin = 0;

  const toX = (km: number) =>
    padL + (km / Math.max(1, stage.distanceKm)) * plotW;
  const toY = (alt: number) =>
    padT + plotH - ((alt - yMin) / Math.max(200, yCeiling - yMin)) * plotH;

  const linePath = points
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'}${toX(p.km).toFixed(1)},${toY(p.altitudeM).toFixed(1)}`,
    )
    .join(' ');

  const areaPath = `${linePath} L${toX(stage.distanceKm).toFixed(1)},${(
    padT + plotH
  ).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

  const gridSteps = yCeiling >= 2000 ? [500, 1000, 1500, 2000, 2500] : [250, 500, 1000, 1500];
  const visibleGrids = gridSteps.filter((g) => g <= yCeiling);

  // Check if cursor is near a categorized climb
  const activeClimb = useMemo(() => {
    return locStage.climbs.find(
      (c) =>
        current.km <= c.kmMarker + 1.5 &&
        current.km >= c.kmMarker - Math.max(2.5, c.lengthKm),
    );
  }, [locStage.climbs, current.km]);

  const handlePointer = (clientX: number, rect: DOMRect) => {
    const relX = clientX - rect.left;
    const svgX = (relX / Math.max(1, rect.width)) * width;
    const norm = Math.max(0, Math.min(1, (svgX - padL) / plotW));
    const idx = Math.round(norm * (points.length - 1));
    setActiveIdx(idx);
  };

  const gradId = `tdf-elev-fill-${edition.year}-${stage.number}`;
  const activeX = toX(current.km);
  const activeY = toY(current.altitudeM);

  const hasSubSegment =
    Boolean(selectedRange) &&
    (selectedRange![0] > 0.2 || selectedRange![1] < stage.distanceKm - 0.2);
  const segStartX = hasSubSegment ? toX(selectedRange![0]) : padL;
  const segEndX = hasSubSegment ? toX(selectedRange![1]) : width - padR;

  return (
    <div className="rounded-xl border border-[var(--ink-hairline-strong)] bg-[var(--paper)] p-3.5 sm:p-4">
      {/* Live telemetry readout bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2 border-b border-[var(--ink-hairline)]">
        <div className="flex items-center gap-3 font-mono-telemetry text-xs">
          <div>
            <span className="text-[var(--ink-muted)] mr-1">{t.chart.kmLabel}</span>
            <span className="font-semibold text-[var(--ink)]">{current.km.toFixed(1)}</span>
            <span className="text-[var(--ink-muted)]">/{stage.distanceKm}</span>
          </div>
          <div className="border-l border-[var(--ink-hairline)] pl-3">
            <span className="text-[var(--ink-muted)] mr-1">{t.chart.altLabel}</span>
            <span className="font-semibold text-[var(--ink)]">{current.altitudeM} m</span>
          </div>
          <div className="border-l border-[var(--ink-hairline)] pl-3">
            <span className="text-[var(--ink-muted)] mr-1">{t.chart.gradLabel}</span>
            <span
              className={`font-semibold ${
                current.gradientPct >= 6
                  ? 'text-[var(--pois)]'
                  : current.gradientPct <= -4
                    ? 'text-[var(--chrono)]'
                    : 'text-[var(--ink)]'
              }`}
            >
              {current.gradientPct > 0 ? `+${current.gradientPct}` : current.gradientPct}%
            </span>
          </div>
        </div>

        <span className="font-mono-telemetry text-[11px] text-[var(--ink-muted)] truncate max-w-[220px]">
          {activeClimb
            ? `${activeClimb.name} (${formatClimbCategory(activeClimb.category, locale)})`
            : t.chart.hoverHint}
        </span>
      </div>

      {/* Interactive SVG Elevation Chart */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={t.chart.sliderAria(stage.number)}
        aria-valuemin={0}
        aria-valuemax={stage.distanceKm}
        aria-valuenow={current.km}
        aria-valuetext={t.chart.sliderValueText(
          current.km,
          current.altitudeM,
          current.gradientPct,
        )}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            setActiveIdx((i) => Math.min(points.length - 1, i + 1));
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setActiveIdx((i) => Math.max(0, i - 1));
          }
        }}
        onPointerMove={(e) => handlePointer(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerDown={(e) => handlePointer(e.clientX, e.currentTarget.getBoundingClientRect())}
        className="relative cursor-crosshair touch-pan-y select-none rounded focus-visible:outline-2"
      >
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFD400" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#FFD400" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          {/* Horizontal altitude gridlines */}
          {visibleGrids.map((alt) => {
            const y = toY(alt);
            return (
              <g key={alt}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="rgba(17,17,16,0.1)"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-[var(--ink-muted)] font-mono-telemetry text-[9px]"
                >
                  {alt}m
                </text>
              </g>
            );
          })}

          {/* Baseline */}
          <line
            x1={padL}
            y1={padT + plotH}
            x2={width - padR}
            y2={padT + plotH}
            stroke="rgba(17,17,16,0.22)"
          />

          {/* Selected Segment Highlight Band */}
          {hasSubSegment && (
            <g aria-hidden="true">
              <rect
                x={segStartX}
                y={padT - 2}
                width={Math.max(4, segEndX - segStartX)}
                height={plotH + 2}
                fill="rgba(214, 40, 40, 0.11)"
                stroke="rgba(214, 40, 40, 0.55)"
                strokeWidth="1"
                strokeDasharray="3 2"
              />
              <text
                x={Math.max(padL + 16, segStartX + 4)}
                y={padT + 9}
                textAnchor="start"
                className="fill-[#A81B1B] font-mono-telemetry text-[8px] font-semibold uppercase"
              >
                {t.chart.segmentStart}
              </text>
              <text
                x={Math.min(width - padR - 4, segEndX - 4)}
                y={padT + 9}
                textAnchor="end"
                className="fill-[#A81B1B] font-mono-telemetry text-[8px] font-semibold uppercase"
              >
                {t.chart.segmentEnd}
              </text>
            </g>
          )}

          {/* Fill & Ridge Stroke */}
          <path d={areaPath} fill={`url(#${gradId})`} />
          <path
            d={linePath}
            fill="none"
            stroke="#111110"
            strokeWidth="2.1"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Categorized Climb Badges */}
          {stage.climbs.map((climb, idx) => {
            const cx = toX(climb.kmMarker);
            const cy = toY(climb.altitudeM);
            const badgeOffset = idx % 2 === 1 && stage.climbs.length > 2 ? 24 : 14;
            const catColor = getCatColor(climb.category);
            return (
              <g key={`${climb.name}-${idx}`}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx}
                  y2={Math.max(10, cy - badgeOffset)}
                  stroke={catColor}
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r="3"
                  fill={catColor}
                  stroke="#FAF8F4"
                  strokeWidth="1.2"
                />
                <rect
                  x={cx - 10}
                  y={Math.max(4, cy - badgeOffset - 13)}
                  width="20"
                  height="13"
                  rx="6.5"
                  fill={catColor}
                />
                  <text
                    x={cx}
                    y={Math.max(4, cy - badgeOffset - 13) + 9.5}
                    textAnchor="middle"
                    className="fill-white font-mono-telemetry text-[8.5px] font-bold"
                  >
                    {formatClimbCategory(climb.category, locale, true)}
                  </text>
              </g>
            );
          })}

          {/* Interactive Scrubber Cursor */}
          <line
            x1={activeX}
            y1={padT - 4}
            x2={activeX}
            y2={padT + plotH}
            stroke="#111110"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          <circle
            cx={activeX}
            cy={activeY}
            r="4.5"
            fill="#FFD400"
            stroke="#111110"
            strokeWidth="1.75"
          />

          {/* Distance X Axis Labels */}
          <text
            x={padL}
            y={height - 6}
            textAnchor="start"
            className="fill-[var(--ink-muted)] font-mono-telemetry text-[9px]"
          >
            0 km · {locStage.startTown}
          </text>
          <text
            x={width - padR}
            y={height - 6}
            textAnchor="end"
            className="fill-[var(--ink-muted)] font-mono-telemetry text-[9px]"
          >
            {stage.distanceKm} km · {locStage.finishTown}
          </text>
        </svg>
      </div>
    </div>
  );
}
