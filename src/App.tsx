import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CameraControlsHUD } from './components/CameraControlsHUD';
import { CartographicCursor } from './components/CartographicCursor';
import { Preloader } from './components/Preloader';
import { ScheduleIndexModal } from './components/ScheduleIndexModal';
import { StageDossierDrawer } from './components/StageDossierDrawer';
import { StageHUD } from './components/StageHUD';
import { StageScrubber, type ScrubberFilter } from './components/StageScrubber';
import { TopBar } from './components/TopBar';
import { WebGLFallbackMap } from './components/WebGLFallbackMap';
import { detectInitialTourYear, persistTourYear, TOUR_EDITIONS } from './data/editions';
import type { TourYear } from './data/types';
import { useWatchlist } from './hooks/useWatchlist';
import { useI18n } from './i18n/I18nContext';
import {
  formatClimbCategory,
  getLocalizedEditionMetadata,
  getLocalizedStage,
} from './i18n/localization';
import { MESSAGES } from './i18n/messages';
import {
  AlpineMapEngine,
  type ActiveMarkerSpec,
  type ProjectedMarkerScreen,
} from './map/AlpineMapEngine';

export function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [editionYear, setEditionYear] = useState<TourYear>(detectInitialTourYear);
  const [activeStage, setActiveStage] = useState(0);
  const [activeFilter, setActiveFilter] = useState<ScrubberFilter>('all');
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [dossierStageNumber, setDossierStageNumber] = useState(1);
  const [showDualTime, setShowDualTime] = useState(true);
  const [webglError, setWebglError] = useState(false);
  const [markerSpecs, setMarkerSpecs] = useState<ActiveMarkerSpec[]>([]);
  const [hasUserOrbited, setHasUserOrbited] = useState(false);
  const [isTopDown, setIsTopDown] = useState(false);

  const edition = TOUR_EDITIONS[editionYear];
  const { locale, t } = useI18n();
  const { watchlist, toggleWatch, isWatched, count: watchlistCount } = useWatchlist(editionYear);
  const locMeta = useMemo(
    () => getLocalizedEditionMetadata(edition, locale),
    [edition, locale],
  );

  const viewportRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<AlpineMapEngine | null>(null);
  const initialEditionRef = useRef(edition);
  const geoLabelRef = useRef<HTMLSpanElement>(null);
  const markerDomRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const modalOpenRef = useRef(false);
  const localeRef = useRef(locale);
  const lastCursorGeoRef = useRef<{ lon: number; lat: number; elevM: number } | null>(null);

  localeRef.current = locale;
  modalOpenRef.current = isIndexOpen || isDossierOpen;

  const currentStageObj = useMemo(
    () => edition.stages.find((s) => s.number === activeStage) ?? null,
    [edition.stages, activeStage],
  );

  const localizedMarkerStage = useMemo(
    () => (currentStageObj ? getLocalizedStage(edition.year, currentStageObj, locale) : null),
    [edition.year, currentStageObj, locale],
  );

  const dossierStageObj = useMemo(
    () => edition.stages.find((s) => s.number === dossierStageNumber) ?? edition.stages[0],
    [edition.stages, dossierStageNumber],
  );

  const matchingStages = useMemo(() => {
    if (activeFilter === 'all') return null;
    const set = new Set<number>();
    for (const s of edition.stages) {
      if (activeFilter === 'mountain' && s.type === 'mountain') set.add(s.number);
      else if (activeFilter === 'hilly' && s.type === 'hilly') set.add(s.number);
      else if (activeFilter === 'flat' && s.type === 'flat') set.add(s.number);
      else if (activeFilter === 'tt' && (s.type === 'itt' || s.type === 'ttt'))
        set.add(s.number);
      else if (activeFilter === 'watchlist' && watchlist.has(s.number)) set.add(s.number);
    }
    return set;
  }, [edition.stages, activeFilter, watchlist]);

  // Sync document title and meta description with active edition & locale
  useEffect(() => {
    document.title = locMeta.documentTitle;
    const descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (descMeta) {
      descMeta.content = locMeta.documentDescription;
    }
  }, [locMeta]);

  // Initialize MapLibre GL JS 3D DEM + OSM Swiss-Alpine Engine
  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;

    const engine = new AlpineMapEngine(container, initialEditionRef.current, {
      onActiveMarkerSpecs: (specs) => {
        setMarkerSpecs(specs);
      },
      onProjectedMarkers: (screens: ProjectedMarkerScreen[]) => {
        for (const s of screens) {
          const el = markerDomRefs.current.get(s.id);
          if (!el) continue;
          el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
          el.style.opacity = s.visible ? '1' : '0';
        }
      },
      onCursorGeoMove: (lon, lat, elevM) => {
        lastCursorGeoRef.current = { lon, lat, elevM };
        const labelEl = geoLabelRef.current;
        if (!labelEl) return;
        labelEl.textContent = MESSAGES[localeRef.current].app.formatGeoCursor(lat, lon, elevM);
      },
      onUserOrbitChange: (orbited) => {
        setHasUserOrbited(orbited);
      },
      onTopDownChange: (topDown) => {
        setIsTopDown(topDown);
      },
      onWebGLError: () => {
        setWebglError(true);
      },
    });

    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync geo telemetry label immediately when locale or edition changes
  useEffect(() => {
    const labelEl = geoLabelRef.current;
    if (!labelEl) return;
    const geo = lastCursorGeoRef.current;
    labelEl.textContent = geo
      ? t.app.formatGeoCursor(geo.lat, geo.lon, geo.elevM)
      : locMeta.geoDefaultLabel;
  }, [t, locMeta.geoDefaultLabel]);

  // Sync active stage with 3D engine
  useEffect(() => {
    engineRef.current?.setStage(activeStage);
  }, [activeStage]);

  // Sync active filter highlight with 3D engine
  useEffect(() => {
    engineRef.current?.setFilteredStages(matchingStages);
  }, [matchingStages]);

  // Guard OrbitControls while top-layer modals are open or preloader is active
  useEffect(() => {
    engineRef.current?.setControlsEnabled(preloaderDone && !isIndexOpen && !isDossierOpen);
  }, [preloaderDone, isIndexOpen, isDossierOpen]);

  const handleChangeEdition = useCallback(
    (nextYear: TourYear) => {
      if (nextYear === editionYear) return;
      persistTourYear(nextYear);
      setEditionYear(nextYear);
      setActiveStage(0);
      setActiveFilter('all');
      setDossierStageNumber(1);
      setIsDossierOpen(false);
      lastCursorGeoRef.current = null;
      engineRef.current?.setEdition(TOUR_EDITIONS[nextYear], 0, false);
    },
    [editionYear],
  );

  const handleSelectStage = useCallback(
    (stageNumber: number) => {
      const clamped = Math.max(0, Math.min(edition.stages.length, stageNumber));
      setActiveStage(clamped);
      if (clamped > 0) {
        setDossierStageNumber(clamped);
      }
    },
    [edition.stages.length],
  );

  const handleOpenIndex = useCallback((watchlistOnly = false) => {
    if (watchlistOnly) {
      setActiveFilter('watchlist');
    }
    setIsDossierOpen(false);
    setIsIndexOpen(true);
  }, []);

  const handleOpenDossier = useCallback(
    (stageNumber?: number) => {
      const target = stageNumber ?? (activeStage > 0 ? activeStage : 1);
      setDossierStageNumber(target);
      setActiveStage(target);
      setIsIndexOpen(false);
      setIsDossierOpen(true);
    },
    [activeStage],
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const maxStages = edition.stages.length;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (modalOpenRef.current) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveStage((prev) => {
          const next = Math.min(maxStages, prev + 1);
          if (next > 0) setDossierStageNumber(next);
          return next;
        });
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveStage((prev) => {
          const next = Math.max(0, prev - 1);
          if (next > 0) setDossierStageNumber(next);
          return next;
        });
      } else if (e.key === '0') {
        e.preventDefault();
        handleSelectStage(0);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        engineRef.current?.resetCamera();
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        handleOpenIndex(false);
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleOpenDossier();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [edition.stages.length, handleOpenDossier, handleOpenIndex, handleSelectStage]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[var(--paper)] text-[var(--ink)]">
      {/* Subtle Paper Grain Overlay */}
      <div className="paper-grain pointer-events-none fixed inset-0 z-10" aria-hidden="true" />

      {/* Full-Viewport 3D WebGL Topographic Relief Canvas (or 2D SVG Fallback) */}
      <main className="relative w-full h-full">
        <div
          ref={viewportRef}
          className={`relative w-full h-full ${
            webglError ? '' : 'cursor-grab active:cursor-grabbing'
          }`}
          aria-label={t.app.mapAriaLabel(edition.year)}
        >
          {webglError && (
            <WebGLFallbackMap
              edition={edition}
              activeStage={activeStage}
              matchingStages={matchingStages}
              onSelectStage={handleSelectStage}
            />
          )}
        </div>

        {/* Projected 3D Telemetry Pins (Mutated via DOM refs at 60fps, zero React re-renders) */}
        {!webglError && activeStage > 0 && markerSpecs.length > 0 && (
          <div
            className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
            aria-hidden="true"
          >
            {markerSpecs.map((m) => {
              let pinLabel = m.label;
              let pinSublabel = m.sublabel;
              if (localizedMarkerStage && localizedMarkerStage.number === m.stageNumber) {
                if (m.kind === 'start') {
                  pinLabel = localizedMarkerStage.startTown;
                  pinSublabel = t.app.pinStart(m.altitudeM);
                } else if (m.kind === 'finish') {
                  pinLabel = localizedMarkerStage.finishTown;
                  pinSublabel = m.isSummitFinish
                    ? t.app.pinSummit(m.altitudeM)
                    : t.app.pinFinish(m.altitudeM);
                } else if (m.kind === 'climb' && m.climbIndex !== undefined) {
                  pinLabel = localizedMarkerStage.climbs[m.climbIndex]?.name ?? m.label;
                  pinSublabel = `${m.altitudeM}m`;
                }
              }

              return (
                <div
                  key={m.id}
                  ref={(el) => {
                    if (el) markerDomRefs.current.set(m.id, el);
                    else markerDomRefs.current.delete(m.id);
                  }}
                  style={{ opacity: 0, willChange: 'transform, opacity' }}
                  className="absolute left-0 top-0 -translate-x-1/2 -translate-y-full pb-2 transition-opacity duration-200"
                >
                  <div
                    className={`flex items-center gap-1.5 rounded-full border px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-sm backdrop-blur-sm whitespace-nowrap max-w-[144px] sm:max-w-none ${
                      m.kind === 'finish'
                        ? 'border-[var(--ink)] bg-[var(--jaune)] text-[var(--ink)]'
                        : m.kind === 'climb'
                          ? 'border-[var(--pois)] bg-[var(--paper-elevated)]/95 text-[var(--ink)]'
                          : 'border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)]/92 text-[var(--ink)]'
                    }`}
                  >
                    {m.kind === 'climb' && m.category && (
                      <span className="shrink-0 rounded-full bg-[var(--pois)] px-1.5 py-0.2 font-mono-telemetry text-[9px] font-bold text-white">
                        {formatClimbCategory(m.category, locale)}
                      </span>
                    )}
                    <span className="text-[10px] sm:text-[11px] font-semibold tracking-tight truncate">
                      {pinLabel}
                    </span>
                    <span className="hidden sm:inline font-mono-telemetry text-[9px] opacity-75 shrink-0">
                      {pinSublabel}
                    </span>
                  </div>
                  <div className="mx-auto h-2 w-px bg-[var(--ink)]/50" />
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Top Navigation & Telemetry Bar */}
      <TopBar
        edition={edition}
        activeStage={activeStage}
        watchlistCount={watchlistCount}
        showDualTime={showDualTime}
        geoLabelRef={geoLabelRef}
        onChangeEdition={handleChangeEdition}
        onGoOverview={() => handleSelectStage(0)}
        onToggleDualTime={() => setShowDualTime((v) => !v)}
        onOpenIndex={handleOpenIndex}
      />

      {/* Editorial Overview / Active Stage Telemetry Card */}
      <StageHUD
        edition={edition}
        activeStage={activeStage}
        stage={currentStageObj}
        showDualTime={showDualTime}
        isWatched={currentStageObj ? isWatched(currentStageObj.number) : false}
        onSelectStage={handleSelectStage}
        onToggleWatch={toggleWatch}
        onOpenDossier={() => handleOpenDossier()}
        onOpenIndex={() => handleOpenIndex(false)}
      />

      {/* Free Orbit/Zoom/2D Camera Controls Toolbar */}
      {!webglError && (
        <CameraControlsHUD
          hasUserOrbited={hasUserOrbited}
          isTopDown={isTopDown}
          onZoomIn={() => engineRef.current?.zoomBy(0.8)}
          onZoomOut={() => engineRef.current?.zoomBy(-0.8)}
          onRotate={() => engineRef.current?.rotateBy(45)}
          onToggleTopDown={() => engineRef.current?.toggleTopDownView()}
          onResetCamera={() => engineRef.current?.resetCamera()}
        />
      )}

      {/* Bottom 21-Stage Elevation Scrubber */}
      <StageScrubber
        edition={edition}
        activeStage={activeStage}
        activeFilter={activeFilter}
        matchingStages={matchingStages}
        watchlist={watchlist}
        onSelectStage={handleSelectStage}
        onChangeFilter={setActiveFilter}
      />

      {/* Native Modal Schedule Index */}
      <ScheduleIndexModal
        open={isIndexOpen}
        edition={edition}
        activeStage={activeStage}
        filter={activeFilter}
        watchlist={watchlist}
        showDualTime={showDualTime}
        onChangeEdition={handleChangeEdition}
        onChangeFilter={setActiveFilter}
        onToggleWatch={toggleWatch}
        onFlyToStage={(num) => {
          handleSelectStage(num);
          setIsIndexOpen(false);
        }}
        onOpenDossier={(num) => handleOpenDossier(num)}
        onRequestClose={() => setIsIndexOpen(false)}
      />

      {/* Native Modal Slide-Over Stage Dossier */}
      <StageDossierDrawer
        open={isDossierOpen}
        edition={edition}
        stage={dossierStageObj}
        isWatched={isWatched(dossierStageObj.number)}
        onToggleWatch={toggleWatch}
        onSelectStage={(num) => {
          setDossierStageNumber(num);
          setActiveStage(num);
        }}
        onHighlightSegment={(coords) => {
          engineRef.current?.setHighlightedSegment(coords);
        }}
        onFlyAndClose={(num) => {
          handleSelectStage(num);
          setIsDossierOpen(false);
        }}
        onRequestClose={() => {
          engineRef.current?.setHighlightedSegment(null);
          setIsDossierOpen(false);
        }}
      />

      {/* Desktop Cartographic Crosshair Cursor */}
      <CartographicCursor />

      {/* Editorial Curtain Preloader */}
      {!preloaderDone && (
        <Preloader edition={edition} onComplete={() => setPreloaderDone(true)} />
      )}
    </div>
  );
}

export default App;
