import type { Stage } from '../data/tdf2026';
import { STAGES_2026 } from '../data/tdf2026';
import { useI18n } from '../i18n/I18nContext';

interface WebGLFallbackMapProps {
  activeStage: number;
  matchingStages: Set<number> | null;
  onSelectStage: (stage: number) => void;
}

const FALLBACK_BOUNDS = {
  lonMin: -5.4,
  lonMax: 9.4,
  latMin: 40.4,
  latMax: 51.3,
};

const COASTLINE_SEGMENTS_LONLAT: [number, number][][] = [
  [
    [-3.10, 43.42], [-1.98, 43.33], [-1.56, 43.49], [-1.26, 44.66],
    [-1.06, 45.62], [-1.22, 46.16], [-2.28, 47.25], [-3.12, 47.48],
    [-4.74, 48.04], [-4.56, 48.42], [-3.98, 48.72], [-2.80, 48.55],
    [-2.02, 48.66], [-1.52, 48.64], [-1.92, 49.68], [-1.20, 49.42],
    [0.10, 49.49], [1.08, 49.93], [1.62, 50.65], [1.86, 50.96],
    [2.38, 51.05], [3.10, 51.28],
  ],
  [
    [0.50, 40.55], [0.82, 40.70], [1.24, 41.10], [1.72, 41.21],
    [2.19, 41.37], [3.05, 41.85], [3.16, 42.44], [3.04, 42.98],
    [3.50, 43.30], [4.60, 43.45], [5.37, 43.29], [6.12, 43.08],
    [7.27, 43.70], [7.60, 43.82], [8.93, 44.40],
  ],
];

function projectToSvg([lon, lat]: [number, number]): [number, number] {
  const x = ((lon - FALLBACK_BOUNDS.lonMin) / (FALLBACK_BOUNDS.lonMax - FALLBACK_BOUNDS.lonMin)) * 1000;
  const y = (1 - (lat - FALLBACK_BOUNDS.latMin) / (FALLBACK_BOUNDS.latMax - FALLBACK_BOUNDS.latMin)) * 880;
  return [x, y];
}

function stagePath(stage: Stage): string {
  return stage.waypoints
    .map((wp, idx) => {
      const [x, y] = projectToSvg(wp);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function WebGLFallbackMap({
  activeStage,
  matchingStages,
  onSelectStage,
}: WebGLFallbackMapProps) {
  const { t } = useI18n();

  return (
    <div
      className="relative w-full h-full flex items-center justify-center bg-[var(--paper)] overflow-hidden select-none"
      aria-label={t.fallbackMap.ariaLabel}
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
              const [x, y] = projectToSvg(wp);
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

        {STAGES_2026.map((stage) => {
          const isActive = stage.number === activeStage;
          const isMatch = !matchingStages || matchingStages.has(stage.number);
          const d = stagePath(stage);
          const [fx, fy] = projectToSvg(stage.waypoints[stage.waypoints.length - 1]);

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
