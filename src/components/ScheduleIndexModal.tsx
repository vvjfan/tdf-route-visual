import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  CalendarPlus,
  Compass,
  FileText,
  Mountain,
  Search,
  Star,
  X,
} from 'lucide-react';
import { TOUR_YEARS } from '../data/editions';
import {
  buildElevationProfile,
  buildSparklineSvgPath,
  getStageTypeAccent,
  type RestDay,
  type TourEdition,
  type TourYear,
} from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import {
  ensureAllZhLoaded,
  getLocalizedEditionMetadata,
  getLocalizedRestDay,
  getLocalizedStage,
  getLocalizedStageTypeLabel,
  getStageSearchIndex,
} from '../i18n/localization';
import { formatStageScheduleTimes, useTemporalReady } from '../utils/timezone';
import { attachLightDismiss, closeTopLayer } from '../utils/topLayer';
import type { ScrubberFilter } from './StageScrubber';

export interface ScheduleIndexModalProps {
  open: boolean;
  edition: TourEdition;
  activeStage: number;
  filter: ScrubberFilter;
  watchlist: Set<number>;
  showDualTime: boolean;
  onChangeEdition: (year: TourYear) => void;
  onChangeFilter: (f: ScrubberFilter) => void;
  onToggleWatch: (stageNumber: number) => void;
  onFlyToStage: (stageNumber: number) => void;
  onOpenDossier: (stageNumber: number) => void;
  onExportFullIcs?: () => void;
  onRequestClose: () => void;
}

const FILTER_TAB_ORDER: ScrubberFilter[] = [
  'all',
  'mountain',
  'hilly',
  'flat',
  'tt',
  'watchlist',
];

export function ScheduleIndexModal({
  open,
  edition,
  activeStage,
  filter,
  watchlist,
  showDualTime,
  onChangeEdition,
  onChangeFilter,
  onToggleWatch,
  onFlyToStage,
  onOpenDossier,
  onExportFullIcs,
  onRequestClose,
}: ScheduleIndexModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [mountedBody, setMountedBody] = useState(open);
  const openRef = useRef(open);
  openRef.current = open;

  if (open && !mountedBody) {
    setMountedBody(true);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && mountedBody) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.showModal();
        requestAnimationFrame(() => closeBtnRef.current?.focus());
      }
    } else if (!open && dialog.open) {
      void closeTopLayer(dialog);
    }
  }, [open, mountedBody]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      onRequestClose();
    };

    const handleClose = () => {
      setMountedBody(false);
      if (openRef.current) {
        onRequestClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    const cleanupLightDismiss = attachLightDismiss(dialog, onRequestClose);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      cleanupLightDismiss();
    };
  }, [onRequestClose]);

  return (
    <dialog
      ref={dialogRef}
      className="tdf-modal"
      aria-labelledby="schedule-index-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {mountedBody && (
        <ScheduleIndexBody
          edition={edition}
          activeStage={activeStage}
          filter={filter}
          watchlist={watchlist}
          showDualTime={showDualTime}
          closeBtnRef={closeBtnRef}
          onChangeEdition={onChangeEdition}
          onChangeFilter={onChangeFilter}
          onToggleWatch={onToggleWatch}
          onFlyToStage={onFlyToStage}
          onOpenDossier={onOpenDossier}
          onExportFullIcs={onExportFullIcs}
          onRequestClose={onRequestClose}
        />
      )}
    </dialog>
  );
}

interface ScheduleIndexBodyProps {
  edition: TourEdition;
  activeStage: number;
  filter: ScrubberFilter;
  watchlist: Set<number>;
  showDualTime: boolean;
  closeBtnRef: RefObject<HTMLButtonElement | null>;
  onChangeEdition: (year: TourYear) => void;
  onChangeFilter: (f: ScrubberFilter) => void;
  onToggleWatch: (stageNumber: number) => void;
  onFlyToStage: (stageNumber: number) => void;
  onOpenDossier: (stageNumber: number) => void;
  onExportFullIcs?: () => void;
  onRequestClose: () => void;
}

function ScheduleIndexBody({
  edition,
  activeStage,
  filter,
  watchlist,
  showDualTime,
  closeBtnRef,
  onChangeEdition,
  onChangeFilter,
  onToggleWatch,
  onFlyToStage,
  onOpenDossier,
  onExportFullIcs,
  onRequestClose,
}: ScheduleIndexBodyProps) {
  const { locale, t, zhVersion } = useI18n();
  useTemporalReady();
  const [query, setQuery] = useState('');
  const [zhSearchTick, setZhSearchTick] = useState(0);
  const zhRequestedRef = useRef(false);

  const locMeta = useMemo(
    () => getLocalizedEditionMetadata(edition, locale),
    [edition, locale, zhVersion],
  );

  // Lazily load Chinese localization bundles if user types non-ASCII query while in English locale
  useEffect(() => {
    if (locale !== 'en' || zhRequestedRef.current) return;
    if (!/[^\u0000-\u007f]/.test(query)) return;
    zhRequestedRef.current = true;
    let active = true;
    void ensureAllZhLoaded().then((loaded) => {
      if (active && loaded) {
        setZhSearchTick((v) => v + 1);
      }
    });
    return () => {
      active = false;
    };
  }, [locale, query]);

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

  const searchIndex = useMemo(
    () => getStageSearchIndex(edition.year, edition.stages, locale),
    [edition.year, edition.stages, locale, zhVersion, zhSearchTick],
  );

  const restDayByAfterStage = useMemo(() => {
    const map = new Map<number, RestDay>();
    for (const r of edition.restDays) {
      map.set(r.afterStage, r);
    }
    return map;
  }, [edition.restDays]);

  const filteredStages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return edition.stages.filter((s) => {
      if (filter === 'mountain' && s.type !== 'mountain') return false;
      if (filter === 'hilly' && s.type !== 'hilly') return false;
      if (filter === 'flat' && s.type !== 'flat') return false;
      if (filter === 'tt' && s.type !== 'itt' && s.type !== 'ttt') return false;
      if (filter === 'watchlist' && !watchlist.has(s.number)) return false;

      if (!q) return true;
      const haystack = searchIndex.get(s.number) ?? '';
      return haystack.includes(q);
    });
  }, [edition.stages, filter, watchlist, query, searchIndex]);

  const totalKm = useMemo(
    () => filteredStages.reduce((acc, s) => acc + s.distanceKm, 0),
    [filteredStages],
  );
  const totalGain = useMemo(
    () => filteredStages.reduce((acc, s) => acc + s.elevationGainM, 0),
    [filteredStages],
  );

  const showRestDays = filter === 'all' && query.trim() === '';

  const handleExportFullIcs = () => {
    if (onExportFullIcs) {
      onExportFullIcs();
      return;
    }
    void import('../utils/icsExport').then(({ downloadFullTourIcs }) => {
      downloadFullTourIcs(edition, locale);
    });
  };

  return (
    <>
      {/* Modal Header */}
      <div className="shrink-0 border-b border-[var(--ink-hairline-strong)] bg-[var(--paper)] px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono-telemetry text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
              <span className="inline-block h-2.5 w-2.5 bg-[var(--jaune)] border border-[var(--ink)]" />
              <span>{t.scheduleModal.eyebrow(edition.year, locMeta.edition)}</span>
            </div>
            <h2
              id="schedule-index-title"
              className={`mt-1 font-serif-editorial tracking-tight text-[var(--ink)] ${
                locale === 'zh-CN'
                  ? 'text-2xl sm:text-3xl leading-[1.22]'
                  : 'text-3xl sm:text-4xl leading-none'
              }`}
            >
              {t.scheduleModal.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={t.topBar.editionSwitcherLabel}
              className="inline-flex items-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] p-0.5"
            >
              {TOUR_YEARS.map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => onChangeEdition(y)}
                  aria-pressed={edition.year === y}
                  className="min-w-[44px] min-h-7 rounded-full px-2.5 py-1 font-mono-telemetry text-[11px] font-medium tracking-[0.04em] text-[var(--ink-muted)] hover:text-[var(--ink)] aria-pressed:bg-[var(--ink)] aria-pressed:text-[var(--paper-elevated)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {y}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportFullIcs}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
            >
              <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.scheduleModal.exportFullIcs}</span>
              <span className="sm:hidden">{t.scheduleModal.exportFullIcsShort}</span>
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onRequestClose}
              aria-label={t.scheduleModal.closeAria}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Search + Filter Bar */}
        <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_TAB_ORDER.map((tabId) => {
              const selected = filter === tabId;
              const label =
                tabId === 'watchlist'
                  ? t.scheduleModal.watchlistTabLabel(filterCounts.watchlist)
                  : `${t.scheduleModal.tabs[tabId]} (${filterCounts[tabId]})`;
              return (
                <button
                  key={tabId}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChangeFilter(tabId)}
                  className={`rounded-full px-3 py-1 font-mono-telemetry text-[11px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper-elevated)]'
                      : 'border-[var(--ink-hairline)] bg-[var(--paper-elevated)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.scheduleModal.searchPlaceholder}
                aria-label={t.scheduleModal.searchAria}
                className="w-full rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] py-1.5 pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
              />
            </div>

            <div className="hidden sm:flex items-center gap-2 font-mono-telemetry text-[11px] text-[var(--ink-muted)] whitespace-nowrap">
              <span className="font-semibold text-[var(--ink)]">{filteredStages.length}</span>
              <span>{t.scheduleModal.stagesUnit}</span>
              <span>·</span>
              <span>{totalKm.toFixed(0)} km</span>
              <span>·</span>
              <span>{t.scheduleModal.gainLabel(totalGain.toLocaleString())}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Swiss Timetable */}
      <div className="flex-1 overflow-y-auto swiss-scroll px-4 py-3 sm:px-7 sm:py-4">
        {filteredStages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="font-serif-editorial text-2xl text-[var(--ink)]">
              {t.scheduleModal.emptyTitle}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              {filter === 'watchlist'
                ? t.scheduleModal.emptyWatchlistHint
                : t.scheduleModal.emptyFilterHint}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onChangeFilter('all');
              }}
              className="mt-4 rounded-full border border-[var(--ink)] bg-[var(--jaune)] px-4 py-1.5 text-xs font-semibold text-[var(--ink)] cursor-pointer"
            >
              {t.scheduleModal.resetFilters}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--ink-hairline)]">
            {filteredStages.map((stage) => {
              const locStage = getLocalizedStage(edition.year, stage, locale);
              const isCurrent = stage.number === activeStage;
              const isStarred = watchlist.has(stage.number);
              const accent = getStageTypeAccent(stage.type);
              const profile = buildElevationProfile(stage);
              const { linePath, areaPath } = buildSparklineSvgPath(
                profile,
                130,
                32,
                edition.metadata.maxStageAltitudeM,
              );
              const times = formatStageScheduleTimes(
                stage.dateIso,
                stage.startTimeCest,
                stage.finishTimeCest,
                locale,
              );
              const rawRestAfter = showRestDays
                ? restDayByAfterStage.get(stage.number)
                : undefined;
              const restAfter = rawRestAfter
                ? getLocalizedRestDay(edition.year, rawRestAfter, locale)
                : undefined;

              return (
                <div key={stage.number}>
                  <div
                    className={`grid grid-cols-1 md:grid-cols-[72px_1fr_140px_135px_auto] items-center gap-3 py-3.5 px-2.5 rounded-lg transition-colors ${
                      isCurrent ? 'bg-[var(--jaune)]/15' : 'hover:bg-[var(--paper)]/80'
                    }`}
                  >
                    {/* Stage # & Star */}
                    <div className="flex items-center justify-between md:justify-start gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleWatch(stage.number)}
                        aria-pressed={isStarred}
                        aria-label={t.scheduleModal.toggleWatchAria(stage.number)}
                        className="p-1 rounded-full hover:bg-[var(--paper-sunk)] transition-colors cursor-pointer"
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            isStarred
                              ? 'fill-[var(--jaune)] text-[var(--ink)]'
                              : 'text-[var(--ink-muted)]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <span className="font-mono-telemetry text-sm font-semibold text-[var(--ink)]">
                        {String(stage.number).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Route, Date & Climbs */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onFlyToStage(stage.number)}
                          title={t.dossier.flyToStage(stage.number)}
                          className={`text-left font-serif-editorial text-[var(--ink)] hover:text-[var(--jaune-ink)] hover:underline decoration-[var(--jaune)] decoration-2 underline-offset-4 transition-colors cursor-pointer ${
                            locale === 'zh-CN'
                              ? 'text-lg sm:text-[1.2rem] leading-[1.25]'
                              : 'text-xl sm:text-[1.35rem] leading-tight'
                          }`}
                        >
                          {locStage.startTown} → {locStage.finishTown}
                        </button>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono-telemetry text-[10px] uppercase tracking-wider ${accent.badgeBg} ${accent.badgeText}`}
                        >
                          {getLocalizedStageTypeLabel(stage.type, locale)}
                        </span>
                        {stage.isSummitFinish && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--ink)] bg-[var(--jaune)] px-1.5 py-0.5 font-mono-telemetry text-[9px] font-semibold uppercase">
                            <Mountain className="h-2.5 w-2.5" aria-hidden="true" />
                            {t.scheduleModal.summitBadge}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-telemetry text-[11px] text-[var(--ink-muted)]">
                        <span className="text-[var(--ink)]">{locStage.dateLabel}</span>
                        <span>·</span>
                        <span>{times.cestRange}</span>
                        {showDualTime && !times.isSameTimezone && (
                          <span className="text-[var(--jaune-ink)] font-medium">
                            ({times.localRange}
                            {times.dayOffsetLabel ? ` ${times.dayOffsetLabel}` : ''})
                          </span>
                        )}
                        <span className="hidden sm:inline">·</span>
                        <span className="hidden sm:inline">{locStage.region}</span>
                      </div>
                    </div>

                    {/* Distance & Vertical Gain */}
                    <div className="flex md:flex-col items-baseline md:items-end justify-between md:justify-center gap-2 font-mono-telemetry text-xs">
                      <span className="font-semibold text-[var(--ink)]">
                        {stage.distanceKm.toFixed(1)} km
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        {t.scheduleModal.gainLabel(stage.elevationGainM.toLocaleString())}
                      </span>
                    </div>

                    {/* Mini Sparkline */}
                    <div className="hidden md:block">
                      <svg
                        viewBox="0 0 130 32"
                        className="w-full h-8 overflow-visible"
                        aria-hidden="true"
                      >
                        <path d={areaPath} fill="rgba(255, 212, 0, 0.25)" />
                        <path
                          d={linePath}
                          fill="none"
                          stroke="#111110"
                          strokeWidth="1.4"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onFlyToStage(stage.number)}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--jaune)] cursor-pointer"
                      >
                        <Compass className="h-3 w-3" aria-hidden="true" />
                        <span>{t.scheduleModal.flyAction}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenDossier(stage.number)}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-2.5 py-1 text-[11px] font-medium text-[var(--paper-elevated)] transition-colors hover:bg-[#2A2925] cursor-pointer"
                      >
                        <FileText className="h-3 w-3" aria-hidden="true" />
                        <span>{t.scheduleModal.dossierAction}</span>
                      </button>
                    </div>
                  </div>

                  {restAfter && (
                    <div className="my-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--ink-hairline-strong)] bg-[var(--paper)] px-3.5 py-2 font-mono-telemetry text-[11px] text-[var(--ink-muted)]">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[var(--paper-sunk)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--ink)]">
                          {t.scheduleModal.restDayBadge}
                        </span>
                        <span className="font-medium text-[var(--ink)]">
                          {restAfter.dateLabel}
                        </span>
                        <span>·</span>
                        <span>{restAfter.location}</span>
                      </div>
                      <span className="text-[10px] hidden sm:inline">{restAfter.note}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

