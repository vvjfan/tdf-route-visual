import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { X } from 'lucide-react';
import { CameraControlsHUD } from './components/CameraControlsHUD';
import { CartographicCursor } from './components/CartographicCursor';
import { MapStatusPill, type MapStatus } from './components/Preloader';
import { StageHUD } from './components/StageHUD';
import { StageScrubber, type ScrubberFilter } from './components/StageScrubber';
import { ToastBanner } from './components/ToastBanner';
import { TopBar } from './components/TopBar';
import {
  detectInitialTourYear,
  getInitialEditionSync,
  loadStageRoutes,
  loadTourEdition,
  persistTourYear,
  withEditionRoutes,
} from './data/editions';
import {
  getStageTypeAccent,
  type Stage,
  type TourEdition,
  type TourYear,
} from './data/types';
import { useWatchlist } from './hooks/useWatchlist';
import { useI18n } from './i18n/I18nContext';
import {
  formatClimbCategory,
  getLocalizedEditionMetadata,
  getLocalizedStage,
} from './i18n/localization';
import { MESSAGES } from './i18n/messages';
import type {
  ActiveMarkerSpec,
  AlpineMapEngine,
  CameraTelemetry,
  HoveredStageInfo,
  ProjectedMarkerScreen,
} from './map/AlpineMapEngine';

const ScheduleIndexModal = lazy(() =>
  import('./components/ScheduleIndexModal').then((m) => ({
    default: m.ScheduleIndexModal,
  })),
);
const StageDossierDrawer = lazy(() =>
  import('./components/StageDossierDrawer').then((m) => ({
    default: m.StageDossierDrawer,
  })),
);
const WebGLFallbackMap = lazy(() =>
  import('./components/WebGLFallbackMap').then((m) => ({
    default: m.WebGLFallbackMap,
  })),
);
const ShortcutsModal = lazy(() =>
  import('./components/ShortcutsModal').then((m) => ({
    default: m.ShortcutsModal,
  })),
);

export function App() {
  const [editionYear, setEditionYear] = useState<TourYear>(detectInitialTourYear);
  const [edition, setEdition] = useState<TourEdition | null>(() =>
    getInitialEditionSync(editionYear),
  );
  const [mapStatus, setMapStatus] = useState<MapStatus>(() =>
    edition ? 'loading' : 'switching',
  );
  const [isSwitchingEdition, setIsSwitchingEdition] = useState<boolean>(
    () => !edition,
  );
  const [activeStage, setActiveStage] = useState(0);
  const [activeFilter, setActiveFilter] = useState<ScrubberFilter>('all');
  const [overviewCollapsed, setOverviewCollapsed] = useState(false);

  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [mountIndex, setMountIndex] = useState(false);
  const [mountDossier, setMountDossier] = useState(false);
  const [mountShortcuts, setMountShortcuts] = useState(false);

  const [dossierStageNumber, setDossierStageNumber] = useState(1);
  const [initialFocusClimbIndex, setInitialFocusClimbIndex] = useState<number | null>(
    null,
  );
  const [showDualTime, setShowDualTime] = useState(true);
  const [webglError, setWebglError] = useState(false);
  const [markerSpecs, setMarkerSpecs] = useState<ActiveMarkerSpec[]>([]);
  const [hoveredStage, setHoveredStage] = useState<HoveredStageInfo | null>(null);
  const [hasUserOrbited, setHasUserOrbited] = useState(false);
  const [isTopDown, setIsTopDown] = useState(false);
  const [cameraTelemetry, setCameraTelemetry] = useState<CameraTelemetry>({
    zoom: 4.35,
    pitch: 30,
    bearing: -5,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (isIndexOpen && !mountIndex) setMountIndex(true);
  if (isDossierOpen && !mountDossier) setMountDossier(true);
  if (isShortcutsOpen && !mountShortcuts) setMountShortcuts(true);

  const { locale, t, zhVersion, ensureYearLocalized } = useI18n();
  const { watchlist, toggleWatch, isWatched, count: watchlistCount } =
    useWatchlist(editionYear);

  const locMeta = useMemo(
    () => (edition ? getLocalizedEditionMetadata(edition, locale) : null),
    [edition, locale, zhVersion],
  );

  const viewportRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<AlpineMapEngine | null>(null);
  const geoLabelRef = useRef<HTMLSpanElement>(null);
  const markerDomRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const lastCursorGeoRef = useRef<{ lon: number; lat: number; elevM: number } | null>(
    null,
  );
  const toastTimerRef = useRef<number | null>(null);

  const editionYearRef = useRef<TourYear>(editionYear);
  const latestEditionRef = useRef<TourEdition | null>(edition);
  const editionLoadTokenRef = useRef(0);
  const appliedEngineYearRef = useRef<TourYear | null>(null);
  const activeStageRef = useRef(activeStage);
  const localeRef = useRef(locale);
  const locMetaRef = useRef(locMeta);
  const modalOpenRef = useRef(false);
  const webglErrorRef = useRef(webglError);
  const mapReadyRef = useRef(false);
  const isSwitchingRef = useRef(isSwitchingEdition);

  const anyModalOpen = isIndexOpen || isDossierOpen || isShortcutsOpen;
  editionYearRef.current = editionYear;
  latestEditionRef.current = edition;
  activeStageRef.current = activeStage;
  localeRef.current = locale;
  locMetaRef.current = locMeta;
  modalOpenRef.current = anyModalOpen;
  webglErrorRef.current = webglError;
  isSwitchingRef.current = isSwitchingEdition;

  const currentStageObj = useMemo(
    () =>
      edition ? edition.stages.find((s) => s.number === activeStage) ?? null : null,
    [edition, activeStage],
  );

  const localizedMarkerStage = useMemo(
    () =>
      edition && currentStageObj
        ? getLocalizedStage(edition.year, currentStageObj, locale)
        : null,
    [edition, currentStageObj, locale, zhVersion],
  );

  const dossierStageObj = useMemo(
    () =>
      edition
        ? edition.stages.find((s) => s.number === dossierStageNumber) ??
          edition.stages[0] ??
          null
        : null,
    [edition, dossierStageNumber],
  );

  const hoveredStageObj = useMemo(
    () =>
      edition && hoveredStage
        ? edition.stages.find((s) => s.number === hoveredStage.stageNumber) ?? null
        : null,
    [edition, hoveredStage],
  );

  const hoveredStageLoc = useMemo(
    () =>
      edition && hoveredStageObj
        ? getLocalizedStage(edition.year, hoveredStageObj, locale)
        : null,
    [edition, hoveredStageObj, locale, zhVersion],
  );

  const matchingStages = useMemo(() => {
    if (activeFilter === 'all' || !edition) return null;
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
  }, [edition, activeFilter, watchlist]);

  const matchingStagesRef = useRef(matchingStages);
  matchingStagesRef.current = matchingStages;

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setToastMessage(null);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Ensure Chinese localization chunk loads when needed for the active edition
  useEffect(() => {
    ensureYearLocalized(editionYear);
  }, [editionYear, ensureYearLocalized]);

  // Sync document title and meta description with active edition & locale
  useEffect(() => {
    if (!locMeta) return;
    document.title = locMeta.documentTitle;
    const descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (descMeta) {
      descMeta.content = locMeta.documentDescription;
    }
  }, [locMeta]);

  // Lazily load edition data (for 2026) and road-snapped stage routes on mount & edition change
  useEffect(() => {
    let cancelled = false;
    const token = ++editionLoadTokenRef.current;
    const targetYear = editionYear;
    const syncEdition = getInitialEditionSync(targetYear);
    const hasSyncRoutes =
      syncEdition !== null && Object.keys(syncEdition.stageRoutes).length > 0;

    if (!syncEdition) {
      isSwitchingRef.current = true;
      setIsSwitchingEdition(true);
      if (!webglErrorRef.current) {
        setMapStatus('switching');
      }
    }

    const loadAsync = async () => {
      try {
        const editionPromise = syncEdition
          ? Promise.resolve(syncEdition)
          : loadTourEdition(targetYear);
        const routesPromise = hasSyncRoutes
          ? Promise.resolve(syncEdition.stageRoutes)
          : loadStageRoutes(targetYear);

        const loadedBase = await editionPromise;
        if (cancelled || editionLoadTokenRef.current !== token) return;

        setEdition((prev) => (prev?.year === targetYear ? prev : loadedBase));
        if (
          engineRef.current &&
          appliedEngineYearRef.current !== targetYear
        ) {
          appliedEngineYearRef.current = targetYear;
          engineRef.current.setEdition(loadedBase, activeStageRef.current, false);
        }

        const routes = await routesPromise;
        if (cancelled || editionLoadTokenRef.current !== token) return;

        setEdition((prev) => {
          const base = prev && prev.year === targetYear ? prev : loadedBase;
          return withEditionRoutes(base, routes);
        });
        engineRef.current?.updateStageRoutes(targetYear, routes);

        if (isSwitchingRef.current) {
          isSwitchingRef.current = false;
          setIsSwitchingEdition(false);
          setMapStatus(
            webglErrorRef.current
              ? 'fallback'
              : mapReadyRef.current
                ? 'ready'
                : 'loading',
          );
        }
      } catch {
        if (cancelled || editionLoadTokenRef.current !== token) return;
        if (isSwitchingRef.current) {
          isSwitchingRef.current = false;
          setIsSwitchingEdition(false);
          setMapStatus(
            webglErrorRef.current
              ? 'fallback'
              : mapReadyRef.current
                ? 'ready'
                : 'loading',
          );
        }
      }
    };

    void loadAsync();

    return () => {
      cancelled = true;
    };
  }, [editionYear]);

  const handleSelectStage = useCallback(
    (stageNumber: number) => {
      const maxStages = latestEditionRef.current?.stages.length ?? 21;
      const clamped = Math.max(0, Math.min(maxStages, stageNumber));
      setActiveStage(clamped);
      if (clamped > 0) {
        setDossierStageNumber(clamped);
      }
    },
    [],
  );

  const handleSelectStageRef = useRef(handleSelectStage);
  handleSelectStageRef.current = handleSelectStage;

  // Dynamically load & initialize MapLibre GL JS 3D DEM + OSM Swiss-Alpine Engine
  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;

    let cancelled = false;
    let engine: AlpineMapEngine | null = null;
    const initialYear = editionYearRef.current;

    const initMap = async () => {
      const [{ AlpineMapEngine: MapEngineCtor }, resolvedEdition] =
        await Promise.all([
          import('./map/AlpineMapEngine'),
          getInitialEditionSync(initialYear)
            ? Promise.resolve(getInitialEditionSync(initialYear)!)
            : loadTourEdition(initialYear),
        ]);

      if (cancelled) return;

      const seedEdition =
        getInitialEditionSync(editionYearRef.current) ??
        latestEditionRef.current ??
        resolvedEdition;

      appliedEngineYearRef.current = seedEdition.year;

      engine = new MapEngineCtor(container, seedEdition, {
        onActiveMarkerSpecs: (specs) => {
          setMarkerSpecs(specs);
        },
        onProjectedMarkers: (screens: ProjectedMarkerScreen[]) => {
          for (const s of screens) {
            const el = markerDomRefs.current.get(s.id);
            if (!el) continue;
            el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
            el.style.opacity = s.visible ? '1' : '0';
            const btn = el.firstElementChild as HTMLElement | null;
            if (btn && btn.tagName === 'BUTTON') {
              btn.style.pointerEvents = s.visible ? 'auto' : 'none';
              btn.tabIndex = s.visible ? 0 : -1;
            }
          }
        },
        onCursorGeoMove: (lon, lat, elevM) => {
          lastCursorGeoRef.current = { lon, lat, elevM };
          const labelEl = geoLabelRef.current;
          if (!labelEl) return;
          labelEl.textContent = MESSAGES[localeRef.current].app.formatGeoCursor(
            lat,
            lon,
            elevM,
          );
        },
        onCursorGeoLeave: () => {
          lastCursorGeoRef.current = null;
          const labelEl = geoLabelRef.current;
          if (!labelEl) return;
          labelEl.textContent = locMetaRef.current?.geoDefaultLabel ?? '';
        },
        onUserOrbitChange: (orbited) => {
          setHasUserOrbited(orbited);
        },
        onTopDownChange: (topDown) => {
          setIsTopDown(topDown);
        },
        onCameraTelemetry: (telemetry) => {
          setCameraTelemetry(telemetry);
        },
        onStageClick: (stageNumber) => {
          handleSelectStageRef.current(stageNumber);
        },
        onStageHover: (info) => {
          setHoveredStage(info);
        },
        onMapReady: () => {
          mapReadyRef.current = true;
          if (!webglErrorRef.current && !isSwitchingRef.current) {
            setMapStatus('ready');
          }
        },
        onTileLoadingChange: (loading) => {
          if (
            webglErrorRef.current ||
            isSwitchingRef.current ||
            !mapReadyRef.current
          ) {
            return;
          }
          setMapStatus(loading ? 'updating' : 'ready');
        },
        onWebGLError: () => {
          webglErrorRef.current = true;
          setWebglError(true);
          setMapStatus('fallback');
        },
      });

      if (cancelled) {
        engine.dispose();
        engine = null;
        return;
      }

      engineRef.current = engine;

      if (activeStageRef.current > 0) {
        engine.setStage(activeStageRef.current, true);
      }
      if (matchingStagesRef.current) {
        engine.setFilteredStages(matchingStagesRef.current);
      }
      engine.setControlsEnabled(!modalOpenRef.current);
    };

    void initMap();

    return () => {
      cancelled = true;
      if (engine) {
        engine.dispose();
        engine = null;
      }
      engineRef.current = null;
    };
  }, []);

  // Sync geo telemetry label immediately when locale or edition changes
  useEffect(() => {
    const labelEl = geoLabelRef.current;
    if (!labelEl || !locMeta) return;
    const geo = lastCursorGeoRef.current;
    labelEl.textContent = geo
      ? t.app.formatGeoCursor(geo.lat, geo.lon, geo.elevM)
      : locMeta.geoDefaultLabel;
  }, [t, locMeta]);

  // Sync active stage with 3D engine
  useEffect(() => {
    engineRef.current?.setStage(activeStage);
  }, [activeStage]);

  // Sync active filter highlight with 3D engine
  useEffect(() => {
    engineRef.current?.setFilteredStages(matchingStages);
  }, [matchingStages]);

  // Guard map controls & clear hover tooltip while any modal/drawer/dialog is open
  useEffect(() => {
    engineRef.current?.setControlsEnabled(!anyModalOpen);
    if (anyModalOpen) {
      setHoveredStage(null);
    }
  }, [anyModalOpen]);

  const handleChangeEdition = useCallback(
    (nextYear: TourYear) => {
      if (nextYear === editionYearRef.current) return;
      persistTourYear(nextYear);
      setEditionYear(nextYear);
      setActiveStage(0);
      setActiveFilter('all');
      setDossierStageNumber(1);
      setInitialFocusClimbIndex(null);
      setIsDossierOpen(false);
      setHoveredStage(null);
      lastCursorGeoRef.current = null;

      const sync = getInitialEditionSync(nextYear);
      const hasRoutes = sync !== null && Object.keys(sync.stageRoutes).length > 0;

      if (sync) {
        setEdition(sync);
        if (engineRef.current) {
          appliedEngineYearRef.current = nextYear;
          engineRef.current.setEdition(sync, 0, false);
        }
      }

      if (!hasRoutes) {
        isSwitchingRef.current = true;
        setIsSwitchingEdition(true);
        if (!webglErrorRef.current) {
          setMapStatus('switching');
        }
      } else {
        isSwitchingRef.current = false;
        setIsSwitchingEdition(false);
        setMapStatus(
          webglErrorRef.current
            ? 'fallback'
            : mapReadyRef.current
              ? 'ready'
              : 'loading',
        );
      }
    },
    [],
  );

  const handleOpenIndex = useCallback((watchlistOnly = false) => {
    if (watchlistOnly) {
      setActiveFilter('watchlist');
    }
    setIsDossierOpen(false);
    setIsShortcutsOpen(false);
    setIsIndexOpen(true);
  }, []);

  const handleOpenDossier = useCallback(
    (stageNumber?: number) => {
      const target = stageNumber ?? (activeStage > 0 ? activeStage : 1);
      setInitialFocusClimbIndex(null);
      setDossierStageNumber(target);
      setActiveStage(target);
      setIsIndexOpen(false);
      setIsShortcutsOpen(false);
      setIsDossierOpen(true);
    },
    [activeStage],
  );

  const handleOpenClimbDossier = useCallback(
    (stageNumber: number, climbIndex: number) => {
      setInitialFocusClimbIndex(climbIndex);
      setDossierStageNumber(stageNumber);
      setActiveStage(stageNumber);
      setIsIndexOpen(false);
      setIsShortcutsOpen(false);
      setIsDossierOpen(true);
    },
    [],
  );

  const handleOpenShortcuts = useCallback(() => {
    setIsIndexOpen(false);
    setIsDossierOpen(false);
    setIsShortcutsOpen(true);
  }, []);

  const handleToggleWatch = useCallback(
    (stageNumber: number) => {
      const wasWatched = watchlist.has(stageNumber);
      toggleWatch(stageNumber);
      notify(
        wasWatched
          ? t.app.toastWatchRemoved(stageNumber)
          : t.app.toastWatchAdded(stageNumber),
      );
    },
    [notify, t, toggleWatch, watchlist],
  );

  const handleResetCamera = useCallback(() => {
    if (webglErrorRef.current || !engineRef.current) return;
    engineRef.current.resetCamera();
    notify(t.app.toastCameraReset);
  }, [notify, t]);

  const handleExportFullIcs = useCallback(async () => {
    const targetEdition = latestEditionRef.current;
    if (!targetEdition) return;
    const { downloadFullTourIcs } = await import('./utils/icsExport');
    downloadFullTourIcs(targetEdition, localeRef.current);
    const label = locMetaRef.current?.title ?? `Tour de France ${targetEdition.year}`;
    notify(t.app.toastExportedIcs(label));
  }, [notify, t]);

  const handleExportStageIcs = useCallback(
    async (stage: Stage) => {
      const targetEdition = latestEditionRef.current;
      if (!targetEdition) return;
      const { downloadStageIcs } = await import('./utils/icsExport');
      downloadStageIcs(targetEdition, stage, localeRef.current);
      notify(t.app.toastExportedIcs(t.stageHud.stageCounter(stage.number)));
    },
    [notify, t],
  );

  const handleExportStageGpx = useCallback(
    async (stage: Stage) => {
      const targetEdition = latestEditionRef.current;
      if (!targetEdition) return;
      const routesPromise = targetEdition.stageRoutes[String(stage.number)]
        ? Promise.resolve(targetEdition.stageRoutes)
        : loadStageRoutes(targetEdition.year);

      const [routes, { downloadStageRoute }] = await Promise.all([
        routesPromise,
        import('./utils/routeExport'),
      ]);

      const hydratedEdition = withEditionRoutes(targetEdition, routes);
      downloadStageRoute(hydratedEdition, stage, 'gpx');
      notify(t.app.toastExportedGpx(stage.number));
    },
    [notify, t],
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const maxStages = edition?.stages.length ?? 21;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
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
      } else if (e.key === '2') {
        e.preventDefault();
        engineRef.current?.setTopDownView(true);
      } else if (e.key === '3') {
        e.preventDefault();
        engineRef.current?.setTopDownView(false);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleResetCamera();
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        handleOpenIndex(false);
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleOpenDossier();
      } else if (e.key === '?') {
        e.preventDefault();
        handleOpenShortcuts();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    edition?.stages.length,
    handleOpenDossier,
    handleOpenIndex,
    handleOpenShortcuts,
    handleResetCamera,
    handleSelectStage,
  ]);

  const viewportWidth =
    typeof window !== 'undefined' ? window.innerWidth : 1024;
  const activeFilterLabel = t.scheduleModal.tabs[activeFilter];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[var(--paper)] text-[var(--ink)]">
      {/* Lightweight Paper Overlay */}
      <div
        className="paper-grain pointer-events-none fixed inset-0 z-10"
        aria-hidden="true"
      />

      {/* Full-Viewport 3D WebGL Topographic Relief Canvas (or 2D SVG Fallback) */}
      <main className="relative w-full h-full">
        <div
          ref={viewportRef}
          className={`relative w-full h-full ${
            webglError ? '' : 'cursor-grab active:cursor-grabbing'
          }`}
          aria-label={t.app.mapAriaLabel(editionYear)}
        >
          {webglError && edition && (
            <Suspense fallback={null}>
              <WebGLFallbackMap
                edition={edition}
                activeStage={activeStage}
                matchingStages={matchingStages}
                onSelectStage={handleSelectStage}
              />
            </Suspense>
          )}
        </div>

        {/* Projected 3D Telemetry Pins (Mutated via DOM refs at 60fps, zero React re-renders) */}
        {!webglError && edition && activeStage > 0 && markerSpecs.length > 0 && (
          <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
            {markerSpecs.map((m) => {
              let pinLabel = m.label;
              let pinSublabel = m.sublabel;
              if (
                localizedMarkerStage &&
                localizedMarkerStage.number === m.stageNumber
              ) {
                if (m.kind === 'start') {
                  pinLabel = localizedMarkerStage.startTown;
                  pinSublabel = t.app.pinStart(m.altitudeM);
                } else if (m.kind === 'finish') {
                  pinLabel = localizedMarkerStage.finishTown;
                  pinSublabel = m.isSummitFinish
                    ? t.app.pinSummit(m.altitudeM)
                    : t.app.pinFinish(m.altitudeM);
                } else if (m.kind === 'climb' && m.climbIndex !== undefined) {
                  pinLabel =
                    localizedMarkerStage.climbs[m.climbIndex]?.name ?? m.label;
                  pinSublabel = `${m.altitudeM}m`;
                }
              }

              const isInteractiveClimb =
                m.kind === 'climb' && m.climbIndex !== undefined;

              const pillClasses = `flex items-center gap-1.5 rounded-full border px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-sm backdrop-blur-sm whitespace-nowrap max-w-[144px] sm:max-w-none ${
                m.kind === 'finish'
                  ? 'border-[var(--ink)] bg-[var(--jaune)] text-[var(--ink)]'
                  : m.kind === 'climb'
                    ? 'border-[var(--pois)] bg-[var(--paper-elevated)]/95 text-[var(--ink)] transition-transform hover:scale-105 hover:border-[var(--ink)] hover:shadow-md'
                    : 'border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)]/92 text-[var(--ink)]'
              }`;

              const pillContents = (
                <>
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
                </>
              );

              return (
                <div
                  key={m.id}
                  ref={(el) => {
                    if (el) markerDomRefs.current.set(m.id, el);
                    else markerDomRefs.current.delete(m.id);
                  }}
                  style={{ opacity: 0, willChange: 'transform, opacity' }}
                  className="pointer-events-none absolute left-0 top-0 -translate-x-1/2 -translate-y-full pb-2 transition-opacity duration-200"
                >
                  {isInteractiveClimb ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenClimbDossier(m.stageNumber, m.climbIndex!)
                      }
                      aria-label={`${pinLabel} · ${pinSublabel} · ${t.stageHud.stageDossier}`}
                      title={`${pinLabel} (${pinSublabel}) · ${t.dossier.climbActionInspect}`}
                      className={`pointer-events-auto cursor-pointer ${pillClasses}`}
                    >
                      {pillContents}
                    </button>
                  ) : (
                    <div className={pillClasses}>{pillContents}</div>
                  )}
                  <div
                    className="mx-auto h-2 w-px bg-[var(--ink)]/50"
                    aria-hidden="true"
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Direct Map Route Hover Tooltip */}
        {!webglError &&
          edition &&
          !anyModalOpen &&
          hoveredStage &&
          hoveredStageObj &&
          hoveredStageLoc && (
            <div
              role="status"
              style={{
                left: `${Math.max(
                  150,
                  Math.min(viewportWidth - 150, hoveredStage.x),
                )}px`,
                top: `${
                  hoveredStage.y < 145
                    ? hoveredStage.y + 18
                    : hoveredStage.y - 14
                }px`,
                transform:
                  hoveredStage.y < 145
                    ? 'translate(-50%, 0)'
                    : 'translate(-50%, -100%)',
              }}
              className="pointer-events-none fixed z-20 max-w-[calc(100vw-24px)] rounded-xl border border-[var(--ink)] bg-[var(--ink)] px-3 py-2 text-[11px] font-mono-telemetry text-[var(--paper-elevated)] shadow-lg"
            >
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span
                  className="h-2 w-2 rounded-full shrink-0 border border-white/30"
                  style={{
                    backgroundColor: getStageTypeAccent(hoveredStageObj.type)
                      .dotColor,
                  }}
                  aria-hidden="true"
                />
                <span className="text-[var(--jaune)] font-semibold">
                  {locale === 'zh-CN'
                    ? `第 ${String(hoveredStageObj.number).padStart(2, '0')} 赛段`
                    : `Stage ${String(hoveredStageObj.number).padStart(2, '0')}`}
                </span>
                <span className="text-white/40">·</span>
                <span className="font-sans font-semibold text-white truncate max-w-[180px] sm:max-w-[260px]">
                  {hoveredStageLoc.startTown} → {hoveredStageLoc.finishTown}
                </span>
                <span className="text-white/40">·</span>
                <span className="text-white/85 shrink-0">
                  {hoveredStageObj.distanceKm.toFixed(1)} km
                </span>
              </div>
              <div className="mt-0.5 text-[10px] text-white/70 truncate">
                {t.app.mapHoverHint}
              </div>
            </div>
          )}
      </main>

      {edition && (
        <>
          {/* Top Navigation & Telemetry Bar */}
          <TopBar
            edition={edition}
            activeStage={activeStage}
            watchlistCount={watchlistCount}
            showDualTime={showDualTime}
            isSwitchingEdition={isSwitchingEdition}
            geoLabelRef={geoLabelRef}
            onChangeEdition={handleChangeEdition}
            onGoOverview={() => handleSelectStage(0)}
            onToggleDualTime={() => setShowDualTime((v) => !v)}
            onOpenIndex={handleOpenIndex}
            onExportFullIcs={handleExportFullIcs}
            onOpenShortcuts={handleOpenShortcuts}
          />

          {/* Active Filter Banner Pill */}
          {activeFilter !== 'all' && !anyModalOpen && (
            <div
              className={`pointer-events-none fixed left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-1.5rem)] transition-[top] duration-200 ${
                mapStatus !== 'ready'
                  ? 'top-[96px] sm:top-[108px]'
                  : 'top-[58px] sm:top-[70px]'
              }`}
            >
              <div
                role="status"
                className="toast-enter pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--glass-elevated)] pl-3 pr-1.5 py-1 backdrop-blur-md shadow-sm font-mono-telemetry text-[11px] text-[var(--ink)] whitespace-nowrap"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-[var(--jaune)] ring-1 ring-[var(--ink)]"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {t.app.filterActiveBanner(
                    activeFilterLabel,
                    matchingStages?.size ?? 0,
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--ink-hairline-strong)] bg-[var(--paper-elevated)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--jaune)] cursor-pointer shrink-0"
                >
                  <X className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>{t.app.clearFilter}</span>
                </button>
              </div>
            </div>
          )}

          {/* Editorial Overview / Active Stage Telemetry Card */}
          <StageHUD
            edition={edition}
            activeStage={activeStage}
            stage={currentStageObj}
            showDualTime={showDualTime}
            isWatched={currentStageObj ? isWatched(currentStageObj.number) : false}
            overviewCollapsed={overviewCollapsed}
            onToggleOverviewCollapsed={() => setOverviewCollapsed((v) => !v)}
            onSelectStage={handleSelectStage}
            onToggleWatch={handleToggleWatch}
            onOpenDossier={() => handleOpenDossier()}
            onOpenIndex={() => handleOpenIndex(false)}
            onExportStageGpx={handleExportStageGpx}
            onExportStageIcs={handleExportStageIcs}
          />

          {/* Free Orbit/Zoom/2D Camera Controls Toolbar */}
          {!webglError && (
            <CameraControlsHUD
              hasUserOrbited={hasUserOrbited}
              isTopDown={isTopDown}
              bearing={cameraTelemetry.bearing}
              zoom={cameraTelemetry.zoom}
              onZoomIn={() => engineRef.current?.zoomBy(0.8)}
              onZoomOut={() => engineRef.current?.zoomBy(-0.8)}
              onRotate={() => engineRef.current?.rotateBy(45)}
              onResetNorth={() => engineRef.current?.resetNorth()}
              onSetTopDown={(topDown) =>
                engineRef.current?.setTopDownView(topDown)
              }
              onToggleTopDown={() => engineRef.current?.toggleTopDownView()}
              onResetCamera={handleResetCamera}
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

          {/* Native Modal Schedule Index (lazy-loaded on first open) */}
          {mountIndex && (
            <Suspense fallback={null}>
              <ScheduleIndexModal
                open={isIndexOpen}
                edition={edition}
                activeStage={activeStage}
                filter={activeFilter}
                watchlist={watchlist}
                showDualTime={showDualTime}
                onChangeEdition={handleChangeEdition}
                onChangeFilter={setActiveFilter}
                onToggleWatch={handleToggleWatch}
                onFlyToStage={(num) => {
                  handleSelectStage(num);
                  setIsIndexOpen(false);
                }}
                onOpenDossier={(num) => handleOpenDossier(num)}
                onExportFullIcs={handleExportFullIcs}
                onRequestClose={() => setIsIndexOpen(false)}
              />
            </Suspense>
          )}

          {/* Native Modal Slide-Over Stage Dossier (lazy-loaded on first open) */}
          {mountDossier && (
            <Suspense fallback={null}>
              <StageDossierDrawer
                open={isDossierOpen}
                edition={edition}
                stage={dossierStageObj}
                isWatched={
                  dossierStageObj ? isWatched(dossierStageObj.number) : false
                }
                initialFocusClimbIndex={initialFocusClimbIndex}
                onToggleWatch={handleToggleWatch}
                onSelectStage={(num) => {
                  setInitialFocusClimbIndex(null);
                  setDossierStageNumber(num);
                  setActiveStage(num);
                }}
                onHighlightSegment={(coords) => {
                  engineRef.current?.setHighlightedSegment(coords);
                }}
                onExportStageIcs={handleExportStageIcs}
                onNotify={notify}
                onFlyAndClose={(num) => {
                  handleSelectStage(num);
                  setIsDossierOpen(false);
                  setInitialFocusClimbIndex(null);
                }}
                onRequestClose={() => {
                  engineRef.current?.setHighlightedSegment(null);
                  setIsDossierOpen(false);
                  setInitialFocusClimbIndex(null);
                }}
              />
            </Suspense>
          )}

          {/* Native Modal Keyboard & Map Controls Cheatsheet (lazy-loaded on first open) */}
          {mountShortcuts && (
            <Suspense fallback={null}>
              <ShortcutsModal
                open={isShortcutsOpen}
                onRequestClose={() => setIsShortcutsOpen(false)}
              />
            </Suspense>
          )}
        </>
      )}

      {/* Desktop Cartographic Crosshair Cursor (no-op) */}
      <CartographicCursor />

      {/* Non-Blocking Live Map Status Pill */}
      <MapStatusPill status={mapStatus} year={editionYear} />

      {/* Subtle Action Confirmation Toast */}
      <ToastBanner message={toastMessage} />
    </div>
  );
}

export default App;
