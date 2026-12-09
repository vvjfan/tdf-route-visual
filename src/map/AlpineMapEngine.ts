import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import mlcontour from 'maplibre-contour';
import type { ClimbCategory, Stage, TourEdition, TourYear } from '../data/types';
import { buildSwissAlpineStyle, type DemSourceInstance } from './swissAlpineStyle';

export interface ActiveMarkerSpec {
  id: string;
  stageNumber: number;
  kind: 'start' | 'finish' | 'climb';
  label: string;
  sublabel: string;
  altitudeM: number;
  isSummitFinish?: boolean;
  climbIndex?: number;
  category?: ClimbCategory;
  lonLat: [number, number];
}

export interface ProjectedMarkerScreen {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface CameraTelemetry {
  zoom: number;
  pitch: number;
  bearing: number;
}

export interface HoveredStageInfo {
  stageNumber: number;
  x: number;
  y: number;
}

export interface AlpineMapCallbacks {
  onProjectedMarkers?: (screens: ProjectedMarkerScreen[]) => void;
  onActiveMarkerSpecs?: (specs: ActiveMarkerSpec[]) => void;
  onCursorGeoMove?: (lon: number, lat: number, elevM: number) => void;
  onCursorGeoLeave?: () => void;
  onUserOrbitChange?: (hasOrbited: boolean) => void;
  onTopDownChange?: (isTopDown: boolean) => void;
  onCameraTelemetry?: (telemetry: CameraTelemetry) => void;
  onStageClick?: (stageNumber: number) => void;
  onStageHover?: (info: HoveredStageInfo | null) => void;
  onMapReady?: () => void;
  onTileLoadingChange?: (loading: boolean) => void;
  onWebGLError?: () => void;
}

interface CachedStageEntry {
  feature: GeoJSON.Feature<GeoJSON.LineString>;
  bounds: maplibregl.LngLatBounds;
  center: [number, number];
  spanLon: number;
  spanLat: number;
}

interface EditionGeoCache {
  stageRoutesRef: TourEdition['stageRoutes'];
  stagesRef: TourEdition['stages'];
  allStagesFC: GeoJSON.FeatureCollection<GeoJSON.LineString>;
  transferArcsFC: GeoJSON.FeatureCollection<GeoJSON.LineString>;
  stageMap: Map<number, CachedStageEntry>;
}

const EMPTY_FEATURE_COLLECTION: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

let sharedDemSource: DemSourceInstance | null = null;
let protocolRegistered = false;

function getSharedDemSource(): DemSourceInstance {
  if (!sharedDemSource) {
    sharedDemSource = new mlcontour.DemSource({
      url: 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
      encoding: 'terrarium',
      maxzoom: 12,
      worker: true,
    });
  }
  if (!protocolRegistered) {
    sharedDemSource.setupMaplibre(maplibregl);
    protocolRegistered = true;
  }
  return sharedDemSource;
}

function getStageCoordinates(edition: TourEdition, stage: Stage): [number, number][] {
  const realCoords = edition.stageRoutes[String(stage.number)];
  if (Array.isArray(realCoords) && realCoords.length >= 2) {
    return realCoords;
  }
  return stage.waypoints;
}

function buildStageMarkers(
  edition: TourEdition,
  stage: Stage,
  coords: [number, number][],
): ActiveMarkerSpec[] {
  const markers: ActiveMarkerSpec[] = [];
  const startCoord = coords[0];
  const finishCoord = coords[coords.length - 1];
  const sameTown =
    Math.hypot(startCoord[0] - finishCoord[0], startCoord[1] - finishCoord[1]) < 0.08;

  if (!sameTown) {
    markers.push({
      id: `${edition.year}-s${stage.number}-start`,
      stageNumber: stage.number,
      kind: 'start',
      label: stage.startTown,
      sublabel: `START · ${stage.startAltitudeM}m`,
      altitudeM: stage.startAltitudeM,
      lonLat: startCoord,
    });
  }

  markers.push({
    id: `${edition.year}-s${stage.number}-finish`,
    stageNumber: stage.number,
    kind: 'finish',
    label: stage.finishTown,
    sublabel: stage.isSummitFinish
      ? `SUMMIT · ${stage.finishAltitudeM}m`
      : `FINISH · ${stage.finishAltitudeM}m`,
    altitudeM: stage.finishAltitudeM,
    isSummitFinish: stage.isSummitFinish,
    lonLat: finishCoord,
  });

  const rankedClimbs = [...stage.climbs]
    .filter((c) => !c.isSummitFinish)
    .sort((a, b) => {
      const order = { HC: 5, '1': 4, '2': 3, '3': 2, '4': 1 };
      return order[b.category] - order[a.category];
    })
    .slice(0, 2);

  rankedClimbs.forEach((climb, idx) => {
    markers.push({
      id: `${edition.year}-s${stage.number}-climb-${idx}`,
      stageNumber: stage.number,
      kind: 'climb',
      label: climb.name,
      sublabel: `${climb.altitudeM}m`,
      altitudeM: climb.altitudeM,
      climbIndex: stage.climbs.indexOf(climb),
      category: climb.category,
      lonLat: climb.lonLat,
    });
  });

  return markers;
}

export class AlpineMapEngine {
  private container: HTMLElement;
  private edition: TourEdition;
  private callbacks: AlpineMapCallbacks;
  private map!: maplibregl.Map;
  private isLoaded = false;
  private disposed = false;
  private reducedMotion = false;
  private controlsEnabled = true;

  private viewportW = 0;
  private viewportH = 0;
  private resizeObserver: ResizeObserver | null = null;

  private activeStage = 0;
  private pendingFilter: Set<number> | null = null;
  private pendingSegment: [number, number][] | null = null;
  private activeMarkers: ActiveMarkerSpec[] = [];
  private hasUserOrbited = false;
  private isTopDown = false;
  private isMoving = false;
  private hoveredStageNumber = -1;

  private lastGeoReport = 0;
  private lastHoverReport = 0;
  private lastTelemetryReport = 0;
  private lastTelemetry: CameraTelemetry | null = null;
  private tileLoadingTimer = 0;
  private isTileLoadingEmitted = false;
  private drawRafId = 0;

  private geoCache = new Map<TourYear, EditionGeoCache>();
  private lastProjectedCache = new Map<string, ProjectedMarkerScreen>();

  constructor(
    container: HTMLElement,
    initialEdition: TourEdition,
    callbacks: AlpineMapCallbacks = {},
  ) {
    this.container = container;
    this.edition = initialEdition;
    this.callbacks = callbacks;
    this.viewportW = container.clientWidth;
    this.viewportH = container.clientHeight;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const demSource = getSharedDemSource();
      const isNarrow = Math.max(320, this.viewportW) < 768;
      const initialCam = isNarrow
        ? initialEdition.overviewCamera.narrow
        : initialEdition.overviewCamera.desktop;

      this.map = new maplibregl.Map({
        container,
        style: buildSwissAlpineStyle(demSource),
        center: initialCam.center,
        zoom: initialCam.zoom,
        pitch: initialCam.pitch,
        bearing: initialCam.bearing,
        maxPitch: 78,
        minZoom: 3.2,
        maxZoom: 15.5,
        fadeDuration: 120,
        trackResize: false,
        attributionControl: false,
        dragRotate: true,
        pitchWithRotate: true,
      });

      this.map.addControl(
        new maplibregl.AttributionControl({ compact: true }),
        'bottom-right',
      );

      this.bindEvents();
      this.setupResizeObserver();
      this.container.addEventListener('mouseleave', this.handleContainerMouseLeave);
    } catch {
      this.callbacks.onWebGLError?.();
    }
  }

  private handleContainerMouseLeave = (): void => {
    this.clearStageHover();
    this.callbacks.onCursorGeoLeave?.();
  };

  private setupResizeObserver(): void {
    if (typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver((entries) => {
      if (this.disposed) return;
      const entry = entries[0];
      const nextW = entry ? Math.round(entry.contentRect.width) : this.container.clientWidth;
      const nextH = entry ? Math.round(entry.contentRect.height) : this.container.clientHeight;
      if (nextW === this.viewportW && nextH === this.viewportH) return;
      this.viewportW = nextW;
      this.viewportH = nextH;
      if (nextW > 0 && nextH > 0) {
        this.map?.resize();
        if (this.isLoaded) {
          this.projectMarkers();
        }
      }
    });
    this.resizeObserver.observe(this.container);
  }

  private getEditionGeoCache(edition: TourEdition): EditionGeoCache {
    const existing = this.geoCache.get(edition.year);
    if (
      existing &&
      existing.stageRoutesRef === edition.stageRoutes &&
      existing.stagesRef === edition.stages
    ) {
      return existing;
    }

    const stageMap = new Map<number, CachedStageEntry>();
    const allStageFeatures: GeoJSON.Feature<GeoJSON.LineString>[] = [];

    for (const stage of edition.stages) {
      const coords = getStageCoordinates(edition, stage);
      const feature: GeoJSON.Feature<GeoJSON.LineString> = {
        type: 'Feature',
        properties: {
          stageNumber: stage.number,
          type: stage.type,
        },
        geometry: {
          type: 'LineString',
          coordinates: coords,
        },
      };

      const bounds = new maplibregl.LngLatBounds();
      for (const c of coords) {
        bounds.extend(c);
      }

      const sw = bounds.getSouthWest();
      const ne = bounds.getNorthEast();
      const centerLon = (sw.lng + ne.lng) / 2;
      const centerLat = (sw.lat + ne.lat) / 2;
      const latRad = (centerLat * Math.PI) / 180;
      const spanLon = Math.max(0.055, (ne.lng - sw.lng) * 1.12);
      const spanLat = Math.max(
        0.045,
        ((ne.lat - sw.lat) / Math.max(0.4, Math.cos(latRad))) * 1.18,
      );

      stageMap.set(stage.number, {
        feature,
        bounds,
        center: [centerLon, centerLat],
        spanLon,
        spanLat,
      });
      allStageFeatures.push(feature);
    }

    const transferFeatures: GeoJSON.Feature<GeoJSON.LineString>[] = [];
    for (let i = 0; i < edition.stages.length - 1; i++) {
      const currCoords = getStageCoordinates(edition, edition.stages[i]);
      const nextCoords = getStageCoordinates(edition, edition.stages[i + 1]);
      const a = currCoords[currCoords.length - 1];
      const b = nextCoords[0];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.06) {
        transferFeatures.push({
          type: 'Feature',
          properties: { fromStage: edition.stages[i].number },
          geometry: {
            type: 'LineString',
            coordinates: [a, b],
          },
        });
      }
    }

    const built: EditionGeoCache = {
      stageRoutesRef: edition.stageRoutes,
      stagesRef: edition.stages,
      allStagesFC: {
        type: 'FeatureCollection',
        features: allStageFeatures,
      },
      transferArcsFC: {
        type: 'FeatureCollection',
        features: transferFeatures,
      },
      stageMap,
    };

    this.geoCache.set(edition.year, built);
    return built;
  }

  private bindEvents(): void {
    this.map.on('error', (ev) => {
      // Only fall back to 2D SVG if WebGL context itself fails
      const msg = String(ev?.error?.message ?? '');
      if (msg.toLowerCase().includes('webgl')) {
        if (this.tileLoadingTimer) {
          window.clearTimeout(this.tileLoadingTimer);
          this.tileLoadingTimer = 0;
        }
        this.callbacks.onWebGLError?.();
      }
    });

    this.map.on('load', () => {
      if (this.disposed) return;
      this.isLoaded = true;
      this.addRouteLayers();
      this.applyStageToMap(this.activeStage, true);
      this.applySegmentToMap(this.pendingSegment);
      this.emitCameraTelemetry(true);
      this.callbacks.onMapReady?.();
    });

    this.map.on('dataloading', () => {
      if (this.disposed || this.isTileLoadingEmitted || this.tileLoadingTimer !== 0) return;
      this.tileLoadingTimer = window.setTimeout(() => {
        this.tileLoadingTimer = 0;
        if (this.disposed) return;
        this.isTileLoadingEmitted = true;
        this.callbacks.onTileLoadingChange?.(true);
      }, 180);
    });

    this.map.on('idle', () => {
      if (this.disposed) return;
      if (this.tileLoadingTimer) {
        window.clearTimeout(this.tileLoadingTimer);
        this.tileLoadingTimer = 0;
      }
      if (this.isTileLoadingEmitted) {
        this.isTileLoadingEmitted = false;
        this.callbacks.onTileLoadingChange?.(false);
      }
      this.projectMarkers();
    });

    this.map.on('movestart', () => {
      this.isMoving = true;
      this.clearStageHover();
    });

    this.map.on('move', () => {
      this.projectMarkers();
      this.emitCameraTelemetry(false);
    });

    this.map.on('moveend', () => {
      this.isMoving = false;
      this.projectMarkers();
      this.emitCameraTelemetry(true);
    });

    this.map.on('pitchend', () => {
      if (this.isTopDown && this.map.getPitch() > 8) {
        this.isTopDown = false;
        this.callbacks.onTopDownChange?.(false);
      }
    });

    this.map.on('mousemove', (e) => {
      if (this.disposed || this.isMoving || !this.callbacks.onCursorGeoMove) return;
      const now = performance.now();
      if (now - this.lastGeoReport < 100) return;
      this.lastGeoReport = now;
      const elev = this.map.queryTerrainElevation(e.lngLat);
      const elevM =
        typeof elev === 'number' && Number.isFinite(elev) ? Math.max(0, Math.round(elev)) : 0;
      this.callbacks.onCursorGeoMove(e.lngLat.lng, e.lngLat.lat, elevM);
    });

    this.map.on('mousemove', 'all-stages-hit', (e) => {
      if (this.disposed || !this.controlsEnabled || this.isMoving) return;
      const feature = e.features?.[0];
      const rawStage = feature?.properties?.stageNumber;
      const stageNumber = typeof rawStage === 'number' ? rawStage : Number(rawStage);
      if (!Number.isFinite(stageNumber) || stageNumber <= 0) return;

      const now = performance.now();
      const stageChanged = stageNumber !== this.hoveredStageNumber;
      if (!stageChanged && now - this.lastHoverReport < 40) return;
      this.lastHoverReport = now;

      if (stageChanged) {
        this.hoveredStageNumber = stageNumber;
        if (this.map.getLayer('hovered-stage-line')) {
          this.map.setFilter('hovered-stage-line', ['==', ['get', 'stageNumber'], stageNumber]);
        }
        this.map.getCanvas().style.cursor = 'pointer';
      }

      this.callbacks.onStageHover?.({
        stageNumber,
        x: e.point.x,
        y: e.point.y,
      });
    });

    this.map.on('mouseleave', 'all-stages-hit', () => {
      this.clearStageHover();
    });

    this.map.on('click', 'all-stages-hit', (e) => {
      if (this.disposed || !this.controlsEnabled) return;
      const rawStage = e.features?.[0]?.properties?.stageNumber;
      const stageNumber = typeof rawStage === 'number' ? rawStage : Number(rawStage);
      if (Number.isFinite(stageNumber) && stageNumber > 0) {
        this.callbacks.onStageClick?.(stageNumber);
      }
    });

    const markUserInteraction = (e: { originalEvent?: unknown }) => {
      if (!e.originalEvent) return;
      if (!this.hasUserOrbited) {
        this.hasUserOrbited = true;
        this.callbacks.onUserOrbitChange?.(true);
      }
    };

    this.map.on('dragstart', markUserInteraction);
    this.map.on('rotatestart', markUserInteraction);
    this.map.on('pitchstart', markUserInteraction);
    this.map.on('zoomstart', markUserInteraction);
  }

  private clearStageHover(): void {
    if (this.hoveredStageNumber === -1) return;
    this.hoveredStageNumber = -1;
    if (this.isLoaded && this.map.getLayer('hovered-stage-line')) {
      this.map.setFilter('hovered-stage-line', ['==', ['get', 'stageNumber'], -1]);
    }
    if (this.map?.getCanvas()) {
      this.map.getCanvas().style.cursor = '';
    }
    this.callbacks.onStageHover?.(null);
  }

  private emitCameraTelemetry(force: boolean): void {
    if (this.disposed || !this.callbacks.onCameraTelemetry || !this.map) return;
    const now = performance.now();
    if (!force && now - this.lastTelemetryReport < 60) return;
    this.lastTelemetryReport = now;

    const zoom = Number(this.map.getZoom().toFixed(2));
    const pitch = Number(this.map.getPitch().toFixed(1));
    const bearing = Number(this.map.getBearing().toFixed(1));

    if (
      !force &&
      this.lastTelemetry &&
      this.lastTelemetry.zoom === zoom &&
      this.lastTelemetry.pitch === pitch &&
      this.lastTelemetry.bearing === bearing
    ) {
      return;
    }

    this.lastTelemetry = { zoom, pitch, bearing };
    this.callbacks.onCameraTelemetry(this.lastTelemetry);
  }

  private addRouteLayers(): void {
    const cache = this.getEditionGeoCache(this.edition);

    this.map.addSource('transfer-arcs', {
      type: 'geojson',
      data: cache.transferArcsFC,
    });

    this.map.addLayer({
      id: 'transfer-arcs-line',
      type: 'line',
      source: 'transfer-arcs',
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': '#5C5953',
        'line-width': 1.1,
        'line-opacity': 0.3,
        'line-dasharray': [2.5, 2.5],
      },
    });

    this.map.addSource('all-stages', {
      type: 'geojson',
      data: cache.allStagesFC,
    });

    this.map.addLayer({
      id: 'all-stages-line',
      type: 'line',
      source: 'all-stages',
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': '#FFD400',
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2.2, 10, 3.4, 14, 4.4],
        'line-opacity': 0.92,
      },
    });

    this.map.addLayer({
      id: 'hovered-stage-line',
      type: 'line',
      source: 'all-stages',
      filter: ['==', ['get', 'stageNumber'], -1],
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': '#111110',
        'line-opacity': 0.85,
        'line-width': 5.5,
      },
    });

    this.map.addLayer({
      id: 'all-stages-hit',
      type: 'line',
      source: 'all-stages',
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-width': 16,
        'line-opacity': 0,
      },
    });

    this.map.addSource('active-stage', {
      type: 'geojson',
      lineMetrics: true,
      data: EMPTY_FEATURE_COLLECTION,
    });

    this.map.addLayer({
      id: 'active-route-shadow',
      type: 'line',
      source: 'active-stage',
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': 'rgba(17, 17, 16, 0.28)',
        'line-width': ['interpolate', ['linear'], ['zoom'], 5, 8, 11, 14, 15, 18],
        'line-blur': 6,
      },
    });

    this.map.addLayer({
      id: 'active-route-casing',
      type: 'line',
      source: 'active-stage',
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': '#111110',
        'line-width': ['interpolate', ['linear'], ['zoom'], 5, 5.2, 11, 8.2, 15, 10.5],
      },
    });

    this.map.addLayer({
      id: 'active-route-core',
      type: 'line',
      source: 'active-stage',
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': '#FFD400',
        'line-width': ['interpolate', ['linear'], ['zoom'], 5, 3.0, 11, 5.0, 15, 6.8],
      },
    });

    this.map.addSource('active-segment', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });

    this.map.addLayer({
      id: 'active-segment-casing',
      type: 'line',
      source: 'active-segment',
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': '#FAF8F4',
        'line-width': ['interpolate', ['linear'], ['zoom'], 5, 7.2, 11, 10.8, 15, 13.5],
        'line-opacity': 0.92,
      },
    });

    this.map.addLayer({
      id: 'active-segment-line',
      type: 'line',
      source: 'active-segment',
      layout: {
        'line-cap': 'round',
        'line-join': 'round',
      },
      paint: {
        'line-color': '#D62828',
        'line-width': ['interpolate', ['linear'], ['zoom'], 5, 4.0, 11, 6.2, 15, 8.2],
      },
    });

    this.map.addSource('active-anchors', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });

    this.map.addLayer({
      id: 'active-anchors-circle',
      type: 'circle',
      source: 'active-anchors',
      paint: {
        'circle-radius': [
          'match',
          ['get', 'kind'],
          'finish',
          6.5,
          'climb',
          5.2,
          5.0,
        ],
        'circle-color': [
          'match',
          ['get', 'kind'],
          'finish',
          '#FFD400',
          'climb',
          '#D62828',
          '#111110',
        ],
        'circle-stroke-color': [
          'match',
          ['get', 'kind'],
          'climb',
          '#FAF8F4',
          'finish',
          '#111110',
          '#FAF8F4',
        ],
        'circle-stroke-width': 2.0,
      },
    });
  }

  private applyRouteDrawProgress(p: number): void {
    const p1 = Math.max(0.002, Math.min(0.994, p));
    const p2 = Math.min(0.998, p1 + 0.003);

    if (this.map.getLayer('active-route-shadow')) {
      this.map.setPaintProperty('active-route-shadow', 'line-gradient', [
        'interpolate',
        ['linear'],
        ['line-progress'],
        0,
        'rgba(17, 17, 16, 0.28)',
        p1,
        'rgba(17, 17, 16, 0.28)',
        p2,
        'rgba(17, 17, 16, 0)',
        1,
        'rgba(17, 17, 16, 0)',
      ]);
    }

    if (this.map.getLayer('active-route-casing')) {
      this.map.setPaintProperty('active-route-casing', 'line-gradient', [
        'interpolate',
        ['linear'],
        ['line-progress'],
        0,
        '#111110',
        p1,
        '#111110',
        p2,
        'rgba(17, 17, 16, 0)',
        1,
        'rgba(17, 17, 16, 0)',
      ]);
    }

    if (this.map.getLayer('active-route-core')) {
      this.map.setPaintProperty('active-route-core', 'line-gradient', [
        'interpolate',
        ['linear'],
        ['line-progress'],
        0,
        '#FFD400',
        p1,
        '#FFD400',
        p2,
        'rgba(255, 212, 0, 0)',
        1,
        'rgba(255, 212, 0, 0)',
      ]);
    }
  }

  private clearRouteDrawGradients(): void {
    const layers: Array<[string, string]> = [
      ['active-route-shadow', 'rgba(17, 17, 16, 0.28)'],
      ['active-route-casing', '#111110'],
      ['active-route-core', '#FFD400'],
    ];

    for (const [layerId, solidColor] of layers) {
      if (!this.map.getLayer(layerId)) continue;
      if (this.map.getPaintProperty(layerId, 'line-gradient') !== undefined) {
        this.map.setPaintProperty(layerId, 'line-gradient', undefined);
      }
      if (this.map.getPaintProperty(layerId, 'line-color') !== solidColor) {
        this.map.setPaintProperty(layerId, 'line-color', solidColor);
      }
    }
  }

  private flyToStage(stage: Stage, entry: CachedStageEntry, immediate: boolean): void {
    const w = Math.max(320, this.viewportW);
    const h = Math.max(480, this.viewportH);
    const isNarrow = w < 768;

    const padding = isNarrow
      ? { left: 28, right: 28, top: 72, bottom: 356 }
      : { left: 425, right: 78, top: 82, bottom: 142 };

    const effW = Math.max(180, w - padding.left - padding.right);
    const effH = Math.max(220, h - padding.top - padding.bottom);

    const zoomX = Math.log2((360 * effW) / (512 * entry.spanLon));
    const zoomY = Math.log2((360 * effH) / (512 * entry.spanLat));
    const maxZoom = stage.distanceKm < 35 ? 12.6 : 11.4;
    const targetZoom = Math.max(6.8, Math.min(maxZoom, Math.min(zoomX, zoomY) + 0.35));

    const pitch = stage.type === 'mountain' ? 60 : stage.type === 'hilly' ? 52 : 44;
    const bearing = stage.number % 2 === 0 ? -18 : 16;

    this.map.flyTo({
      center: entry.center,
      zoom: targetZoom,
      pitch,
      bearing,
      padding,
      duration: immediate || this.reducedMotion ? 0 : 1200,
      essential: true,
    });
  }

  public setEdition(edition: TourEdition, stageNumber = 0, immediate = false): void {
    this.edition = edition;
    this.clearStageHover();

    if (this.isLoaded) {
      const cache = this.getEditionGeoCache(edition);
      const transferSource = this.map.getSource('transfer-arcs') as
        | maplibregl.GeoJSONSource
        | undefined;
      const allStagesSource = this.map.getSource('all-stages') as
        | maplibregl.GeoJSONSource
        | undefined;
      transferSource?.setData(cache.transferArcsFC);
      allStagesSource?.setData(cache.allStagesFC);
    }

    this.setHighlightedSegment(null);
    this.setStage(stageNumber, immediate);
  }

  public updateStageRoutes(
    year: TourYear,
    routes: Record<string, [number, number][]>,
  ): void {
    this.geoCache.delete(year);
    if (this.edition.year !== year || this.edition.stageRoutes === routes) {
      return;
    }

    this.edition = {
      ...this.edition,
      stageRoutes: routes,
    };

    if (!this.isLoaded) return;

    const cache = this.getEditionGeoCache(this.edition);
    const transferSource = this.map.getSource('transfer-arcs') as
      | maplibregl.GeoJSONSource
      | undefined;
    const allStagesSource = this.map.getSource('all-stages') as
      | maplibregl.GeoJSONSource
      | undefined;

    transferSource?.setData(cache.transferArcsFC);
    allStagesSource?.setData(cache.allStagesFC);

    if (this.activeStage > 0) {
      const stage = this.edition.stages.find((s) => s.number === this.activeStage);
      const entry = stage ? cache.stageMap.get(stage.number) : undefined;
      if (!stage || !entry) return;

      const coords = entry.feature.geometry.coordinates as [number, number][];
      this.activeMarkers = buildStageMarkers(this.edition, stage, coords);
      this.lastProjectedCache.clear();
      this.callbacks.onActiveMarkerSpecs?.(this.activeMarkers);

      const anchorsSource = this.map.getSource('active-anchors') as
        | maplibregl.GeoJSONSource
        | undefined;
      anchorsSource?.setData({
        type: 'FeatureCollection',
        features: this.activeMarkers.map((m) => ({
          type: 'Feature',
          properties: { kind: m.kind },
          geometry: {
            type: 'Point',
            coordinates: m.lonLat,
          },
        })),
      });

      const activeSource = this.map.getSource('active-stage') as
        | maplibregl.GeoJSONSource
        | undefined;
      cancelAnimationFrame(this.drawRafId);
      this.clearRouteDrawGradients();
      activeSource?.setData(entry.feature);

      this.projectMarkers();

      if (!this.hasUserOrbited) {
        this.flyToStage(stage, entry, false);
      }
    }
  }

  public setStage(stageNumber: number, immediate = false): void {
    const maxStage = this.edition.stages.length;
    const clamped = Math.max(0, Math.min(maxStage, Math.round(stageNumber)));
    this.activeStage = clamped;
    this.clearStageHover();

    this.hasUserOrbited = false;
    this.isTopDown = false;
    this.callbacks.onUserOrbitChange?.(false);
    this.callbacks.onTopDownChange?.(false);

    if (this.isLoaded) {
      this.applyStageToMap(clamped, immediate);
    }
  }

  private applyStageToMap(stageNumber: number, immediate: boolean): void {
    cancelAnimationFrame(this.drawRafId);

    const activeSource = this.map.getSource('active-stage') as
      | maplibregl.GeoJSONSource
      | undefined;
    const anchorsSource = this.map.getSource('active-anchors') as
      | maplibregl.GeoJSONSource
      | undefined;

    const w = Math.max(320, this.viewportW);
    const isNarrow = w < 768;

    if (stageNumber === 0) {
      this.activeMarkers = [];
      this.lastProjectedCache.clear();
      this.callbacks.onActiveMarkerSpecs?.([]);
      this.clearRouteDrawGradients();
      activeSource?.setData(EMPTY_FEATURE_COLLECTION);
      anchorsSource?.setData(EMPTY_FEATURE_COLLECTION);

      if (this.map.getLayer('all-stages-line')) {
        this.applyFilterToMap(this.pendingFilter);
      }

      const padding = isNarrow
        ? { left: 20, right: 20, top: 72, bottom: 250 }
        : { left: 420, right: 64, top: 72, bottom: 132 };
      const overviewCam = isNarrow
        ? this.edition.overviewCamera.narrow
        : this.edition.overviewCamera.desktop;

      this.map.flyTo({
        center: overviewCam.center,
        zoom: overviewCam.zoom,
        pitch: overviewCam.pitch,
        bearing: overviewCam.bearing,
        padding,
        duration: immediate || this.reducedMotion ? 0 : 1200,
        essential: true,
      });
      return;
    }

    const stage = this.edition.stages.find((s) => s.number === stageNumber);
    if (!stage) return;

    const cache = this.getEditionGeoCache(this.edition);
    const entry = cache.stageMap.get(stage.number);
    if (!entry) return;

    const coords = entry.feature.geometry.coordinates as [number, number][];
    this.activeMarkers = buildStageMarkers(this.edition, stage, coords);
    this.lastProjectedCache.clear();
    this.callbacks.onActiveMarkerSpecs?.(this.activeMarkers);

    // Terrain-draped anchor circles
    anchorsSource?.setData({
      type: 'FeatureCollection',
      features: this.activeMarkers.map((m) => ({
        type: 'Feature',
        properties: { kind: m.kind },
        geometry: {
          type: 'Point',
          coordinates: m.lonLat,
        },
      })),
    });

    // GPU-only line-gradient draw-in (1x setData per stage switch)
    if (immediate || this.reducedMotion || coords.length < 4) {
      this.clearRouteDrawGradients();
      activeSource?.setData(entry.feature);
    } else {
      this.applyRouteDrawProgress(0);
      activeSource?.setData(entry.feature);

      const start = performance.now();
      const drawDuration = 420;
      const stepDraw = (now: number) => {
        if (this.disposed || this.activeStage !== stageNumber) return;
        const t = Math.min(1, (now - start) / drawDuration);
        const eased = 1 - Math.pow(1 - t, 3);
        if (eased >= 0.995 || t >= 1) {
          this.clearRouteDrawGradients();
          return;
        }
        this.applyRouteDrawProgress(eased);
        this.drawRafId = requestAnimationFrame(stepDraw);
      };
      this.drawRafId = requestAnimationFrame(stepDraw);
    }

    this.applyFilterToMap(this.pendingFilter);
    this.flyToStage(stage, entry, immediate);
    this.projectMarkers();
  }

  public setFilteredStages(matchingStages: Set<number> | null): void {
    this.pendingFilter = matchingStages;
    if (this.isLoaded) {
      this.applyFilterToMap(matchingStages);
    }
  }

  private applyFilterToMap(matchingStages: Set<number> | null): void {
    if (!this.map.getLayer('all-stages-line')) return;
    const isOverview = this.activeStage === 0;

    if (isOverview) {
      this.map.setPaintProperty('all-stages-line', 'line-width', [
        'interpolate',
        ['linear'],
        ['zoom'],
        4,
        2.2,
        10,
        3.4,
        14,
        4.4,
      ]);

      if (!matchingStages) {
        this.map.setPaintProperty('all-stages-line', 'line-color', '#FFD400');
        this.map.setPaintProperty('all-stages-line', 'line-opacity', 0.92);
        return;
      }

      const ids = [...matchingStages];
      this.map.setPaintProperty('all-stages-line', 'line-color', [
        'case',
        ['in', ['get', 'stageNumber'], ['literal', ids]],
        '#FFD400',
        '#7C786E',
      ]);
      this.map.setPaintProperty('all-stages-line', 'line-opacity', [
        'case',
        ['in', ['get', 'stageNumber'], ['literal', ids]],
        1,
        0.18,
      ]);
      return;
    }

    this.map.setPaintProperty('all-stages-line', 'line-width', [
      'interpolate',
      ['linear'],
      ['zoom'],
      4,
      1.5,
      10,
      2.6,
      14,
      3.5,
    ]);

    if (!matchingStages) {
      this.map.setPaintProperty('all-stages-line', 'line-opacity', [
        'case',
        ['==', ['get', 'stageNumber'], this.activeStage],
        0.12,
        0.42,
      ]);
      this.map.setPaintProperty('all-stages-line', 'line-color', '#2B2925');
      return;
    }

    const ids = [...matchingStages];
    this.map.setPaintProperty('all-stages-line', 'line-opacity', [
      'case',
      ['in', ['get', 'stageNumber'], ['literal', ids]],
      0.78,
      0.1,
    ]);
    this.map.setPaintProperty('all-stages-line', 'line-color', [
      'case',
      ['in', ['get', 'stageNumber'], ['literal', ids]],
      '#111110',
      '#7C786E',
    ]);
  }

  public setHighlightedSegment(coords: [number, number][] | null): void {
    this.pendingSegment = coords;
    if (this.isLoaded) {
      this.applySegmentToMap(coords);
    }
  }

  private applySegmentToMap(coords: [number, number][] | null): void {
    const segSource = this.map.getSource('active-segment') as
      | maplibregl.GeoJSONSource
      | undefined;
    if (!segSource) return;

    if (!coords || coords.length < 2) {
      segSource.setData(EMPTY_FEATURE_COLLECTION);
      return;
    }

    segSource.setData({
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: coords,
      },
    });
  }

  public resetCamera(): void {
    this.setStage(this.activeStage, false);
  }

  public resetNorth(): void {
    if (!this.isLoaded) return;
    const bearingChanged = Math.abs(this.map.getBearing()) > 0.5;
    this.map.easeTo({
      bearing: 0,
      duration: this.reducedMotion ? 0 : 420,
    });
    if (bearingChanged && !this.hasUserOrbited) {
      this.hasUserOrbited = true;
      this.callbacks.onUserOrbitChange?.(true);
    }
  }

  public zoomBy(deltaZoom: number): void {
    if (!this.isLoaded) return;
    this.map.zoomTo(this.map.getZoom() + deltaZoom, {
      duration: this.reducedMotion ? 0 : 340,
    });
    if (!this.hasUserOrbited) {
      this.hasUserOrbited = true;
      this.callbacks.onUserOrbitChange?.(true);
    }
  }

  public rotateBy(deltaBearing: number): void {
    if (!this.isLoaded) return;
    this.map.rotateTo(this.map.getBearing() + deltaBearing, {
      duration: this.reducedMotion ? 0 : 420,
    });
    if (!this.hasUserOrbited) {
      this.hasUserOrbited = true;
      this.callbacks.onUserOrbitChange?.(true);
    }
  }

  public setTopDownView(topDown: boolean): void {
    if (topDown === this.isTopDown) return;
    if (!topDown) {
      this.resetCamera();
      return;
    }
    if (!this.isLoaded) return;

    this.isTopDown = true;
    this.hasUserOrbited = true;
    this.callbacks.onTopDownChange?.(true);
    this.callbacks.onUserOrbitChange?.(true);

    this.map.easeTo({
      pitch: 0,
      bearing: 0,
      duration: this.reducedMotion ? 0 : 650,
    });
  }

  public toggleTopDownView(): void {
    this.setTopDownView(!this.isTopDown);
  }

  public setControlsEnabled(enabled: boolean): void {
    const prev = this.controlsEnabled;
    this.controlsEnabled = enabled;
    if (!enabled) {
      this.clearStageHover();
    }
    if (!this.map) return;

    if (enabled) {
      this.map.dragPan.enable();
      this.map.dragRotate.enable();
      this.map.scrollZoom.enable();
      this.map.touchZoomRotate.enable();
      this.map.keyboard.enable();
      if (!prev && this.isLoaded && this.activeStage > 0) {
        this.projectMarkers();
      }
    } else {
      this.map.dragPan.disable();
      this.map.dragRotate.disable();
      this.map.scrollZoom.disable();
      this.map.touchZoomRotate.disable();
      this.map.keyboard.disable();
    }
  }

  private projectMarkers(): void {
    if (
      this.disposed ||
      !this.isLoaded ||
      !this.controlsEnabled ||
      this.activeStage === 0 ||
      !this.callbacks.onProjectedMarkers ||
      this.activeMarkers.length === 0
    ) {
      return;
    }

    const w = Math.max(320, this.viewportW);
    const h = Math.max(480, this.viewportH);
    const isNarrow = w < 640;
    const marginX = isNarrow ? 74 : 96;
    const maxBottomY = isNarrow ? h - 410 : h - 132;

    const screens: ProjectedMarkerScreen[] = this.activeMarkers.map((m) => {
      const pt = this.map.project(m.lonLat);
      const x = Math.max(marginX, Math.min(w - marginX, pt.x));
      const inHudRectDesktop = !isNarrow && pt.x < 432 && pt.y > h - 430;
      const onScreen =
        pt.x > -40 &&
        pt.x < w + 40 &&
        pt.y > 68 &&
        pt.y < maxBottomY &&
        !inHudRectDesktop;

      return {
        id: m.id,
        x,
        y: pt.y,
        visible: onScreen,
      };
    });

    // Pairwise vertical de-overlap pass for nearby cols
    const visibleItems = screens
      .filter((s) => s.visible)
      .sort((a, b) => a.y - b.y);

    for (let i = 1; i < visibleItems.length; i++) {
      const curr = visibleItems[i];
      for (let j = 0; j < i; j++) {
        const prev = visibleItems[j];
        if (Math.abs(curr.x - prev.x) < 128 && Math.abs(curr.y - prev.y) < 34) {
          curr.y = prev.y - 36;
        }
      }
    }

    let changed = screens.length !== this.lastProjectedCache.size;
    if (!changed) {
      for (const s of screens) {
        const prev = this.lastProjectedCache.get(s.id);
        if (
          !prev ||
          prev.visible !== s.visible ||
          (s.visible && (Math.abs(s.x - prev.x) >= 0.4 || Math.abs(s.y - prev.y) >= 0.4))
        ) {
          changed = true;
          break;
        }
      }
    }

    if (!changed) return;

    this.lastProjectedCache.clear();
    for (const s of screens) {
      this.lastProjectedCache.set(s.id, s);
    }
    this.callbacks.onProjectedMarkers(screens);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.drawRafId);
    if (this.tileLoadingTimer) {
      window.clearTimeout(this.tileLoadingTimer);
      this.tileLoadingTimer = 0;
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.container.removeEventListener('mouseleave', this.handleContainerMouseLeave);
    this.geoCache.clear();
    this.lastProjectedCache.clear();
    this.map?.remove();
  }
}
