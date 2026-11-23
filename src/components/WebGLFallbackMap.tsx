import type { FallbackMapBounds, Stage, TourEdition } from '../data/types';
import { useI18n } from '../i18n/I18nContext';

interface WebGLFallbackMapProps {
  edition: TourEdition;
  activeStage: number;
  matchingStages: Set<number> | null;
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
  onSelectStage,
}: WebGLFallbackMapProps) {
  const { t } = useI18n();
  const bounds = edition.fallbackBounds;

  return (
    <div
      className="relative w-full h-full flex items-center justify-center bg-[var(--paper)] overflow-hidden select-none"
      aria-label={t.fallbackMap.ariaLabel(edition.year)}
    >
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

        {COASTLINE_SEGMENTS_LONLAT.map((seg, idx) => {
          const d = seg
            .map((wp, i) => {
              const [x, y] = projectToSvg(wp, bounds);
              return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <path
              key={`coast-${idx}`}
              d={d}
              fill="none"
              stroke="#111110"
              strokeOpacity={0.28}
              strokeWidth={1.6}
            />
          );
        })}

        {edition.stages.map((stage) => {
          const isActive = stage.number === activeStage;
          const isMatch = !matchingStages || matchingStages.has(stage.number);
          const d = stagePath(stage, bounds);
          const [fx, fy] = projectToSvg(
            stage.waypoints[stage.waypoints.length - 1],
            bounds,
          );

          return (
            <g
              key={stage.number}
              className="cursor-pointer"
              onClick={() => onSelectStage(stage.number)}
            >
              <path
                d={d}
                fill="none"
                stroke="#111110"
                strokeOpacity={isActive ? 1 : isMatch ? 0.45 : 0.1}
                strokeWidth={isActive ? 5.5 : 2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {isActive && (
                <path
                  d={d}
                  fill="none"
                  stroke="#FFD400"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              <circle
                cx={fx}
                cy={fy}
                r={isActive ? 6 : 3}
                fill={isActive ? '#FFD400' : '#111110'}
                stroke="#111110"
                strokeWidth={isActive ? 1.5 : 0}
                opacity={isMatch ? 1 : 0.25}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
