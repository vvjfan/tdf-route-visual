import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Mountain,
  Route,
  Scissors,
  Star,
  X,
} from 'lucide-react';
import { getStageTypeAccent, type Stage, type TourEdition } from '../data/types';
import { useI18n } from '../i18n/I18nContext';
import {
  formatClimbCategory,
  getLocalizedStage,
  getLocalizedStageTypeLabel,
} from '../i18n/localization';
import {
  extractStageSegmentPreview,
  type StageSegmentPreview,
} from '../utils/routeExport';
import { formatStageScheduleTimes, useTemporalReady } from '../utils/timezone';
import { attachLightDismiss, closeTopLayer } from '../utils/topLayer';
import { ElevationProfileChart } from './ElevationProfileChart';
import { RouteExportPanel } from './RouteExportPanel';

export interface StageDossierDrawerProps {
  open: boolean;
  edition: TourEdition;
  stage: Stage | null;
  isWatched: boolean;
  initialFocusClimbIndex?: number | null;
  onToggleWatch: (stageNumber: number) => void;
  onSelectStage: (stageNumber: number) => void;
  onHighlightSegment?: (coords: [number, number][] | null) => void;
  onExportStageIcs?: (stage: Stage) => void;
  onNotify?: (message: string) => void;
  onFlyAndClose: (stageNumber: number) => void;
  onRequestClose: () => void;
}

function getClimbSliceRange(stage: Stage, climbIndex: number): [number, number] | null {
  const climb = stage.climbs[climbIndex];
  if (!climb) return null;
  const cStart = Number(Math.max(0, climb.kmMarker - climb.lengthKm).toFixed(1));
  const cEnd = Number(Math.min(stage.distanceKm, climb.kmMarker).toFixed(1));
  const adjustedStart =
    cEnd - cStart < 1 ? Number(Math.max(0, cEnd - 1.0).toFixed(1)) : cStart;
  return [adjustedStart, cEnd];
}

export function StageDossierDrawer({
  open,
  edition,
  stage,
  isWatched,
  initialFocusClimbIndex,
  onToggleWatch,
  onSelectStage,
  onHighlightSegment,
  onExportStageIcs,
  onNotify,
  onFlyAndClose,
  onRequestClose,
}: StageDossierDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [mountedBody, setMountedBody] = useState(Boolean(open && stage));
  const openRef = useRef(open);
  openRef.current = open;

  if (open && stage && !mountedBody) {
    setMountedBody(true);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && stage && mountedBody) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) {
        dialog.showModal();
        requestAnimationFrame(() => closeBtnRef.current?.focus());
      }
    } else if ((!open || !stage) && dialog.open) {
      void closeTopLayer(dialog);
    }
  }, [open, stage, mountedBody]);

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
      className="tdf-drawer"
      aria-labelledby="dossier-stage-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {mountedBody && stage && (
        <StageDossierBody
          key={`${edition.year}-${stage.number}`}
          open={open}
          edition={edition}
          stage={stage}
          isWatched={isWatched}
          initialFocusClimbIndex={initialFocusClimbIndex}
          closeBtnRef={closeBtnRef}
          onToggleWatch={onToggleWatch}
          onSelectStage={onSelectStage}
          onHighlightSegment={onHighlightSegment}
          onExportStageIcs={onExportStageIcs}
          onNotify={onNotify}
          onFlyAndClose={onFlyAndClose}
          onRequestClose={onRequestClose}
        />
      )}
    </dialog>
  );
}

interface StageDossierBodyProps {
  open: boolean;
  edition: TourEdition;
  stage: Stage;
  isWatched: boolean;
  initialFocusClimbIndex?: number | null;
  closeBtnRef: RefObject<HTMLButtonElement | null>;
  onToggleWatch: (stageNumber: number) => void;
  onSelectStage: (stageNumber: number) => void;
  onHighlightSegment?: (coords: [number, number][] | null) => void;
  onExportStageIcs?: (stage: Stage) => void;
  onNotify?: (message: string) => void;
  onFlyAndClose: (stageNumber: number) => void;
  onRequestClose: () => void;
}

function StageDossierBody({
  open,
  edition,
  stage,
  isWatched,
  initialFocusClimbIndex,
  closeBtnRef,
  onToggleWatch,
  onSelectStage,
  onHighlightSegment,
  onExportStageIcs,
  onNotify,
  onFlyAndClose,
  onRequestClose,
}: StageDossierBodyProps) {
  const { locale, t, zhVersion } = useI18n();
  useTemporalReady();

  const initialClimbIdx =
    initialFocusClimbIndex != null &&
    initialFocusClimbIndex >= 0 &&
    initialFocusClimbIndex < stage.climbs.length
      ? initialFocusClimbIndex
      : null;

  const [exportExpanded, setExportExpanded] = useState<boolean>(
    () => initialFocusClimbIndex != null,
  );
  const [exportRange, setExportRange] = useState<[number, number]>(() => {
    if (initialClimbIdx !== null) {
      return getClimbSliceRange(stage, initialClimbIdx) ?? [0, stage.distanceKm];
    }
    return [0, stage.distanceKm];
  });
  const [selectedPresetClimbIndex, setSelectedPresetClimbIndex] = useState<number | null>(
    () => initialClimbIdx,
  );
  const [focusedClimbIndex, setFocusedClimbIndex] = useState<number | null>(
    () => initialClimbIdx,
  );
  const [focusedKm, setFocusedKm] = useState<number | null>(() =>
    initialClimbIdx !== null ? stage.climbs[initialClimbIdx].kmMarker : null,
  );
  const [focusNonce, setFocusNonce] = useState(0);

  const prevInitialFocusRef = useRef(initialFocusClimbIndex);
  useEffect(() => {
    if (prevInitialFocusRef.current === initialFocusClimbIndex) return;
    prevInitialFocusRef.current = initialFocusClimbIndex;
    if (
      initialFocusClimbIndex == null ||
      initialFocusClimbIndex < 0 ||
      initialFocusClimbIndex >= stage.climbs.length
    ) {
      return;
    }
    const range = getClimbSliceRange(stage, initialFocusClimbIndex);
    setExportExpanded(true);
    if (range) {
      setExportRange(range);
    }
    setSelectedPresetClimbIndex(initialFocusClimbIndex);
    setFocusedClimbIndex(initialFocusClimbIndex);
    setFocusedKm(stage.climbs[initialFocusClimbIndex].kmMarker);
    setFocusNonce((n) => n + 1);
  }, [initialFocusClimbIndex, stage]);

  const isSubSegment =
    exportRange[0] > 0.2 || exportRange[1] < stage.distanceKm - 0.2;

  const segmentPreview = useMemo<StageSegmentPreview | null>(() => {
    if (!open || (!exportExpanded && !isSubSegment)) return null;
    return extractStageSegmentPreview(edition, stage, exportRange[0], exportRange[1]);
  }, [open, exportExpanded, isSubSegment, edition, stage, exportRange]);

  const onHighlightSegmentRef = useRef(onHighlightSegment);
  onHighlightSegmentRef.current = onHighlightSegment;
  const highlightRafRef = useRef<number | null>(null);
  const pendingCoordsRef = useRef<[number, number][] | null>(null);
  const hasSentHighlightRef = useRef(false);

  useEffect(() => {
    if (highlightRafRef.current !== null) {
      cancelAnimationFrame(highlightRafRef.current);
      highlightRafRef.current = null;
    }

    if (!open || !isSubSegment || !segmentPreview) {
      pendingCoordsRef.current = null;
      if (hasSentHighlightRef.current) {
        hasSentHighlightRef.current = false;
        onHighlightSegmentRef.current?.(null);
      }
      return;
    }

    pendingCoordsRef.current = segmentPreview.coordinates;
    highlightRafRef.current = requestAnimationFrame(() => {
      highlightRafRef.current = null;
      hasSentHighlightRef.current = true;
      onHighlightSegmentRef.current?.(pendingCoordsRef.current);
    });

    return () => {
      if (highlightRafRef.current !== null) {
        cancelAnimationFrame(highlightRafRef.current);
        highlightRafRef.current = null;
      }
    };
  }, [open, isSubSegment, segmentPreview]);

  useEffect(() => {
    return () => {
      if (highlightRafRef.current !== null) {
        cancelAnimationFrame(highlightRafRef.current);
        highlightRafRef.current = null;
      }
      if (hasSentHighlightRef.current) {
        hasSentHighlightRef.current = false;
        onHighlightSegmentRef.current?.(null);
      }
    };
  }, []);

  const locStage = useMemo(
    () => getLocalizedStage(edition.year, stage, locale),
    [edition.year, stage, locale, zhVersion],
  );
  const accent = getStageTypeAccent(stage.type);
  const times = formatStageScheduleTimes(
    stage.dateIso,
    stage.startTimeCest,
    stage.finishTimeCest,
    locale,
  );

  const prevStage = useMemo(
    () => edition.stages.find((s) => s.number === stage.number - 1) ?? null,
    [edition.stages, stage.number],
  );
  const nextStage = useMemo(
    () => edition.stages.find((s) => s.number === stage.number + 1) ?? null,
    [edition.stages, stage.number],
  );
  const prevLoc = useMemo(
    () => (prevStage ? getLocalizedStage(edition.year, prevStage, locale) : null),
    [edition.year, prevStage, locale, zhVersion],
  );
  const nextLoc = useMemo(
    () => (nextStage ? getLocalizedStage(edition.year, nextStage, locale) : null),
    [edition.year, nextStage, locale, zhVersion],
  );

  const prevTitle = prevLoc
    ? `${t.dossier.prevAria} · #${String(prevLoc.number).padStart(2, '0')} (${prevLoc.startTown} → ${prevLoc.finishTown})`
    : t.dossier.prevAria;
  const nextTitle = nextLoc
    ? `${t.dossier.nextAria} · #${String(nextLoc.number).padStart(2, '0')} (${nextLoc.startTown} → ${nextLoc.finishTown})`
    : t.dossier.nextAria;

  const handleExportStageIcs = () => {
    if (onExportStageIcs) {
      onExportStageIcs(stage);
      return;
    }
    void import('../utils/icsExport').then(({ downloadStageIcs }) => {
      downloadStageIcs(edition, stage, locale);
      onNotify?.(t.app.toastExportedIcs(t.dossier.headerTitle(stage.number)));
    });
  };

  const handleInspectClimb = (idx: number, kmMarker: number) => {
    setFocusedClimbIndex(idx);
    setFocusedKm(kmMarker);
    setFocusNonce((n) => n + 1);
  };

  const handleSliceClimb = (idx: number) => {
    const range = getClimbSliceRange(stage, idx);
    if (!range) return;
    setExportExpanded(true);
    setExportRange(range);
    setSelectedPresetClimbIndex(idx);
    setFocusedClimbIndex(idx);
    setFocusedKm(stage.climbs[idx].kmMarker);
    setFocusNonce((n) => n + 1);
  };

  const selectedClimbLoc =
    selectedPresetClimbIndex !== null ? locStage.climbs[selectedPresetClimbIndex] : undefined;
  const activeSliceBadge = isSubSegment
    ? selectedClimbLoc
      ? `${selectedClimbLoc.name} · ${exportRange[0].toFixed(1)}–${exportRange[1].toFixed(1)} km`
      : `${exportRange[0].toFixed(1)}–${exportRange[1].toFixed(1)} km`
    : t.routeExport.fullStageButton(stage.distanceKm.toFixed(1));

  return (
    <>
      {/* Sticky Drawer Header */}
      <div className="shrink-0 flex items-center justify-between gap-2 border-b border-[var(--ink-hairline-strong)] bg-[var(--paper)] px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 bg-[var(--jaune)] border border-[var(--ink)]" />
          <span className="font-mono-telemetry text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]">
            {t.dossier.headerTitle(stage.number)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={stage.number <= 1}
            onClick={() => onSelectStage(stage.number - 1)}
            aria-label={t.dossier.prevAria}
            title={prevTitle}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={stage.number >= edition.stages.length}
            onClick={() => onSelectStage(stage.number + 1)}
            aria-label={t.dossier.nextAria}
            title={nextTitle}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onToggleWatch(stage.number)}
            aria-pressed={isWatched}
            aria-label={isWatched ? t.dossier.removeWatchAria : t.dossier.addWatchAria}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] transition-colors hover:border-[var(--ink)] cursor-pointer"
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

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onRequestClose}
            aria-label={t.dossier.closeAria}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ink)] bg-[var(--ink)] text-[var(--paper-elevated)] transition-colors hover:bg-[#2A2925] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto swiss-scroll px-5 py-5 sm:px-6 space-y-6">
        {/* Title & Classification */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-telemetry text-[10px] uppercase tracking-wider ${accent.badgeBg} ${accent.badgeText}`}
            >
              {getLocalizedStageTypeLabel(stage.type, locale)}
            </span>
            {stage.isSummitFinish && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--ink)] bg-[var(--jaune)] px-2.5 py-0.5 font-mono-telemetry text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)]">
                <Mountain className="h-3 w-3" aria-hidden="true" />
                {t.dossier.summitFinish}
              </span>
            )}
            <span className="font-mono-telemetry text-[11px] text-[var(--ink-muted)]">
              {locStage.region}
            </span>
          </div>

          <h2
            id="dossier-stage-title"
            className={`mt-2.5 font-serif-editorial tracking-tight text-[var(--ink)] ${
              locale === 'zh-CN'
                ? 'text-2xl sm:text-3xl leading-[1.24]'
                : 'text-3xl sm:text-4xl leading-[1.02]'
            }`}
          >
            {locStage.startTown}{' '}
            <span className={`text-[var(--ink-muted)] ${locale === 'zh-CN' ? '' : 'italic'}`}>
              →
            </span>{' '}
            {locStage.finishTown}
          </h2>

          <p className="mt-1.5 text-sm font-medium text-[var(--ink-muted)]">{locStage.headline}</p>
        </div>

        {/* Dual Timezone Schedule Box */}
        <div className="rounded-xl border border-[var(--ink-hairline-strong)] bg-[var(--paper)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--ink-hairline)]">
            <div className="flex items-center gap-2 font-mono-telemetry text-xs font-semibold text-[var(--ink)]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {locStage.dateLabel} · {t.dossier.raceScheduleSuffix}
              </span>
            </div>
            <button
              type="button"
              onClick={handleExportStageIcs}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
            >
              <CalendarPlus className="h-3 w-3" aria-hidden="true" />
              <span>{t.dossier.addStageIcs}</span>
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono-telemetry text-xs">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {t.dossier.franceRaceTime}
              </span>
              <span className="mt-0.5 block font-semibold text-[var(--ink)]">
                {times.cestRange}
              </span>
            </div>
            <div className="sm:border-l sm:border-[var(--ink-hairline)] sm:pl-3">
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                {t.dossier.yourLocalTime(times.localTzName)}
              </span>
              <span className="mt-0.5 block font-semibold text-[var(--jaune-ink)]">
                {times.localRange}
                {times.dayOffsetLabel ? ` (${times.dayOffsetLabel})` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Key Telemetry 4-Grid */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--ink-hairline-strong)] rounded-xl overflow-hidden bg-[var(--paper-elevated)]">
          <div className="p-3 border-b sm:border-b-0 border-r border-[var(--ink-hairline)]">
            <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {t.dossier.metricDistance}
            </dt>
            <dd className="mt-0.5 font-mono-telemetry text-base font-semibold text-[var(--ink)]">
              {stage.distanceKm.toFixed(1)} km
            </dd>
          </div>
          <div className="p-3 border-b sm:border-b-0 sm:border-r border-[var(--ink-hairline)]">
            <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {t.dossier.metricGain}
            </dt>
            <dd className="mt-0.5 font-mono-telemetry text-base font-semibold text-[var(--ink)]">
              {stage.elevationGainM.toLocaleString()} m
            </dd>
          </div>
          <div className="p-3 border-r border-[var(--ink-hairline)]">
            <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {t.dossier.metricStartAlt}
            </dt>
            <dd className="mt-0.5 font-mono-telemetry text-base font-semibold text-[var(--ink)]">
              {stage.startAltitudeM} m
            </dd>
          </div>
          <div className="p-3">
            <dt className="font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {t.dossier.metricFinishAlt}
            </dt>
            <dd className="mt-0.5 font-mono-telemetry text-base font-semibold text-[var(--ink)]">
              {stage.finishAltitudeM} m
            </dd>
          </div>
        </dl>

        {/* Interactive 2D Elevation & Gradient Scrubber */}
        <div>
          <h3 className="font-mono-telemetry text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)] mb-2">
            {t.dossier.elevationHeading}
          </h3>
          <ElevationProfileChart
            key={`${edition.year}-${stage.number}`}
            edition={edition}
            stage={stage}
            selectedRange={exportRange}
            focusedKm={focusedKm}
            focusNonce={focusNonce}
          />
        </div>

        {/* Collapsible Route Slicing & Device Export Disclosure */}
        <div className="rounded-xl border border-[var(--ink-hairline-strong)] bg-[var(--paper)] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-telemetry text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink)]">
                  <Route className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.dossier.exportDisclosureTitle}</span>
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono-telemetry text-[10px] font-medium truncate max-w-[220px] ${
                    isSubSegment
                      ? 'border-[var(--pois)] bg-[var(--pois)]/10 text-[#A81B1B]'
                      : 'border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] text-[var(--ink-muted)]'
                  }`}
                >
                  {activeSliceBadge}
                </span>
              </div>
              <p className="mt-0.5 font-mono-telemetry text-[10px] text-[var(--ink-muted)]">
                {t.dossier.exportDisclosureSubtitle}
              </p>
            </div>

            <button
              type="button"
              aria-expanded={exportExpanded}
              aria-controls={`dossier-export-panel-${stage.number}`}
              onClick={() => setExportExpanded((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-3 py-1.5 font-mono-telemetry text-[11px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer shrink-0"
            >
              <span>
                {exportExpanded ? t.dossier.exportCollapseCta : t.dossier.exportExpandCta}
              </span>
              {exportExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {exportExpanded && segmentPreview && (
            <div
              id={`dossier-export-panel-${stage.number}`}
              className="border-t border-[var(--ink-hairline)]"
            >
              <RouteExportPanel
                edition={edition}
                stage={stage}
                range={exportRange}
                selectedPresetClimbIndex={selectedPresetClimbIndex}
                segment={segmentPreview}
                embedded
                onChangeRange={(next, climbIdx) => {
                  setExportRange(next);
                  setSelectedPresetClimbIndex(climbIdx);
                }}
                onNotify={onNotify}
              />
            </div>
          )}
        </div>

        {/* Categorized Climbs Table */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
            <h3 className="font-mono-telemetry text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              {t.dossier.climbsHeading(locStage.climbs.length)}
            </h3>
            {locStage.climbs.length > 0 && (
              <p className="text-[11px] text-[var(--ink-muted)]">{t.dossier.climbHint}</p>
            )}
          </div>
          {locStage.climbs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--ink-hairline-strong)] bg-[var(--paper)]/70 p-4 text-xs text-[var(--ink-muted)]">
              {t.dossier.noClimbsNotice}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--ink-hairline)] bg-[var(--paper)] font-mono-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    <th scope="col" className="py-2 pl-3 pr-2">
                      {t.dossier.colCat}
                    </th>
                    <th scope="col" className="py-2 px-2">
                      {t.dossier.colClimb}
                    </th>
                    <th scope="col" className="py-2 px-2 text-right">
                      {t.dossier.colKm}
                    </th>
                    <th scope="col" className="py-2 px-2 text-right">
                      {t.dossier.colLength}
                    </th>
                    <th scope="col" className="py-2 px-2 text-right">
                      {t.dossier.colSummit}
                    </th>
                    <th scope="col" className="py-2 pl-2 pr-3 text-right">
                      <span className="sr-only">{t.dossier.climbActionSlice}</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ink-hairline)] text-xs">
                  {locStage.climbs.map((climb, i) => {
                    const isSliced = !isSubSegment ? false : selectedPresetClimbIndex === i;
                    const isFocused = focusedClimbIndex === i;
                    return (
                      <tr
                        key={`${climb.name}-${i}`}
                        onClick={() => handleInspectClimb(i, climb.kmMarker)}
                        className={`cursor-pointer transition-colors ${
                          isSliced
                            ? 'bg-[var(--pois)]/8'
                            : isFocused
                              ? 'bg-[var(--jaune)]/18'
                              : 'hover:bg-[var(--paper)]/80'
                        }`}
                      >
                        <td className="py-2.5 pl-3 pr-2">
                          <span
                            className={`inline-flex items-center justify-center min-w-[28px] whitespace-nowrap rounded-full px-1.5 py-0.5 font-mono-telemetry text-[10px] font-bold ${
                              climb.category === 'HC'
                                ? 'bg-[var(--pois)] text-white'
                                : climb.category === '1'
                                  ? 'bg-[#B52222]/15 text-[#8E1616]'
                                  : 'bg-[var(--paper-sunk)] text-[var(--ink)]'
                            }`}
                          >
                            {formatClimbCategory(climb.category, locale)}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 font-medium text-[var(--ink)]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleInspectClimb(i, climb.kmMarker);
                            }}
                            title={t.dossier.climbActionInspect}
                            className="text-left hover:underline decoration-[var(--jaune)] decoration-2 underline-offset-4 cursor-pointer"
                          >
                            {climb.name}
                          </button>
                          {climb.isSummitFinish && (
                            <span className="ml-1.5 font-mono-telemetry text-[9px] uppercase text-[var(--jaune-ink)]">
                              {t.dossier.climbFinishTag}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono-telemetry text-[var(--ink-muted)]">
                          {climb.kmMarker.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono-telemetry text-[var(--ink)]">
                          {climb.lengthKm} km @ {climb.avgGradientPct}%
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono-telemetry font-semibold text-[var(--ink)]">
                          {climb.altitudeM} m
                        </td>
                        <td className="py-2.5 pl-2 pr-3 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSliceClimb(i);
                            }}
                            aria-pressed={isSliced}
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono-telemetry text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              isSliced
                                ? 'border-[var(--pois)] bg-[var(--pois)] text-white'
                                : 'border-[var(--ink-hairline-strong)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)] hover:bg-[var(--jaune)]'
                            }`}
                          >
                            <Scissors className="h-2.5 w-2.5" aria-hidden="true" />
                            <span>{t.dossier.climbActionSlice}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Editorial Chronicle & Tactical Brief */}
        <div className="space-y-3 border-t border-[var(--ink-hairline)] pt-4">
          <div>
            <h3 className="font-mono-telemetry text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)] mb-1.5">
              {t.dossier.routeOverview}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--ink)]">{locStage.summary}</p>
          </div>
          <div className="rounded-xl border-l-2 border-[var(--ink)] bg-[var(--paper)] p-3.5">
            <h4 className="font-mono-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)] mb-1">
              {t.dossier.tacticalOutlook}
            </h4>
            <p className="text-xs leading-relaxed text-[var(--ink)]">{locStage.tacticalNote}</p>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="shrink-0 flex items-center justify-between gap-3 border-t border-[var(--ink-hairline-strong)] bg-[var(--paper)] px-5 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => onFlyAndClose(stage.number)}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--ink)] bg-[var(--jaune)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.dossier.flyToStage(stage.number)}</span>
        </button>

        <span className="font-mono-telemetry text-[11px] text-[var(--ink-muted)]">
          {t.dossier.escToClose}
        </span>
      </div>
    </>
  );
}

