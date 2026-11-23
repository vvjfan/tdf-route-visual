import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Compass,
  Download,
  Mountain,
  Star,
} from 'lucide-react';
import {
  buildElevationProfile,
  buildSparklineSvgPath,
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
import { downloadStageIcs } from '../utils/icsExport';
import { downloadStageRoute } from '../utils/routeExport';
import { formatStageScheduleTimes, useTemporalReady } from '../utils/timezone';

interface StageHUDProps {
  edition: TourEdition;
  activeStage: number;
  stage: Stage | null;
  showDualTime: boolean;
  isWatched: boolean;
  onSelectStage: (stageNumber: number) => void;
  onToggleWatch: (stageNumber: number) => void;
  onOpenDossier: () => void;
  onOpenIndex: () => void;
}

export function StageHUD({
  edition,
  activeStage,
  stage,
  showDualTime,
  isWatched,
  onSelectStage,
  onToggleWatch,
  onOpenDossier,
  onOpenIndex,
}: StageHUDProps) {
  useTemporalReady();
  const { locale, t } = useI18n();
  const metadata = getLocalizedEditionMetadata(edition, locale);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.45, y: 8 },
        { opacity: 1, y: 0, duration: 0.36, ease: 'power3.out', clearProps: 'transform,opacity' },
      );
    }, el);
    return () => ctx.revert();
  }, [activeStage, edition.year]);

  // Overview Hero Cover
  if (activeStage === 0 || !stage) {
    return (
      <section
        aria-label={t.stageHud.overviewAria(edition.year)}
        className="pointer-events-none fixed inset-x-0 top-20 bottom-32 z-20 flex flex-col justify-center px-5 sm:px-9 lg:px-12"
      >
        <div
          ref={cardRef}
          className="pointer-events-auto max-w-md rounded-2xl border border-[var(--ink-hairline)] bg-[var(--glass-paper)]/90 p-5 sm:p-7 backdrop-blur-md shadow-[0_20px_50px_-24px_rgba(17,17,16,0.22)]"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--jaune)] ring-1 ring-[var(--ink)]" />
            <span className="font-mono-telemetry text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              {metadata.edition} · {metadata.datesLabel}
            </span>
          </div>

          <h1
            className={`font-serif-editorial tracking-tight text-[var(--ink)] ${
              locale === 'zh-CN'
                ? 'text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.2]'
                : 'text-4xl sm:text-5xl lg:text-[3.5rem] leading-[0.94]'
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

          <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
            {metadata.heroBody}
          </p>

          <dl className="mt-5 grid grid-cols-3 border-y border-[var(--ink-hairline)] py-3">
            <div>
              <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {t.stageHud.statStages}
              </dt>
              <dd className="font-mono-telemetry text-base font-semibold text-[var(--ink)] mt-0.5">
                {edition.stages.length}{' '}
                <span className="text-[11px] font-normal text-[var(--ink-muted)]">
                  {t.stageHud.statRestSuffix(metadata.totalRestDays)}
                </span>
              </dd>
            </div>
            <div className="border-l border-[var(--ink-hairline)] pl-3">
              <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {t.stageHud.statDistance}
              </dt>
              <dd className="font-mono-telemetry text-base font-semibold text-[var(--ink)] mt-0.5">
                {metadata.totalDistanceKm.toLocaleString()}{' '}
                <span className="text-[11px] font-normal text-[var(--ink-muted)]">km</span>
              </dd>
            </div>
            <div className="border-l border-[var(--ink-hairline)] pl-3">
              <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {t.stageHud.statClimbing}
              </dt>
              <dd className="font-mono-telemetry text-base font-semibold text-[var(--ink)] mt-0.5">
                {metadata.totalElevationGainM.toLocaleString()}{' '}
                <span className="text-[11px] font-normal text-[var(--ink-muted)]">m</span>
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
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

          <p className="mt-4 flex items-center gap-2 font-mono-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.stageHud.gestureHint}</span>
          </p>
        </div>
      </section>
    );
  }

  // Active Stage Telemetry Card
  const locStage = getLocalizedStage(edition.year, stage, locale);
  const profile = buildElevationProfile(stage);
  const { linePath, areaPath } = buildSparklineSvgPath(
    profile,
    280,
    44,
    edition.metadata.maxStageAltitudeM,
  );
  const maxAlt = Math.max(
    stage.startAltitudeM,
    stage.finishAltitudeM,
    ...stage.climbs.map((c) => c.altitudeM),
  );
  const accent = getStageTypeAccent(stage.type);
  const times = formatStageScheduleTimes(
    stage.dateIso,
    stage.startTimeCest,
    stage.finishTimeCest,
    locale,
  );

  return (
    <section
      aria-label={t.stageHud.stageTelemetryAria(stage.number)}
      className="pointer-events-none fixed left-3 right-3 bottom-[118px] sm:bottom-[120px] sm:left-7 sm:right-auto z-20"
    >
      <article
        ref={cardRef}
        className="pointer-events-auto w-full sm:w-[392px] rounded-2xl border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] p-3.5 sm:p-5 backdrop-blur-md shadow-[0_24px_60px_-22px_rgba(17,17,16,0.28)]"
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

        {/* Route Title */}
        <h2
          className={`mt-2 font-serif-editorial tracking-tight text-[var(--ink)] ${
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
          <div className="border-l border-[var(--ink-hairline)] pl-3">
            <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {t.stageHud.metricGain}
            </dt>
            <dd className="font-mono-telemetry text-sm font-semibold text-[var(--ink)]">
              {stage.elevationGainM.toLocaleString()}{' '}
              <span className="text-[10px] font-normal">m</span>
            </dd>
          </div>
          <div className="border-l border-[var(--ink-hairline)] pl-3">
            <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {t.stageHud.metricCeiling}
            </dt>
            <dd className="font-mono-telemetry text-sm font-semibold text-[var(--ink)]">
              {maxAlt.toLocaleString()} <span className="text-[10px] font-normal">m</span>
            </dd>
          </div>
        </dl>

        {/* Mini Elevation Sparkline */}
        <div
          className="mt-2.5 relative rounded-lg border border-[var(--ink-hairline)] bg-[var(--paper)]/70 px-2.5 pt-2 pb-1.5 cursor-pointer group"
          onClick={onOpenDossier}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenDossier();
            }
          }}
          aria-label={t.stageHud.sparklineAria}
        >
          <div className="flex items-center justify-between font-mono-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-1">
            <span>
              {stage.climbs.length > 0
                ? t.stageHud.categorizedCols(stage.climbs.length)
                : t.stageHud.flatProfile}
            </span>
            <span className="group-hover:text-[var(--ink)] transition-colors">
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
        </div>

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

            <button
              type="button"
              onClick={() => downloadStageRoute(edition, stage, 'gpx', 0, stage.distanceKm)}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-2.5 py-1.5 font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--jaune)] cursor-pointer"
              aria-label={t.stageHud.gpxAria(stage.number)}
              title={t.stageHud.gpxTitle}
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>GPX</span>
            </button>

            <button
              type="button"
              onClick={() => downloadStageIcs(edition, stage, locale)}
              className="inline-flex items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] p-1.5 text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
              aria-label={t.stageHud.icsAria(stage.number)}
              title={t.stageHud.icsTitle}
            >
              <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSelectStage(stage.number - 1)}
              className="inline-flex items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] p-1.5 text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
              aria-label={t.stageHud.prevStage}
              title={t.stageHud.prevStageTitle}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                onSelectStage(stage.number < edition.stages.length ? stage.number + 1 : 0)
              }
              className="inline-flex items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] p-1.5 text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
              aria-label={
                stage.number < edition.stages.length
                  ? t.stageHud.nextStage
                  : t.stageHud.returnOverview
              }
              title={
                stage.number < edition.stages.length
                  ? t.stageHud.nextStageTitle
                  : t.stageHud.returnOverview
              }
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}
