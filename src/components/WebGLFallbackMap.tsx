import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getStageTypeAccent,
  type FallbackMapBounds,
  type Stage,
  type TourEdition,
} from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedStage } from '../i18n/localization';

export interface WebGLFallbackMapProps {
  edition: TourEdition;
  activeStage: number;
  matchingStages: Set<number> | null;
  showStatusBadge?: boolean;
  onSelectStage: (stage: number) => void;
}

const COASTLINE_SEGMENTS_LONLAT: [number, number][][] = [
  // French Atlantic & Biscay coastline
  [
    [-3.10, 43.42], [-1.98, 43.33], [-1.56, 43.49], [-1.26, 44.66],
    [-1.06, 45.62], [-1.22, 46.16], [-2.28, 47.25], [-3.12, 47.48],
    [-4.74, 48.04], [-4.56, 48.42], [-3.98, 48.72], [-2.80, 48.55],
    [-2.02, 48.66], [-1.52, 48.64], [-1.92, 49.68], [-1.20, 49.42],
    [0.10, 49.49], [1.08, 49.93], [1.62, 50.65], [1.86, 50.96],
    [2.38, 51.05], [3.10, 51.28],
  ],
  // Mediterranean & Catalan coastline
  [
    [0.50, 40.55], [0.82, 40.70], [1.24, 41.10], [1.72, 41.21],
    [2.19, 41.37], [3.05, 41.85], [3.16, 42.44], [3.04, 42.98],
    [3.50, 43.30], [4.60, 43.45], [5.37, 43.29], [6.12, 43.08],
    [7.27, 43.70], [7.60, 43.82], [8.93, 44.40],
  ],
  // Great Britain coastline (Scotland, England & Wales)
  [
    [-3.10, 55.98], [-2.12, 55.78], [-1.42, 55.02], [-0.40, 54.12],
    [0.15, 53.55], [1.72, 52.62], [1.38, 51.38], [0.25, 50.76],
    [-2.45, 50.62], [-5.68, 50.08], [-4.95, 51.72], [-3.18, 51.45],
    [-4.12, 52.42], [-4.72, 53.30], [-3.05, 53.45], [-3.08, 54.08],
    [-3.60, 54.52], [-3.32, 54.92], [-4.95, 54.82], [-4.86, 55.95],
    [-5.45, 56.82], [-3.10, 57.68], [-2.05, 57.15], [-2.78, 56.25],
    [-3.10, 55.98],
  ],
];

function projectToSvg(
  [lon, lat]: [number, number],
  bounds: FallbackMapBounds,
): [number, number] {
  const x = ((lon - bounds.lonMin) / (bounds.lonMax - bounds.lonMin)) * 1000;
  const y = (1 - (lat - bounds.latMin) / (bounds.latMax - bounds.latMin)) * 880;
  return [x, y];
}

function stagePath(stage: Stage, bounds: FallbackMapBounds): string {
  return stage.waypoints
    .map((wp, idx) => {
      const [x, y] = projectToSvg(wp, bounds);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function WebGLFallbackMap({
  edition,
  activeStage,
  matchingStages,
  showStatusBadge = false,
  onSelectStage,
}: WebGLFallbackMapProps) {
  const { locale, t, zhVersion } = useI18n();
  const bounds = edition.fallbackBounds;

  const containerRef = useRef<HTMLDivElement>(null);
  const containerRectRef = useRef<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  const [hovered, setHovered] = useState<{
    stage: Stage;
    x: number;
    y: number;
  } | null>(null);

  const refreshRect = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      containerRectRef.current = {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      };
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    refreshRect();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => refreshRect());
    ro.observe(el);
    return () => ro.disconnect();
  }, [refreshRect]);

  const coastlinePaths = useMemo(
    () =>
      COASTLINE_SEGMENTS_LONLAT.map((seg) =>
        seg
          .map((wp, i) => {
            const [x, y] = projectToSvg(wp, bounds);
            return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(' '),
      ),
    [bounds],
  );

  const stageGeoms = useMemo(
    () =>
      edition.stages.map((stage) => {
        const d = stagePath(stage, bounds);
        const [fx, fy] = projectToSvg(
          stage.waypoints[stage.waypoints.length - 1],
          bounds,
        );
        const accent = getStageTypeAccent(stage.type);
        return { stage, d, fx, fy, color: accent.dotColor };
      }),
    [edition.stages, bounds],
  );

  const activeGeom = useMemo(
    () => stageGeoms.find((g) => g.stage.number === activeStage) ?? null,
    [stageGeoms, activeStage],
  );

  const hoveredLoc = useMemo(
    () => (hovered ? getLocalizedStage(edition.year, hovered.stage, locale) : null),
    [edition.year, hovered, locale, zhVersion],
  );

  const rectW = containerRectRef.current?.width ?? 1000;
  const rectH = containerRectRef.current?.height ?? 720;
  const tooltipLeft = hovered
    ? Math.max(150, Math.min(rectW - 150, hovered.x))
    : 0;
  const tooltipTop = hovered
    ? Math.max(118, Math.min(rectH - 130, hovered.y - 16))
    : 0;

  return (
    <div
      ref={containerRef}
      onMouseEnter={refreshRect}
      className="relative w-full h-full flex items-center justify-center bg-[var(--paper)] overflow-hidden select-none"
      aria-label={t.fallbackMap.ariaLabel(edition.year)}
    >
      {/* Optional standalone fallback mode status badge (disabled when App renders MapStatusPill) */}
      {showStatusBadge && (
        <div
          role="status"
          className="pointer-events-none absolute top-[68px] sm:top-20 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)]/95 px-3 py-1 backdrop-blur-md shadow-sm whitespace-nowrap max-w-[calc(100vw-2rem)]"
        >
          <span
            className="h-2 w-2 rounded-full bg-[var(--jaune)] border border-[var(--ink)] shrink-0"
            aria-hidden="true"
          />
          <span className="font-mono-telemetry text-[10px] sm:text-[11px] font-medium text-[var(--ink)] truncate">
            {t.app.mapFallbackMode}
          </span>
        </div>
      )}

      {/* Floating hover / keyboard focus tooltip */}
      {hovered && hoveredLoc && (
        <div
          role="tooltip"
          style={{
            left: `${tooltipLeft}px`,
            top: `${tooltipTop}px`,
            transform: 'translate(-50%, -100%)',
          }}
          className="pointer-events-none absolute z-30 flex items-center gap-2 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-3 py-1.5 text-[11px] font-mono-telemetry text-[var(--paper-elevated)] shadow-lg whitespace-nowrap"
        >
          <span
            className="h-2 w-2 rounded-full shrink-0 border border-white/30"
            style={{ backgroundColor: getStageTypeAccent(hovered.stage.type).dotColor }}
            aria-hidden="true"
          />
          <span className="text-[var(--jaune)] font-semibold">
            {locale === 'zh-CN'
              ? `第 ${String(hovered.stage.number).padStart(2, '0')} 赛段`
              : `Stage ${String(hovered.stage.number).padStart(2, '0')}`}
          </span>
          <span className="text-white/50">·</span>
          <span className="font-sans font-medium">
            {hoveredLoc.startTown} → {hoveredLoc.finishTown}
          </span>
          <span className="text-white/50">·</span>
          <span>{hovered.stage.distanceKm.toFixed(1)} km</span>
          <span className="text-white/50">·</span>
          <span>{t.scheduleModal.gainLabel(hovered.stage.elevationGainM.toLocaleString())}</span>
        </div>
      )}

      <svg
        viewBox="0 0 1000 880"
        className="w-full h-full max-w-[1100px] max-h-[82dvh] opacity-95"
      >
        {[200, 400, 600, 800].map((gx) => (
          <line
            key={`gx-${gx}`}
            x1={gx}
            y1={0}
            x2={gx}
            y2={880}
            stroke="#111110"
            strokeOpacity={0.05}
            strokeWidth={1}
          />
        ))}
        {[176, 352, 528, 704].map((gy) => (
          <line
            key={`gy-${gy}`}
            x1={0}
            y1={gy}
            x2={1000}
            y2={gy}
            stroke="#111110"
            strokeOpacity={0.05}
            strokeWidth={1}
          />
        ))}

        {coastlinePaths.map((d, idx) => (
          <path
            key={`coast-${idx}`}
            d={d}
            fill="none"
            stroke="#111110"
            strokeOpacity={0.28}
            strokeWidth={1.6}
          />
        ))}

        {stageGeoms.map(({ stage, d, fx, fy, color }) => {
          const isActive = stage.number === activeStage;
          const isHovered = hovered?.stage.number === stage.number;
          const isMatch = !matchingStages || matchingStages.has(stage.number);
          const locStage = getLocalizedStage(edition.year, stage, locale);

          return (
            <g
              key={stage.number}
              role="button"
              tabIndex={0}
              aria-label={t.scrubber.stageAria(
                stage.number,
                locStage.startTown,
                locStage.finishTown,
                stage.elevationGainM,
              )}
              className="cursor-pointer focus:outline-none"
              onClick={() => onSelectStage(stage.number)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectStage(stage.number);
                }
              }}
              onMouseEnter={(e) => {
                refreshRect();
                const r = containerRectRef.current;
                if (!r) return;
                setHovered({
                  stage,
                  x: e.clientX - r.left,
                  y: e.clientY - r.top,
                });
              }}
              onMouseMove={(e) => {
                const r = containerRectRef.current;
                if (!r) return;
                setHovered({
                  stage,
                  x: e.clientX - r.left,
                  y: e.clientY - r.top,
                });
              }}
              onMouseLeave={() => {
                setHovered((curr) => (curr?.stage.number === stage.number ? null : curr));
              }}
              onFocus={(e) => {
                refreshRect();
                const r = containerRectRef.current;
                if (!r) return;
                const elRect = e.currentTarget.getBoundingClientRect();
                setHovered({
                  stage,
                  x: elRect.left + elRect.width / 2 - r.left,
                  y: elRect.top - r.top,
                });
              }}
              onBlur={() => {
                setHovered((curr) => (curr?.stage.number === stage.number ? null : curr));
              }}
            >
              {/* Generous invisible hit stroke */}
              <path
                d={d}
                fill="none"
                stroke="transparent"
                strokeWidth={12}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {activeStage === 0 ? (
                <>
                  <path
                    d={d}
                    fill="none"
                    stroke={isMatch || isHovered ? '#FFD400' : '#7C786E'}
                    strokeOpacity={isHovered ? 1 : isMatch ? 0.95 : 0.2}
                    strokeWidth={isHovered ? 3.5 : 2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={fx}
                    cy={fy}
                    r={isHovered ? 4.5 : 3}
                    fill={isMatch || isHovered ? '#FFD400' : '#7C786E'}
                    stroke={isHovered ? '#111110' : 'none'}
                    strokeWidth={isHovered ? 1.5 : 0}
                    opacity={isHovered || isMatch ? 1 : 0.25}
                  />
                </>
              ) : (
                <>
                  <path
                    d={d}
                    fill="none"
                    stroke={isActive ? '#111110' : color}
                    strokeOpacity={isActive ? 1 : isHovered ? 0.95 : isMatch ? 0.62 : 0.14}
                    strokeWidth={isActive ? 6 : isHovered ? 4 : 2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={fx}
                    cy={fy}
                    r={isActive ? 6 : isHovered ? 4.5 : 3}
                    fill={isActive ? '#FFD400' : color}
                    stroke="#111110"
                    strokeWidth={isActive || isHovered ? 1.5 : 0.6}
                    opacity={isActive || isHovered || isMatch ? 1 : 0.25}
                  />
                </>
              )}
            </g>
          );
        })}

        {/* Active Stage Yellow Core Overlay rendered above all stage lines */}
        {activeGeom && (
          <g className="pointer-events-none" aria-hidden="true">
            <path
              d={activeGeom.d}
              fill="none"
              stroke="#FFD400"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx={activeGeom.fx}
              cy={activeGeom.fy}
              r={6}
              fill="#FFD400"
              stroke="#111110"
              strokeWidth={1.5}
            />
          </g>
        )}
      </svg>
    </div>
  );
}

