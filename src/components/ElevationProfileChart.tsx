import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildElevationProfile,
  type ClimbCategory,
  type ElevationPoint,
  type Stage,
  type TourEdition,
} from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import { formatClimbCategory, getLocalizedStage } from '../i18n/localization';

export interface ElevationProfileChartProps {
  edition: TourEdition;
  stage: Stage;
  selectedRange?: [number, number];
  focusedKm?: number | null;
  focusNonce?: number;
}

const CHART_WIDTH = 560;
const CHART_HEIGHT = 210;
const PAD_L = 40;
const PAD_R = 16;
const PAD_T = 34;
const PAD_B = 28;
const PLOT_W = CHART_WIDTH - PAD_L - PAD_R;
const PLOT_H = CHART_HEIGHT - PAD_T - PAD_B;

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

function findClosestPointIndex(points: ElevationPoint[], targetKm: number): number {
  if (points.length === 0) return 0;
  let bestIdx = 0;
  let bestDist = Math.abs(points[0].km - targetKm);
  for (let i = 1; i < points.length; i++) {
    const d = Math.abs(points[i].km - targetKm);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

interface ClimbBadgeSpec {
  key: string;
  name: string;
  kmMarker: number;
  altitudeM: number;
  cx: number;
  cy: number;
  badgeTopY: number;
  lineTopY: number;
  catColor: string;
  compactCat: string;
  ariaLabel: string;
}

interface StaticProfileSvgProps {
  gradId: string;
  visibleGrids: { alt: number; y: number }[];
  areaPath: string;
  linePath: string;
  climbBadges: ClimbBadgeSpec[];
  startAxisLabel: string;
  finishAxisLabel: string;
  onSelectClimbKm: (km: number) => void;
}

const StaticProfileSvg = memo(function StaticProfileSvg({
  gradId,
  visibleGrids,
  areaPath,
  linePath,
  climbBadges,
  startAxisLabel,
  finishAxisLabel,
  onSelectClimbKm,
}: StaticProfileSvgProps) {
  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD400" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFD400" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      {/* Horizontal altitude gridlines */}
      {visibleGrids.map(({ alt, y }) => (
        <g key={alt}>
          <line
            x1={PAD_L}
            y1={y}
            x2={CHART_WIDTH - PAD_R}
            y2={y}
            stroke="rgba(17,17,16,0.1)"
            strokeDasharray="3 3"
          />
          <text
            x={PAD_L - 6}
            y={y + 3}
            textAnchor="end"
            className="fill-[var(--ink-muted)] font-mono-telemetry text-[9px]"
          >
            {alt}m
          </text>
        </g>
      ))}

      {/* Baseline */}
      <line
        x1={PAD_L}
        y1={PAD_T + PLOT_H}
        x2={CHART_WIDTH - PAD_R}
        y2={PAD_T + PLOT_H}
        stroke="rgba(17,17,16,0.22)"
      />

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

      {/* Clickable Categorized Climb Badges */}
      {climbBadges.map((badge) => (
        <g
          key={badge.key}
          role="button"
          tabIndex={0}
          aria-label={badge.ariaLabel}
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectClimbKm(badge.kmMarker);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onSelectClimbKm(badge.kmMarker);
            }
          }}
          className="cursor-pointer group focus-visible:outline-2"
        >
          <title>{badge.ariaLabel}</title>
          {/* Invisible expanded click target */}
          <rect
            x={badge.cx - 14}
            y={Math.max(0, badge.badgeTopY - 3)}
            width="28"
            height={Math.max(20, badge.cy - badge.badgeTopY + 10)}
            fill="transparent"
          />
          <line
            x1={badge.cx}
            y1={badge.cy}
            x2={badge.cx}
            y2={badge.lineTopY}
            stroke={badge.catColor}
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <circle
            cx={badge.cx}
            cy={badge.cy}
            r="3"
            fill={badge.catColor}
            stroke="#FAF8F4"
            strokeWidth="1.2"
          />
          <rect
            x={badge.cx - 10}
            y={badge.badgeTopY}
            width="20"
            height="13"
            rx="6.5"
            fill={badge.catColor}
            className="transition-transform group-hover:opacity-90"
          />
          <text
            x={badge.cx}
            y={badge.badgeTopY + 9.5}
            textAnchor="middle"
            className="fill-white font-mono-telemetry text-[8.5px] font-bold pointer-events-none"
          >
            {badge.compactCat}
          </text>
        </g>
      ))}

      {/* Distance X Axis Labels */}
      <text
        x={PAD_L}
        y={CHART_HEIGHT - 6}
        textAnchor="start"
        className="fill-[var(--ink-muted)] font-mono-telemetry text-[9px]"
      >
        {startAxisLabel}
      </text>
      <text
        x={CHART_WIDTH - PAD_R}
        y={CHART_HEIGHT - 6}
        textAnchor="end"
        className="fill-[var(--ink-muted)] font-mono-telemetry text-[9px]"
      >
        {finishAxisLabel}
      </text>
    </g>
  );
});

export function ElevationProfileChart({
  edition,
  stage,
  selectedRange,
  focusedKm,
  focusNonce,
}: ElevationProfileChartProps) {
  const { locale, t, zhVersion } = useI18n();
  const locStage = useMemo(
    () => getLocalizedStage(edition.year, stage, locale),
    [edition.year, stage, locale, zhVersion],
  );
  const points = useMemo(() => buildElevationProfile(stage), [stage]);

  const [activeIdx, setActiveIdx] = useState<number>(() => {
    if (focusedKm != null && Number.isFinite(focusedKm)) {
      return findClosestPointIndex(points, focusedKm);
    }
    return Math.floor(points.length * 0.65);
  });

  useEffect(() => {
    if (focusedKm == null || !Number.isFinite(focusedKm)) return;
    const nextIdx = findClosestPointIndex(points, focusedKm);
    setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  }, [focusedKm, focusNonce, points]);

  const containerRef = useRef<HTMLDivElement>(null);
  const containerRectRef = useRef<{ left: number; width: number } | null>(null);

  const refreshRect = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0) {
      containerRectRef.current = { left: rect.left, width: rect.width };
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    refreshRect();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      refreshRect();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [refreshRect]);

  const peakIndex = useMemo(() => {
    let best = 0;
    for (let i = 1; i < points.length; i++) {
      if (points[i].altitudeM > points[best].altitudeM) best = i;
    }
    return best;
  }, [points]);

  const safeIdx = Math.min(points.length - 1, Math.max(0, activeIdx));
  const current = points[safeIdx] ?? points[peakIndex];

  const { yCeiling, visibleGrids, linePath, areaPath, climbBadges } = useMemo(() => {
    const maxDataAlt = Math.max(...points.map((p) => p.altitudeM), 300);
    const ceiling = Math.ceil((maxDataAlt * 1.12) / 250) * 250;
    const yMin = 0;
    const dist = Math.max(1, stage.distanceKm);

    const calcX = (km: number) => PAD_L + (km / dist) * PLOT_W;
    const calcY = (alt: number) =>
      PAD_T + PLOT_H - ((alt - yMin) / Math.max(200, ceiling - yMin)) * PLOT_H;

    const line = points
      .map(
        (p, i) =>
          `${i === 0 ? 'M' : 'L'}${calcX(p.km).toFixed(1)},${calcY(p.altitudeM).toFixed(1)}`,
      )
      .join(' ');

    const area = `${line} L${calcX(stage.distanceKm).toFixed(1)},${(
      PAD_T + PLOT_H
    ).toFixed(1)} L${PAD_L},${(PAD_T + PLOT_H).toFixed(1)} Z`;

    const gridSteps =
      ceiling >= 2000 ? [500, 1000, 1500, 2000, 2500] : [250, 500, 1000, 1500];
    const grids = gridSteps
      .filter((g) => g <= ceiling)
      .map((alt) => ({ alt, y: calcY(alt) }));

    const badges: ClimbBadgeSpec[] = stage.climbs.map((climb, idx) => {
      const cx = calcX(climb.kmMarker);
      const cy = calcY(climb.altitudeM);
      const badgeOffset = idx % 2 === 1 && stage.climbs.length > 2 ? 24 : 14;
      const locName = locStage.climbs[idx]?.name ?? climb.name;
      const catLabel = formatClimbCategory(climb.category, locale);
      return {
        key: `${climb.name}-${idx}`,
        name: locName,
        kmMarker: climb.kmMarker,
        altitudeM: climb.altitudeM,
        cx,
        cy,
        lineTopY: Math.max(10, cy - badgeOffset),
        badgeTopY: Math.max(4, cy - badgeOffset - 13),
        catColor: getCatColor(climb.category),
        compactCat: formatClimbCategory(climb.category, locale, true),
        ariaLabel: `${locName} (${catLabel}) · ${climb.kmMarker.toFixed(1)} km · ${climb.altitudeM} m`,
      };
    });

    return {
      yCeiling: ceiling,
      visibleGrids: grids,
      linePath: line,
      areaPath: area,
      climbBadges: badges,
    };
  }, [points, stage.distanceKm, stage.climbs, locStage.climbs, locale]);

  const toX = (km: number) => PAD_L + (km / Math.max(1, stage.distanceKm)) * PLOT_W;
  const toY = (alt: number) =>
    PAD_T + PLOT_H - (alt / Math.max(200, yCeiling)) * PLOT_H;

  // Check if cursor is near a categorized climb
  const activeClimb = useMemo(() => {
    return locStage.climbs.find(
      (c) =>
        current.km <= c.kmMarker + 1.5 &&
        current.km >= c.kmMarker - Math.max(2.5, c.lengthKm),
    );
  }, [locStage.climbs, current.km]);

  const scrubToClientX = useCallback(
    (clientX: number) => {
      const rect = containerRectRef.current;
      if (!rect || rect.width <= 0) return;
      const relX = clientX - rect.left;
      const svgX = (relX / rect.width) * CHART_WIDTH;
      const norm = Math.max(0, Math.min(1, (svgX - PAD_L) / PLOT_W));
      const idx = Math.round(norm * (points.length - 1));
      setActiveIdx((prev) => (prev === idx ? prev : idx));
    },
    [points.length],
  );

  const handleSelectClimbKm = useCallback(
    (km: number) => {
      const idx = findClosestPointIndex(points, km);
      setActiveIdx((prev) => (prev === idx ? prev : idx));
    },
    [points],
  );

  const gradId = `tdf-elev-fill-${edition.year}-${stage.number}`;
  const activeX = toX(current.km);
  const activeY = toY(current.altitudeM);

  const hasSubSegment =
    Boolean(selectedRange) &&
    (selectedRange![0] > 0.2 || selectedRange![1] < stage.distanceKm - 0.2);
  const segStartX = hasSubSegment ? toX(selectedRange![0]) : PAD_L;
  const segEndX = hasSubSegment ? toX(selectedRange![1]) : CHART_WIDTH - PAD_R;

  const startAxisLabel = `0 km · ${locStage.startTown}`;
  const finishAxisLabel = `${stage.distanceKm} km · ${locStage.finishTown}`;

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
        ref={containerRef}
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
        onPointerEnter={refreshRect}
        onPointerDown={(e) => {
          refreshRect();
          try {
            e.currentTarget.setPointerCapture?.(e.pointerId);
          } catch {
            // Ignore synthetic events without active pointer
          }
          scrubToClientX(e.clientX);
        }}
        onPointerMove={(e) => scrubToClientX(e.clientX)}
        onPointerUp={(e) => {
          try {
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {
            // Ignore
          }
        }}
        className="relative cursor-ew-resize touch-pan-y select-none rounded focus-visible:outline-2"
      >
        <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="w-full h-auto overflow-visible">
          {/* Selected Segment Highlight Band */}
          {hasSubSegment && (
            <g aria-hidden="true">
              <rect
                x={segStartX}
                y={PAD_T - 2}
                width={Math.max(4, segEndX - segStartX)}
                height={PLOT_H + 2}
                fill="rgba(214, 40, 40, 0.11)"
                stroke="rgba(214, 40, 40, 0.55)"
                strokeWidth="1"
                strokeDasharray="3 2"
              />
              <text
                x={Math.max(PAD_L + 16, segStartX + 4)}
                y={PAD_T + 9}
                textAnchor="start"
                className="fill-[#A81B1B] font-mono-telemetry text-[8px] font-semibold uppercase"
              >
                {t.chart.segmentStart}
              </text>
              <text
                x={Math.min(CHART_WIDTH - PAD_R - 4, segEndX - 4)}
                y={PAD_T + 9}
                textAnchor="end"
                className="fill-[#A81B1B] font-mono-telemetry text-[8px] font-semibold uppercase"
              >
                {t.chart.segmentEnd}
              </text>
            </g>
          )}

          {/* Memoized Static Chart Geometry */}
          <StaticProfileSvg
            gradId={gradId}
            visibleGrids={visibleGrids}
            areaPath={areaPath}
            linePath={linePath}
            climbBadges={climbBadges}
            startAxisLabel={startAxisLabel}
            finishAxisLabel={finishAxisLabel}
            onSelectClimbKm={handleSelectClimbKm}
          />

          {/* Interactive Scrubber Cursor & Top Handle Pill */}
          <g className="cursor-ew-resize pointer-events-none" aria-hidden="true">
            <line
              x1={activeX}
              y1={PAD_T - 8}
              x2={activeX}
              y2={PAD_T + PLOT_H}
              stroke="#111110"
              strokeWidth="1.2"
              strokeOpacity="0.55"
            />
            <rect
              x={activeX - 11}
              y={PAD_T - 17}
              width="22"
              height="11"
              rx="5.5"
              fill="#111110"
              stroke="#FAF8F4"
              strokeWidth="1"
            />
            <line
              x1={activeX - 2.5}
              y1={PAD_T - 13.5}
              x2={activeX - 2.5}
              y2={PAD_T - 9.5}
              stroke="#FFD400"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <line
              x1={activeX + 2.5}
              y1={PAD_T - 13.5}
              x2={activeX + 2.5}
              y2={PAD_T - 9.5}
              stroke="#FFD400"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <circle
              cx={activeX}
              cy={activeY}
              r="4.5"
              fill="#FFD400"
              stroke="#111110"
              strokeWidth="1.75"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

