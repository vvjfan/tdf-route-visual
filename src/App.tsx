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
import { STAGES_2026 } from './data/tdf2026';
import { useWatchlist } from './hooks/useWatchlist';
import {
  AlpineMapEngine,
  type ActiveMarkerSpec,
  type ProjectedMarkerScreen,
} from './map/AlpineMapEngine';

export function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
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

  const { watchlist, toggleWatch, isWatched, count: watchlistCount } = useWatchlist();

  const viewportRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<AlpineMapEngine | null>(null);
  const geoLabelRef = useRef<HTMLSpanElement>(null);
  const markerDomRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const modalOpenRef = useRef(false);

  modalOpenRef.current = isIndexOpen || isDossierOpen;

  const currentStageObj = useMemo(
    () => STAGES_2026.find((s) => s.number === activeStage) ?? null,
    [activeStage],
  );

  const dossierStageObj = useMemo(
    () => STAGES_2026.find((s) => s.number === dossierStageNumber) ?? STAGES_2026[0],
    [dossierStageNumber],
  );

  const matchingStages = useMemo(() => {
    if (activeFilter === 'all') return null;
    const set = new Set<number>();
    for (const s of STAGES_2026) {
      if (activeFilter === 'mountain' && s.type === 'mountain') set.add(s.number);
      else if (activeFilter === 'hilly' && s.type === 'hilly') set.add(s.number);
      else if (activeFilter === 'flat' && s.type === 'flat') set.add(s.number);
      else if (activeFilter === 'tt' && (s.type === 'itt' || s.type === 'ttt'))
        set.add(s.number);
      else if (activeFilter === 'watchlist' && watchlist.has(s.number)) set.add(s.number);
    }
    return set;
  }, [activeFilter, watchlist]);

  // Initialize MapLibre GL JS 3D DEM + OSM Swiss-Alpine Engine
  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;

    const engine = new AlpineMapEngine(container, {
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
        const labelEl = geoLabelRef.current;
        if (!labelEl) return;
        const ew = lon >= 0 ? 'E' : 'W';
        labelEl.textContent = `${lat.toFixed(2)}°N · ${Math.abs(lon).toFixed(2)}°${ew} · ${elevM} M`;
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

  const handleSelectStage = useCallback((stageNumber: number) => {
    const clamped = Math.max(0, Math.min(21, stageNumber));
    setActiveStage(clamped);
    if (clamped > 0) {
      setDossierStageNumber(clamped);
    }
  }, []);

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
          const next = Math.min(21, prev + 1);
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
  }, [handleOpenDossier, handleOpenIndex, handleSelectStage]);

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
          aria-label="Interactive 3D Topographic Map of Tour de France 2026. Drag to pan, right-drag to orbit 3D, scroll to zoom."
        >
          {webglError && (
            <WebGLFallbackMap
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
            {markerSpecs.map((m) => (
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
                      {m.category}
                    </span>
                  )}
                  <span className="text-[10px] sm:text-[11px] font-semibold tracking-tight truncate">
                    {m.label}
                  </span>
                  <span className="hidden sm:inline font-mono-telemetry text-[9px] opacity-75 shrink-0">
                    {m.sublabel}
                  </span>
                </div>
                <div className="mx-auto h-2 w-px bg-[var(--ink)]/50" />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Top Navigation & Telemetry Bar */}
      <TopBar
        activeStage={activeStage}
        watchlistCount={watchlistCount}
        showDualTime={showDualTime}
        geoLabelRef={geoLabelRef}
        onGoOverview={() => handleSelectStage(0)}
        onToggleDualTime={() => setShowDualTime((v) => !v)}
        onOpenIndex={handleOpenIndex}
      />

      {/* Editorial Overview / Active Stage Telemetry Card */}
      <StageHUD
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
        activeStage={activeStage}
        filter={activeFilter}
        watchlist={watchlist}
        showDualTime={showDualTime}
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
      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}
    </div>
  );
}

export default App;
