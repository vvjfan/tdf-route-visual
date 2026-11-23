import { useRef, useState } from 'react';
import type { Stage, TourEdition } from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedRestDay, getLocalizedStage } from '../i18n/localization';

export type ScrubberFilter = 'all' | 'mountain' | 'hilly' | 'flat' | 'tt' | 'watchlist';

interface StageScrubberProps {
  edition: TourEdition;
  activeStage: number;
  activeFilter: ScrubberFilter;
  matchingStages: Set<number> | null;
  watchlist: Set<number>;
  onSelectStage: (stage: number) => void;
  onChangeFilter: (filter: ScrubberFilter) => void;
}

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
  const [dragging, setDragging] = useState(false);
  const [hoveredStage, setHoveredStage] = useState<Stage | null>(null);

  const pickStageFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const buttons = track.querySelectorAll<HTMLElement>('[data-stage-num]');
    let bestNum = activeStage;
    let bestDist = Infinity;
    buttons.forEach((btn) => {
      const rect = btn.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(clientX - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestNum = Number(btn.dataset.stageNum);
      }
    });
    if (!Number.isNaN(bestNum) && bestNum !== activeStage) {
      onSelectStage(bestNum);
    }
  };

  const hoveredLoc = hoveredStage ? getLocalizedStage(edition.year, hoveredStage, locale) : null;

  return (
    <nav
      aria-label={t.scrubber.navAria}
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 border-t border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] backdrop-blur-md"
    >
      {/* Hover preview pill */}
      {hoveredStage && hoveredLoc && (
        <div
          className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-2 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-3 py-1 text-[11px] font-mono-telemetry text-[var(--paper-elevated)] shadow-md whitespace-nowrap"
          role="status"
        >
          <span className="text-[var(--jaune)] font-semibold">
            {t.scrubber.hoverStageCode(hoveredStage.number)}
          </span>
          <span>
            {hoveredLoc.startTown} → {hoveredLoc.finishTown}
          </span>
          <span className="text-white/60">·</span>
          <span>{hoveredStage.distanceKm} km</span>
          <span className="text-white/60">·</span>
          <span>{t.scrubber.hoverGain(hoveredStage.elevationGainM.toLocaleString())}</span>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 pt-2 pb-2.5">
        {/* Compact filter tabs */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ink-hairline)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex items-center gap-1 w-full sm:w-auto justify-between sm:justify-start">
            {t.scrubber.filters.map((opt) => {
              const selected = activeFilter === opt.id;
              const desktopLabel =
                opt.id === 'watchlist'
                  ? t.scrubber.watchlistDesktopLabel(watchlist.size)
                  : opt.label;
              const mobileLabel =
                opt.id === 'watchlist'
                  ? t.scrubber.watchlistMobileLabel(watchlist.size)
                  : opt.shortLabel;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeFilter(opt.id)}
                  className={`shrink-0 rounded-full px-2 sm:px-2.5 py-0.5 font-mono-telemetry text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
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
          </div>

          <span className="hidden md:inline font-mono-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] shrink-0">
            {t.scrubber.dragHint}
          </span>
        </div>

        {/* 21 Proportional Elevation Bars + 00 Overview + Rest Day Dividers */}
        <div
          ref={trackRef}
          className="mt-2 flex items-end gap-1 sm:gap-1.5 h-12 select-none touch-none"
          onPointerDown={(e) => {
            setDragging(true);
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            pickStageFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (dragging) pickStageFromClientX(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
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
            />
            <span className="font-mono-telemetry text-[9px] font-semibold leading-none">
              00
            </span>
          </button>

          {edition.stages.map((stage) => {
            const locStage = getLocalizedStage(edition.year, stage, locale);
            const isActive = activeStage === stage.number;
            const isMatch = !matchingStages || matchingStages.has(stage.number);
            const isStarred = watchlist.has(stage.number);
            const barPx = Math.max(
              8,
              Math.round((stage.elevationGainM / edition.metadata.maxStageGainM) * 32),
            );
            const restIdx = edition.restDays.findIndex((r) => r.afterStage === stage.number);
            const restAfter =
              restIdx !== -1
                ? getLocalizedRestDay(edition.year, edition.restDays[restIdx], locale)
                : null;

            return (
              <div key={stage.number} className="contents">
                <button
                  type="button"
                  data-stage-num={stage.number}
                  onClick={() => onSelectStage(stage.number)}
                  onMouseEnter={() => setHoveredStage(stage)}
                  onMouseLeave={() => setHoveredStage(null)}
                  aria-label={t.scrubber.stageAria(
                    stage.number,
                    locStage.startTown,
                    locStage.finishTown,
                    stage.elevationGainM,
                  )}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex-1 min-w-0 h-full flex flex-col items-center justify-end pb-0.5 rounded-t transition-opacity cursor-pointer ${
                    isMatch ? 'opacity-100' : 'opacity-25 hover:opacity-70'
                  }`}
                >
                  {isStarred && (
                    <span
                      className="mb-0.5 h-1 w-1 rounded-full bg-[var(--jaune-ink)]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`w-full max-w-[26px] rounded-t-[2px] border transition-all ${
                      isActive
                        ? 'bg-[var(--jaune)] border-[var(--ink)]'
                        : stage.type === 'mountain'
                          ? 'bg-[var(--ink)]/80 border-transparent group-hover:bg-[var(--ink)]'
                          : 'bg-[var(--ink)]/35 border-transparent group-hover:bg-[var(--ink)]/70'
                    }`}
                    style={{ height: `${barPx}px` }}
                  />
                  <span
                    className={`mt-1 font-mono-telemetry text-[9px] leading-none ${
                      isActive
                        ? 'font-bold text-[var(--ink)]'
                        : 'text-[var(--ink-muted)] group-hover:text-[var(--ink)]'
                    }`}
                  >
                    {String(stage.number).padStart(2, '0')}
                  </span>
                </button>

                {restAfter && (
                  <div
                    className="hidden sm:flex flex-col items-center justify-end h-full px-1 text-[var(--ink-muted)]"
                    title={t.scrubber.restDayTitle(restIdx + 1, restAfter.dateLabel)}
                    aria-hidden="true"
                  >
                    <span className="w-px h-6 bg-[var(--ink-hairline-strong)] mb-1" />
                    <span className="font-mono-telemetry text-[8px] uppercase opacity-70">
                      {t.scrubber.restDayShort(restIdx + 1)}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
