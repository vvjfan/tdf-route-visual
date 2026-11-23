import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Clock,
  Compass,
  Mountain,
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
import { downloadStageIcs } from '../utils/icsExport';
import { extractStageSegment } from '../utils/routeExport';
import { formatStageScheduleTimes, useTemporalReady } from '../utils/timezone';
import { attachLightDismiss, closeTopLayer } from '../utils/topLayer';
import { ElevationProfileChart } from './ElevationProfileChart';
import { RouteExportPanel } from './RouteExportPanel';

interface StageDossierDrawerProps {
  open: boolean;
  edition: TourEdition;
  stage: Stage | null;
  isWatched: boolean;
  onToggleWatch: (stageNumber: number) => void;
  onSelectStage: (stageNumber: number) => void;
  onHighlightSegment?: (coords: [number, number][] | null) => void;
  onFlyAndClose: (stageNumber: number) => void;
  onRequestClose: () => void;
}

export function StageDossierDrawer({
  open,
  edition,
  stage,
  isWatched,
  onToggleWatch,
  onSelectStage,
  onHighlightSegment,
  onFlyAndClose,
  onRequestClose,
}: StageDossierDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  useTemporalReady();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && stage) {
      if (!dialog.open) {
        dialog.showModal();
        requestAnimationFrame(() => closeBtnRef.current?.focus());
      }
    } else if (dialog.open) {
      void closeTopLayer(dialog);
    }
  }, [open, stage]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      onRequestClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    const cleanupLightDismiss = attachLightDismiss(dialog, onRequestClose);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      cleanupLightDismiss();
    };
  }, [onRequestClose]);

  const activeStage = stage;

  return (
    <dialog
      ref={dialogRef}
      className="tdf-drawer"
      aria-labelledby="dossier-stage-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {activeStage && (
        <StageDossierBody
          key={`${edition.year}-${activeStage.number}`}
          open={open}
          edition={edition}
          stage={activeStage}
          isWatched={isWatched}
          closeBtnRef={closeBtnRef}
          onToggleWatch={onToggleWatch}
          onSelectStage={onSelectStage}
          onHighlightSegment={onHighlightSegment}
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
  closeBtnRef: RefObject<HTMLButtonElement | null>;
  onToggleWatch: (stageNumber: number) => void;
  onSelectStage: (stageNumber: number) => void;
  onHighlightSegment?: (coords: [number, number][] | null) => void;
  onFlyAndClose: (stageNumber: number) => void;
  onRequestClose: () => void;
}

function StageDossierBody({
  open,
  edition,
  stage,
  isWatched,
  closeBtnRef,
  onToggleWatch,
  onSelectStage,
  onHighlightSegment,
  onFlyAndClose,
  onRequestClose,
}: StageDossierBodyProps) {
  const { locale, t } = useI18n();
  const [exportRange, setExportRange] = useState<[number, number]>([0, stage.distanceKm]);
  const [selectedPresetClimbIndex, setSelectedPresetClimbIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!open) {
      onHighlightSegment?.(null);
      return;
    }
    const isSubSegment =
      exportRange[0] > 0.2 || exportRange[1] < stage.distanceKm - 0.2;
    if (isSubSegment) {
      const seg = extractStageSegment(edition, stage, exportRange[0], exportRange[1]);
      onHighlightSegment?.(seg.coordinates);
    } else {
      onHighlightSegment?.(null);
    }
  }, [open, edition, stage, exportRange, onHighlightSegment]);

  const locStage = getLocalizedStage(edition.year, stage, locale);
  const accent = getStageTypeAccent(stage.type);
  const times = formatStageScheduleTimes(
    stage.dateIso,
    stage.startTimeCest,
    stage.finishTimeCest,
    locale,
  );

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
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={stage.number >= edition.stages.length}
            onClick={() => onSelectStage(stage.number + 1)}
            aria-label={t.dossier.nextAria}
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
              onClick={() => downloadStageIcs(edition, stage, locale)}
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
          />
        </div>

        {/* Route Slicing & Cycling Computer / Virtual Trainer Export */}
        <RouteExportPanel
          edition={edition}
          stage={stage}
          range={exportRange}
          selectedPresetClimbIndex={selectedPresetClimbIndex}
          onChangeRange={(next, climbIdx) => {
            setExportRange(next);
            setSelectedPresetClimbIndex(climbIdx);
          }}
        />

        {/* Categorized Climbs Table */}
        <div>
          <h3 className="font-mono-telemetry text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)] mb-2">
            {t.dossier.climbsHeading(locStage.climbs.length)}
          </h3>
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
                    <th scope="col" className="py-2 pl-2 pr-3 text-right">
                      {t.dossier.colSummit}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ink-hairline)] text-xs">
                  {locStage.climbs.map((climb, i) => (
                    <tr key={`${climb.name}-${i}`}>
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
                        {climb.name}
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
                      <td className="py-2.5 pl-2 pr-3 text-right font-mono-telemetry font-semibold text-[var(--ink)]">
                        {climb.altitudeM} m
                      </td>
                    </tr>
                  ))}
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
