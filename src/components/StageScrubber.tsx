import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Climb, RestDay, Stage, StageType, TourEdition } from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import {
  formatClimbCategory,
  getLocalizedRestDay,
  getLocalizedStage,
  getLocalizedStageTypeLabel,
} from '../i18n/localization';
import type { Locale } from '../i18n/messages';

export type ScrubberFilter = 'all' | 'mountain' | 'hilly' | 'flat' | 'tt' | 'watchlist';

export interface StageScrubberProps {
  edition: TourEdition;
  activeStage: number;
  activeFilter: ScrubberFilter;
  matchingStages: Set<number> | null;
  watchlist: Set<number>;
  onSelectStage: (stage: number) => void;
  onChangeFilter: (filter: ScrubberFilter) => void;
}

const STAGE_TYPE_BAR_COLORS: Record<StageType, string> = {
  mountain: '#D62828',
  hilly: '#B88B00',
  flat: '#1B7A43',
  itt: '#1E4D8C',
  ttt: '#1E4D8C',
};

const CLIMB_RANK: Record<Climb['category'], number> = {
  HC: 5,
  '1': 4,
  '2': 3,
  '3': 2,
  '4': 1,
};

function getPrimaryClimb(climbs: Climb[]): Climb | null {
  if (climbs.length === 0) return null;
  let best = climbs[0];
  for (let i = 1; i < climbs.length; i++) {
    const c = climbs[i];
    const rDiff = CLIMB_RANK[c.category] - CLIMB_RANK[best.category];
    if (rDiff > 0 || (rDiff === 0 && c.altitudeM > best.altitudeM)) {
      best = c;
    }
  }
  return best;
}

interface StageBarProps {
  stage: Stage;
  startTown: string;
  finishTown: string;
  ariaLabel: string;
  barPx: number;
  isActive: boolean;
  isMatch: boolean;
  isStarred: boolean;
  restBadge: {
    index: number;
    shortLabel: string;
    title: string;
  } | null;
  onSelect: (stageNum: number) => void;
  onHoverEnter: (stage: Stage, centerX: number) => void;
  onHoverLeave: () => void;
}

const StageBar = memo(function StageBar({
  stage,
  startTown,
  finishTown,
  ariaLabel,
  barPx,
  isActive,
  isMatch,
  isStarred,
  restBadge,
  onSelect,
  onHoverEnter,
  onHoverLeave,
}: StageBarProps) {
  const typeColor = STAGE_TYPE_BAR_COLORS[stage.type];
  const stageLabel = String(stage.number).padStart(2, '0');

  return (
    <div className="contents">
      <button
        type="button"
        data-stage-num={stage.number}
        onClick={() => onSelect(stage.number)}
        onMouseEnter={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          onHoverEnter(stage, rect.left + rect.width / 2);
        }}
        onMouseLeave={onHoverLeave}
        onFocus={(e) => {
          if (!e.currentTarget.matches(':focus-visible')) return;
          const rect = e.currentTarget.getBoundingClientRect();
          onHoverEnter(stage, rect.left + rect.width / 2);
        }}
        onBlur={onHoverLeave}
        aria-label={ariaLabel}
        aria-current={isActive ? 'page' : undefined}
        title={`${stageLabel} · ${startTown} → ${finishTown}`}
        className={`group relative flex-1 min-w-0 h-full flex flex-col items-center justify-end rounded-t transition-opacity cursor-pointer ${
          isMatch ? 'opacity-100' : 'opacity-25 hover:opacity-70'
        }`}
      >
        {/* Summit Finish Triangle / Watchlist Dot */}
        <span
          className="flex items-center justify-center gap-0.5 h-2.5 mb-0.5"
          aria-hidden="true"
        >
          {stage.isSummitFinish && (
            <span className="text-[7px] leading-none text-[#D62828]">▲</span>
          )}
          {isStarred && (
            <span className="h-1 w-1 rounded-full bg-[var(--jaune-ink)]" />
          )}
        </span>

        {/* Elevation Proportional Bar */}
        <span
          className={`w-full max-w-[26px] rounded-t-[2px] border transition-all ${
            isActive
              ? 'bg-[#FFD400] border-[#111110] shadow-[0_1px_0_rgba(17,17,16,0.2)]'
              : 'border-transparent opacity-80 group-hover:opacity-100 group-hover:border-[#111110]/40'
          }`}
          style={{
            height: `${barPx}px`,
            backgroundColor: isActive ? '#FFD400' : typeColor,
          }}
        />

        {/* Stage Number */}
        <span
          className={`mt-1 font-mono-telemetry text-[9px] leading-none ${
            isActive
              ? 'font-bold text-[var(--ink)]'
              : 'text-[var(--ink-muted)] group-hover:text-[var(--ink)]'
          }`}
        >
          {stageLabel}
        </span>

        {/* Crisp Active Marker Dot */}
        <span className="mt-0.5 flex h-1.5 items-center justify-center" aria-hidden="true">
          {isActive && <span className="h-1 w-1 rounded-full bg-[#111110]" />}
        </span>
      </button>

      {restBadge && (
        <div
          className="hidden sm:flex flex-col items-center justify-end h-full px-1 pb-2 text-[var(--ink-muted)]"
          title={restBadge.title}
          aria-hidden="true"
        >
          <span className="w-px h-6 bg-[var(--ink-hairline-strong)] mb-1" />
          <span className="font-mono-telemetry text-[8px] uppercase opacity-75">
            {restBadge.shortLabel}
          </span>
        </div>
      )}
    </div>
  );
});

export function StageScrubber({
  edition,
  activeStage,
  activeFilter,
  matchingStages,
  watchlist,
  onSelectStage,
  onChangeFilter,
}: StageScrubberProps) {
  const { locale, t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const stageCentersRef = useRef<{ stageNum: number; centerX: number }[]>([]);
  const draggingRef = useRef(false);
  const lastPickedRef = useRef<number>(activeStage);

  const [hoveredState, setHoveredState] = useState<{
    stage: Stage;
    anchorX: number;
  } | null>(null);
  const [clampedLeftPx, setClampedLeftPx] = useState<number | null>(null);

  lastPickedRef.current = activeStage;

  const filterCounts = useMemo<Record<ScrubberFilter, number>>(() => {
    let mountain = 0;
    let hilly = 0;
    let flat = 0;
    let tt = 0;
    for (const s of edition.stages) {
      if (s.type === 'mountain') mountain++;
      else if (s.type === 'hilly') hilly++;
      else if (s.type === 'flat') flat++;
      else if (s.type === 'itt' || s.type === 'ttt') tt++;
    }
    return {
      all: edition.stages.length,
      mountain,
      hilly,
      flat,
      tt,
      watchlist: watchlist.size,
    };
  }, [edition.stages, watchlist.size]);

  const restDayByAfterStage = useMemo(() => {
    const map = new Map<number, { restIdx: number; restDay: RestDay }>();
    edition.restDays.forEach((rd, idx) => {
      map.set(rd.afterStage, { restIdx: idx + 1, restDay: rd });
    });
    return map;
  }, [edition.restDays]);

  const cacheStageCenters = useCallback(() => {
    const track = trackRef.current;
    if (!track) {
      stageCentersRef.current = [];
      return;
    }
    const buttons = track.querySelectorAll<HTMLElement>('[data-stage-num]');
    const cached: { stageNum: number; centerX: number }[] = [];
    buttons.forEach((btn) => {
      const stageNum = Number(btn.dataset.stageNum);
      if (Number.isNaN(stageNum)) return;
      const rect = btn.getBoundingClientRect();
      cached.push({ stageNum, centerX: rect.left + rect.width / 2 });
    });
    stageCentersRef.current = cached;
  }, []);

  const pickStageFromCachedCenters = useCallback(
    (clientX: number) => {
      const centers = stageCentersRef.current;
      if (centers.length === 0) return;

      let bestNum = lastPickedRef.current;
      let bestDist = Infinity;
      for (let i = 0; i < centers.length; i++) {
        const dist = Math.abs(clientX - centers[i].centerX);
        if (dist < bestDist) {
          bestDist = dist;
          bestNum = centers[i].stageNum;
        }
      }
      if (bestNum !== lastPickedRef.current) {
        lastPickedRef.current = bestNum;
        onSelectStage(bestNum);
      }
    },
    [onSelectStage],
  );

  const handleHoverEnter = useCallback((stage: Stage, centerX: number) => {
    if (draggingRef.current) return;
    setHoveredState({ stage, anchorX: centerX });
  }, []);

  const handleHoverLeave = useCallback(() => {
    setHoveredState(null);
  }, []);

  // Clamp hover preview horizontally inside the viewport without forcing reflows during drag
  useLayoutEffect(() => {
    if (!hoveredState) {
      setClampedLeftPx(null);
      return;
    }
    const el = previewRef.current;
    const vw = window.innerWidth;
    if (!el) {
      setClampedLeftPx(hoveredState.anchorX);
      return;
    }
    const halfW = el.offsetWidth / 2;
    const minLeft = halfW + 12;
    const maxLeft = Math.max(minLeft, vw - halfW - 12);
    setClampedLeftPx(Math.min(maxLeft, Math.max(minLeft, hoveredState.anchorX)));
  }, [hoveredState]);

  const hoveredStage = hoveredState?.stage ?? null;
  const hoveredLoc = hoveredStage
    ? getLocalizedStage(edition.year, hoveredStage, locale)
    : null;
  const hoveredPrimaryClimb = hoveredLoc ? getPrimaryClimb(hoveredLoc.climbs) : null;
  const hoveredTypeColor = hoveredStage ? STAGE_TYPE_BAR_COLORS[hoveredStage.type] : '#111110';

  const formatPrimaryClimb = (climb: Climb, loc: Locale) =>
    `${climb.name} (${formatClimbCategory(climb.category, loc)})`;

  return (
    <nav
      aria-label={t.scrubber.navAria}
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 border-t border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] backdrop-blur-md"
    >
      {/* Anchored Hover Preview Card */}
      {hoveredStage && hoveredLoc && (
        <div
          ref={previewRef}
          style={{
            left: `${clampedLeftPx ?? hoveredState?.anchorX ?? 0}px`,
          }}
          className="pointer-events-none fixed bottom-[106px] sm:bottom-[114px] -translate-x-1/2 hidden sm:flex flex-col gap-1 rounded-xl border border-[var(--ink)] bg-[var(--ink)] px-3.5 py-2 text-[11px] font-mono-telemetry text-[var(--paper-elevated)] shadow-lg whitespace-nowrap max-w-[calc(100vw-24px)]"
          role="status"
        >
          <div className="flex items-center gap-2">
            <span className="text-[var(--jaune)] font-semibold">
              {t.scrubber.hoverStageCode(hoveredStage.number)}
            </span>
            <span className="text-white/70">{hoveredLoc.dateLabel}</span>
            <span className="text-white/40">·</span>
            <span className="font-sans font-semibold text-white truncate max-w-[260px]">
              {hoveredLoc.startTown} → {hoveredLoc.finishTown}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.2 text-[10px] text-white/95">
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: hoveredTypeColor }}
                aria-hidden="true"
              />
              {getLocalizedStageTypeLabel(hoveredStage.type, locale)}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-white/75">
            <span>{hoveredStage.distanceKm} km</span>
            <span className="text-white/35">·</span>
            <span>{t.scrubber.hoverGain(hoveredStage.elevationGainM.toLocaleString())}</span>
            {hoveredPrimaryClimb && (
              <>
                <span className="text-white/35">·</span>
                <span className="text-[var(--jaune)] truncate max-w-[240px]">
                  {t.scrubber.keyColPrefix}: {formatPrimaryClimb(hoveredPrimaryClimb, locale)}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 pt-2 pb-2">
        {/* Compact Filter Pills + Live Stage Counts + Legend */}
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--ink-hairline)]">
          <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {t.scrubber.filters.map((opt) => {
              const selected = activeFilter === opt.id;
              const count = filterCounts[opt.id];
              const baseLabel = opt.label.replace(/\s*\(\d+\)$/, '');
              const desktopLabel =
                opt.id === 'watchlist'
                  ? t.scrubber.watchlistDesktopLabel(count)
                  : `${baseLabel} (${count})`;
              const mobileLabel =
                opt.id === 'watchlist'
                  ? t.scrubber.watchlistMobileLabel(count)
                  : `${opt.shortLabel} (${count})`;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChangeFilter(opt.id)}
                  className={`shrink-0 rounded-full px-2 sm:px-2.5 py-0.5 font-mono-telemetry text-[10px] uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--ink)] text-[var(--paper-elevated)]'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--paper-sunk)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="sm:hidden">{mobileLabel}</span>
                  <span className="hidden sm:inline">{desktopLabel}</span>
                </button>
              );
            })}

            {activeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onChangeFilter('all')}
                aria-label={t.scrubber.clearFilterAria}
                title={t.scrubber.clearFilterAria}
                className="shrink-0 inline-flex items-center gap-0.5 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-1.5 py-0.5 font-mono-telemetry text-[10px] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
              >
                <X className="h-2.5 w-2.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="hidden lg:flex items-center gap-2 font-mono-telemetry text-[10px] tracking-[0.06em] text-[var(--ink-muted)] shrink-0">
            <span>{t.scrubber.elevationAxisHint}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#B52222] font-medium">
              {t.scrubber.summitMarkerLegend}
            </span>
          </div>
        </div>

        {/* 21 Color-Coded Proportional Elevation Bars + 00 Overview + Rest Day Dividers */}
        <div
          ref={trackRef}
          className="mt-1.5 flex items-end gap-1 sm:gap-1.5 h-14 select-none touch-none"
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            draggingRef.current = true;
            setHoveredState(null);
            try {
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            } catch {
              // Ignore synthetic pointer events without active pointerId
            }
            cacheStageCenters();
            pickStageFromCachedCenters(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) {
              pickStageFromCachedCenters(e.clientX);
            }
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
        >
          {/* Overview 00 */}
          <button
            type="button"
            data-stage-num={0}
            onClick={() => onSelectStage(0)}
            className={`group flex flex-col items-center justify-end h-full px-1.5 sm:px-2 rounded transition-colors cursor-pointer ${
              activeStage === 0
                ? 'bg-[var(--jaune)]/30 text-[var(--ink)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
            aria-label={t.scrubber.overviewAria}
            aria-current={activeStage === 0 ? 'page' : undefined}
          >
            <span
              className={`w-2 h-2 rounded-full border border-[var(--ink)] mb-1.5 ${
                activeStage === 0 ? 'bg-[var(--jaune)]' : 'bg-transparent'
              }`}
              aria-hidden="true"
            />
            <span className="font-mono-telemetry text-[9px] font-semibold leading-none">
              00
            </span>
            <span className="mt-0.5 flex h-1.5 items-center justify-center" aria-hidden="true">
              {activeStage === 0 && <span className="h-1 w-1 rounded-full bg-[#111110]" />}
            </span>
          </button>

          {edition.stages.map((stage) => {
            const locStage = getLocalizedStage(edition.year, stage, locale);
            const isActive = activeStage === stage.number;
            const isMatch = !matchingStages || matchingStages.has(stage.number);
            const isStarred = watchlist.has(stage.number);
            const barPx = Math.max(
              8,
              Math.round((stage.elevationGainM / edition.metadata.maxStageGainM) * 30),
            );
            const restEntry = restDayByAfterStage.get(stage.number);
            const restBadge = restEntry
              ? {
                  index: restEntry.restIdx,
                  shortLabel: t.scrubber.restDayShort(restEntry.restIdx),
                  title: t.scrubber.restDayTitle(
                    restEntry.restIdx,
                    getLocalizedRestDay(edition.year, restEntry.restDay, locale).dateLabel,
                  ),
                }
              : null;

            return (
              <StageBar
                key={stage.number}
                stage={stage}
                startTown={locStage.startTown}
                finishTown={locStage.finishTown}
                ariaLabel={t.scrubber.stageAria(
                  stage.number,
                  locStage.startTown,
                  locStage.finishTown,
                  stage.elevationGainM,
                )}
                barPx={barPx}
                isActive={isActive}
                isMatch={isMatch}
                isStarred={isStarred}
                restBadge={restBadge}
                onSelect={onSelectStage}
                onHoverEnter={handleHoverEnter}
                onHoverLeave={handleHoverLeave}
              />
            );
          })}
        </div>
      </div>
    </nav>
  );
}
