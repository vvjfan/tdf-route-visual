import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  Download,
  Mountain,
  Star,
} from 'lucide-react';
import {
  buildElevationProfile,
  buildSparklineSvgPath,
  getStageMaxAltitudeM,
  getStageTypeAccent,
  type Stage,
  type TourEdition,
} from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import {
  getLocalizedEditionMetadata,
  getLocalizedStage,
  getLocalizedStageTypeLabel,
} from '../i18n/localization';
import { formatStageScheduleTimes, useTemporalReady } from '../utils/timezone';

export interface StageHUDProps {
  edition: TourEdition;
  activeStage: number;
  stage: Stage | null;
  showDualTime: boolean;
  isWatched: boolean;
  overviewCollapsed?: boolean;
  onToggleOverviewCollapsed?: () => void;
  onSelectStage: (stageNumber: number) => void;
  onToggleWatch: (stageNumber: number) => void;
  onOpenDossier: () => void;
  onOpenIndex: () => void;
  onExportStageGpx: (stage: Stage) => void;
  onExportStageIcs: (stage: Stage) => void;
}

export function StageHUD({
  edition,
  activeStage,
  stage,
  showDualTime,
  isWatched,
  overviewCollapsed,
  onToggleOverviewCollapsed,
  onSelectStage,
  onToggleWatch,
  onOpenDossier,
  onOpenIndex,
  onExportStageGpx,
  onExportStageIcs,
}: StageHUDProps) {
  useTemporalReady();
  const { locale, t } = useI18n();
  const metadata = getLocalizedEditionMetadata(edition, locale);

  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isOverviewCollapsed = overviewCollapsed ?? internalCollapsed;
  const handleToggleOverview =
    onToggleOverviewCollapsed ?? (() => setInternalCollapsed((v) => !v));

  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportWrapRef = useRef<HTMLDivElement>(null);
  const exportBtnRef = useRef<HTMLButtonElement>(null);
  const exportMenuId = useId();

  useEffect(() => {
    setExportMenuOpen(false);
  }, [edition.year, activeStage]);

  useEffect(() => {
    if (!exportMenuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (
        exportWrapRef.current &&
        !exportWrapRef.current.contains(e.target as Node)
      ) {
        setExportMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setExportMenuOpen(false);
        exportBtnRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [exportMenuOpen]);

  // Overview Hero Cover
  if (activeStage === 0 || !stage) {
    if (isOverviewCollapsed) {
      return (
        <section
          aria-label={t.stageHud.overviewAria(edition.year)}
          className="pointer-events-none fixed top-[64px] sm:top-[82px] left-3 sm:left-7 z-20"
        >
          <h1 className="sr-only">
            {metadata.heroLine1} {metadata.heroLine2}
          </h1>
          <button
            type="button"
            onClick={handleToggleOverview}
            aria-expanded="false"
            className="hud-enter pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] px-3.5 py-2 backdrop-blur-md shadow-[0_14px_34px_-14px_rgba(17,17,16,0.24)] font-mono-telemetry text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-elevated)] cursor-pointer"
          >
            <span
              className="inline-block h-2 w-2 rounded-full bg-[var(--jaune)] ring-1 ring-[var(--ink)]"
              aria-hidden="true"
            />
            <span>{t.stageHud.showOverview}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
          </button>
        </section>
      );
    }

    return (
      <section
        aria-label={t.stageHud.overviewAria(edition.year)}
        className="pointer-events-none fixed inset-x-0 top-16 sm:top-20 bottom-32 z-20 flex flex-col justify-center px-3 sm:px-9 lg:px-12"
      >
        <div
          key={`${edition.year}-overview`}
          className="hud-enter pointer-events-auto max-w-[calc(100%-3.25rem)] sm:max-w-md rounded-2xl border border-[var(--ink-hairline-strong)] bg-[var(--glass-paper)]/92 p-4 sm:p-6 backdrop-blur-md shadow-[0_20px_50px_-24px_rgba(17,17,16,0.24)]"
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--jaune)] ring-1 ring-[var(--ink)]"
                aria-hidden="true"
              />
              <span className="font-mono-telemetry text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)] truncate">
                {metadata.edition} · {metadata.datesLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleOverview}
              aria-expanded="true"
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--ink-hairline)] bg-[var(--paper-elevated)]/85 px-2.5 py-1 font-mono-telemetry text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)] cursor-pointer"
            >
              <span>{t.stageHud.hideOverview}</span>
              <ChevronUp className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          <h1
            className={`font-serif-editorial tracking-tight text-[var(--ink)] ${
              locale === 'zh-CN'
                ? 'text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.2]'
                : 'text-4xl sm:text-5xl lg:text-[3.4rem] leading-[0.94]'
            }`}
          >
            {metadata.heroLine1}
            <span
              className={`block font-normal text-[var(--ink-muted)] mt-1 ${
                locale === 'zh-CN' ? 'text-2xl sm:text-3xl' : 'italic'
              }`}
            >
              {metadata.heroLine2}
            </span>
          </h1>

          <p className="mt-3 sm:mt-4 text-xs sm:text-sm leading-relaxed text-[var(--ink-muted)]">
            {metadata.heroBody}
          </p>

          <dl className="mt-4 sm:mt-5 grid grid-cols-3 border-y border-[var(--ink-hairline)] py-2.5 sm:py-3">
            <div>
              <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {t.stageHud.statStages}
              </dt>
              <dd className="font-mono-telemetry text-sm sm:text-base font-semibold text-[var(--ink)] mt-0.5">
                {edition.stages.length}{' '}
                <span className="text-[10px] sm:text-[11px] font-normal text-[var(--ink-muted)]">
                  {t.stageHud.statRestSuffix(metadata.totalRestDays)}
                </span>
              </dd>
            </div>
            <div className="border-l border-[var(--ink-hairline)] pl-3">
              <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {t.stageHud.statDistance}
              </dt>
              <dd className="font-mono-telemetry text-sm sm:text-base font-semibold text-[var(--ink)] mt-0.5">
                {metadata.totalDistanceKm.toLocaleString()}{' '}
                <span className="text-[10px] sm:text-[11px] font-normal text-[var(--ink-muted)]">
                  km
                </span>
              </dd>
            </div>
            <div className="border-l border-[var(--ink-hairline)] pl-3">
              <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {t.stageHud.statClimbing}
              </dt>
              <dd className="font-mono-telemetry text-sm sm:text-base font-semibold text-[var(--ink)] mt-0.5">
                {metadata.totalElevationGainM.toLocaleString()}{' '}
                <span className="text-[10px] sm:text-[11px] font-normal text-[var(--ink-muted)]">
                  m
                </span>
              </dd>
            </div>
          </dl>

          {/* Compact 3-Item Map Route Legend */}
          <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono-telemetry text-[10px] text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-[2.5px] w-4 rounded-full bg-[var(--jaune)]"
                aria-hidden="true"
              />
              <span>{t.stageHud.legendRoute}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-[3.5px] w-4 rounded-full bg-[var(--jaune)] ring-[1.5px] ring-[var(--ink)]"
                aria-hidden="true"
              />
              <span>{t.stageHud.legendActive}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-4 border-t-[1.5px] border-dashed border-[var(--ink-muted)]"
                aria-hidden="true"
              />
              <span>{t.stageHud.legendTransfer}</span>
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectStage(1)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--ink)] bg-[var(--jaune)] px-4 py-2 text-xs font-semibold tracking-wide text-[var(--ink)] transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <span>{t.stageHud.beginStage01}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenIndex}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
            >
              <span>{t.stageHud.fullTimetable}</span>
            </button>
          </div>

          <p className="mt-3.5 font-mono-telemetry text-[10px] tracking-[0.08em] text-[var(--ink-muted)]">
            {t.stageHud.clickMapHint}
          </p>
        </div>
      </section>
    );
  }

  // Active Stage Telemetry Card
  const totalStages = edition.stages.length;
  const locStage = getLocalizedStage(edition.year, stage, locale);
  const profile = buildElevationProfile(stage);
  const { linePath, areaPath } = buildSparklineSvgPath(
    profile,
    280,
    44,
    edition.metadata.maxStageAltitudeM,
  );
  const maxAlt = getStageMaxAltitudeM(stage);
  const accent = getStageTypeAccent(stage.type);
  const times = formatStageScheduleTimes(
    stage.dateIso,
    stage.startTimeCest,
    stage.finishTimeCest,
    locale,
  );

  const prevStageObj =
    stage.number > 1 ? edition.stages.find((s) => s.number === stage.number - 1) : undefined;
  const prevLoc = prevStageObj
    ? getLocalizedStage(edition.year, prevStageObj, locale)
    : undefined;
  const prevLabel = prevStageObj && prevLoc
    ? `${t.stageHud.prevStage} · ${String(prevStageObj.number).padStart(2, '0')} (${prevLoc.startTown} → ${prevLoc.finishTown})`
    : t.stageHud.returnOverview;
  const prevTitle = prevStageObj && prevLoc ? `${prevLabel} (←)` : `${t.stageHud.returnOverview} (0)`;

  const nextStageObj =
    stage.number < totalStages
      ? edition.stages.find((s) => s.number === stage.number + 1)
      : undefined;
  const nextLoc = nextStageObj
    ? getLocalizedStage(edition.year, nextStageObj, locale)
    : undefined;
  const nextLabel = nextStageObj && nextLoc
    ? `${t.stageHud.nextStage} · ${String(nextStageObj.number).padStart(2, '0')} (${nextLoc.startTown} → ${nextLoc.finishTown})`
    : t.stageHud.returnOverview;
  const nextTitle = nextStageObj && nextLoc ? `${nextLabel} (→)` : `${t.stageHud.returnOverview} (0)`;

  return (
    <section
      aria-label={t.stageHud.stageTelemetryAria(stage.number)}
      className="pointer-events-none fixed left-3 right-3 bottom-[118px] sm:bottom-[120px] sm:left-7 sm:right-auto z-20"
    >
      <article
        key={`${edition.year}-${stage.number}`}
        className="hud-enter pointer-events-auto w-full sm:w-[400px] rounded-2xl border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] p-3.5 sm:p-5 backdrop-blur-md shadow-[0_24px_60px_-22px_rgba(17,17,16,0.28)]"
      >
        {/* Header Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono-telemetry text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--ink)]">
              {t.stageHud.stageCounter(stage.number)}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-mono-telemetry uppercase tracking-wider ${accent.badgeBg} ${accent.badgeText}`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: accent.dotColor }}
                aria-hidden="true"
              />
              {getLocalizedStageTypeLabel(stage.type, locale)}
            </span>
            {stage.isSummitFinish && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--ink)] bg-[var(--jaune)] px-2 py-0.5 text-[10px] font-mono-telemetry font-semibold uppercase tracking-wider text-[var(--ink)]">
                <Mountain className="h-2.5 w-2.5" aria-hidden="true" />
                {t.stageHud.summitBadge}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleWatch(stage.number)}
            aria-pressed={isWatched}
            aria-label={isWatched ? t.stageHud.removeWatchAria : t.stageHud.addWatchAria}
            title={isWatched ? t.stageHud.removeWatchTitle : t.stageHud.addWatchTitle}
            className="rounded-full border border-[var(--ink-hairline)] p-1.5 transition-colors hover:border-[var(--ink)] cursor-pointer"
          >
            <Star
              className={`h-3.5 w-3.5 ${
                isWatched
                  ? 'fill-[var(--jaune)] text-[var(--ink)]'
                  : 'text-[var(--ink-muted)]'
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Thin Tour Progress Bar across 21 Stages */}
        <div
          className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[var(--ink-hairline)]"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={totalStages}
          aria-valuenow={stage.number}
          aria-label={t.stageHud.progressLabel(stage.number, totalStages)}
          title={t.stageHud.progressLabel(stage.number, totalStages)}
        >
          <div
            className="h-full rounded-full bg-[var(--jaune)] transition-[width] duration-300"
            style={{ width: `${(stage.number / Math.max(1, totalStages)) * 100}%` }}
          />
        </div>

        {/* Route Title */}
        <h2
          className={`mt-2.5 font-serif-editorial tracking-tight text-[var(--ink)] ${
            locale === 'zh-CN'
              ? 'text-xl sm:text-[1.55rem] leading-[1.24]'
              : 'text-2xl sm:text-[1.85rem] leading-[1.04]'
          }`}
        >
          {locStage.startTown}{' '}
          <span className={`text-[var(--ink-muted)] ${locale === 'zh-CN' ? '' : 'italic'}`}>
            →
          </span>{' '}
          {locStage.finishTown}
        </h2>

        {/* Date & Timezone readout */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-telemetry text-[11px] text-[var(--ink-muted)]">
          <span className="font-medium text-[var(--ink)]">{locStage.dateLabel}</span>
          <span>·</span>
          <span>{times.cestRange}</span>
          {showDualTime && !times.isSameTimezone && (
            <span className="text-[var(--jaune-ink)] font-medium">
              ({times.localRange}
              {times.dayOffsetLabel ? ` ${times.dayOffsetLabel}` : ''})
            </span>
          )}
        </div>

        {/* Key Metrics Strip */}
        <dl className="mt-3 grid grid-cols-3 border-y border-[var(--ink-hairline)] py-2">
          <div>
            <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {t.stageHud.metricDistance}
            </dt>
            <dd className="font-mono-telemetry text-sm font-semibold text-[var(--ink)]">
              {stage.distanceKm.toFixed(1)} <span className="text-[10px] font-normal">km</span>
            </dd>
          </div>
          <div
            className="border-l border-[var(--ink-hairline)] pl-3 cursor-help"
            title={t.stageHud.metricGainTooltip}
          >
            <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)] underline decoration-dotted decoration-[var(--ink-hairline-strong)] underline-offset-2">
              {t.stageHud.metricGain}
            </dt>
            <dd className="font-mono-telemetry text-sm font-semibold text-[var(--ink)]">
              {stage.elevationGainM.toLocaleString()}{' '}
              <span className="text-[10px] font-normal">m</span>
            </dd>
          </div>
          <div
            className="border-l border-[var(--ink-hairline)] pl-3 cursor-help"
            title={t.stageHud.metricCeilingTooltip}
          >
            <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)] underline decoration-dotted decoration-[var(--ink-hairline-strong)] underline-offset-2">
              {t.stageHud.metricCeiling}
            </dt>
            <dd className="font-mono-telemetry text-sm font-semibold text-[var(--ink)]">
              {maxAlt.toLocaleString()} <span className="text-[10px] font-normal">m</span>
            </dd>
          </div>
        </dl>

        {/* Interactive Mini Elevation Sparkline Button */}
        <button
          type="button"
          onClick={onOpenDossier}
          aria-label={t.stageHud.sparklineAria}
          className="mt-2.5 w-full text-left relative rounded-lg border border-[var(--ink-hairline-strong)] bg-[var(--paper)]/85 px-2.5 pt-2 pb-1.5 cursor-pointer group transition-all hover:border-[var(--ink)] hover:bg-[var(--paper-elevated)] hover:shadow-md hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between font-mono-telemetry text-[9px] uppercase tracking-[0.12em] text-[var(--ink-muted)] mb-1">
            <span>
              {stage.climbs.length > 0
                ? t.stageHud.categorizedCols(stage.climbs.length)
                : t.stageHud.flatProfile}
            </span>
            <span className="font-semibold text-[var(--ink)]/80 group-hover:text-[var(--ink)] transition-colors">
              {t.stageHud.profileLink}
            </span>
          </div>
          <svg viewBox="0 0 280 44" className="w-full h-9 overflow-visible" aria-hidden="true">
            <path d={areaPath} fill="rgba(255, 212, 0, 0.25)" />
            <path
              d={linePath}
              fill="none"
              stroke="#111110"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Actions */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenDossier}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink)] bg-[var(--ink)] px-3.5 py-1.5 text-xs font-medium text-[var(--paper-elevated)] transition-colors hover:bg-[#2A2925] cursor-pointer"
              title={t.stageHud.stageDossierTitle}
            >
              <span>{t.stageHud.stageDossier}</span>
              <kbd className="hidden sm:inline rounded border border-white/25 px-1 font-mono-telemetry text-[9px]">
                D
              </kbd>
            </button>

            {/* Export Progressive-Disclosure Popover */}
            <div ref={exportWrapRef} className="relative">
              <button
                ref={exportBtnRef}
                type="button"
                onClick={() => setExportMenuOpen((v) => !v)}
                aria-expanded={exportMenuOpen}
                aria-controls={exportMenuId}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  exportMenuOpen
                    ? 'border-[var(--ink)] bg-[var(--jaune)] text-[var(--ink)]'
                    : 'border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] text-[var(--ink)] hover:border-[var(--ink)]'
                }`}
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>{t.stageHud.exportMenuLabel}</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${
                    exportMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {exportMenuOpen && (
                <div
                  id={exportMenuId}
                  role="region"
                  aria-label={t.stageHud.exportMenuLabel}
                  className="tdf-popover absolute left-0 bottom-full mb-2 w-52 p-1.5 z-40"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExportStageGpx(stage);
                    }}
                    aria-label={t.stageHud.gpxAria(stage.number)}
                    title={t.stageHud.gpxTitle}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--paper)] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                    <span>{t.stageHud.exportGpxOption}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExportStageIcs(stage);
                    }}
                    aria-label={t.stageHud.icsAria(stage.number)}
                    title={t.stageHud.icsTitle}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--paper)] cursor-pointer"
                  >
                    <CalendarPlus
                      className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]"
                      aria-hidden="true"
                    />
                    <span>{t.stageHud.exportIcsOption}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSelectStage(stage.number - 1)}
              className="inline-flex items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] p-1.5 text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
              aria-label={prevLabel}
              title={prevTitle}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                onSelectStage(stage.number < totalStages ? stage.number + 1 : 0)
              }
              className="inline-flex items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] p-1.5 text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
              aria-label={nextLabel}
              title={nextTitle}
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}
