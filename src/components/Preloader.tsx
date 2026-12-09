import { Loader2, Map as MapIcon } from 'lucide-react';
import type { TourYear } from '../data/types';
import { useI18n } from '../i18n/I18nContext';

export type MapStatus = 'loading' | 'updating' | 'switching' | 'ready' | 'fallback';

export interface MapStatusPillProps {
  status: MapStatus;
  year: TourYear;
}

export function MapStatusPill({ status, year }: MapStatusPillProps) {
  const { t } = useI18n();

  if (status === 'ready') {
    return null;
  }

  let label: string;
  switch (status) {
    case 'loading':
      label = t.app.mapLoadingTerrain;
      break;
    case 'updating':
      label = t.app.mapUpdatingTiles;
      break;
    case 'switching':
      label = t.app.mapSwitchingEdition(year);
      break;
    case 'fallback':
      label = t.app.mapFallbackMode;
      break;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed top-[58px] sm:top-[68px] left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-1.5rem)]"
    >
      <div className="toast-enter inline-flex items-center gap-2 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] px-3 py-1 backdrop-blur-md shadow-sm font-mono-telemetry text-[11px] tracking-[0.04em] text-[var(--ink)] whitespace-nowrap">
        {status === 'switching' ? (
          <Loader2
            className="h-3 w-3 shrink-0 animate-spin motion-reduce:animate-none text-[var(--ink)]"
            aria-hidden="true"
          />
        ) : status === 'fallback' ? (
          <MapIcon className="h-3 w-3 shrink-0 text-[var(--jaune-ink)]" aria-hidden="true" />
        ) : (
          <span
            className="pulse-dot inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--jaune)] ring-1 ring-[var(--ink)]"
            aria-hidden="true"
          />
        )}
        <span className="truncate">{label}</span>
      </div>
    </div>
  );
}

export const Preloader = MapStatusPill;
