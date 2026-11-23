import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import mlcontour from 'maplibre-contour';
import type { ClimbCategory, Stage, TourEdition } from '../data/types';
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

export interface AlpineMapCallbacks {
  onProjectedMarkers?: (screens: ProjectedMarkerScreen[]) => void;
  onActiveMarkerSpecs?: (specs: ActiveMarkerSpec[]) => void;
  onCursorGeoMove?: (lon: number, lat: number, elevM: number) => void;
  onUserOrbitChange?: (hasOrbited: boolean) => void;
  onTopDownChange?: (isTopDown: boolean) => void;
  onWebGLError?: () => void;
}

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

function buildAllStagesFeatureCollection(edition: TourEdition) {
  return {
    type: 'FeatureCollection' as const,
    features: edition.stages.map((stage) => ({
      type: 'Feature' as const,
      properties: {
        stageNumber: stage.number,
        type: stage.type,
      },
      geometry: {
        type: 'LineString' as const,
        coordinates: getStageCoordinates(edition, stage),
      },
    })),
  };
}

function buildTransferArcsFeatureCollection(edition: TourEdition) {
  const features: GeoJSON.Feature<GeoJSON.LineString>[] = [];
  for (let i = 0; i < edition.stages.length - 1; i++) {
    const currCoords = getStageCoordinates(edition, edition.stages[i]);
    const nextCoords = getStageCoordinates(edition, edition.stages[i + 1]);
    const a = currCoords[currCoords.length - 1];
    const b = nextCoords[0];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.06) {
      features.push({
        type: 'Feature',
        properties: { fromStage: edition.stages[i].number },
        geometry: {
          type: 'LineString',
          coordinates: [a, b],
        },
      });
    }
  }
  return {
    type: 'FeatureCollection' as const,
    features,
  };
}

const DASH_SEQUENCE: number[][] = [
  [0, 3.6, 1.4, 2.2],
  [0.45, 3.6, 1.4, 1.75],
  [0.9, 3.6, 1.4, 1.3],
  [1.35, 3.6, 1.4, 0.85],
  [1.8, 3.6, 1.4, 0.4],
  [2.25, 3.6, 1.35, 0],
];

export class AlpineMapEngine {
  private container: HTMLElement;
  private edition: TourEdition;
  private callbacks: AlpineMapCallbacks;
  private map!: maplibregl.Map;
  private isLoaded = false;
  private disposed = false;
  private reducedMotion = false;

  private activeStage = 0;
  private pendingFilter: Set<number> | null = null;
  private pendingSegment: [number, number][] | null = null;
  private activeMarkers: ActiveMarkerSpec[] = [];
  private hasUserOrbited = false;
  private isTopDown = false;
  private lastGeoReport = 0;

  private drawRafId = 0;
  private flowIntervalId = 0;
  private dashStep = 0;

  constructor(
    container: HTMLElement,
    initialEdition: TourEdition,
    callbacks: AlpineMapCallbacks = {},
  ) {
    this.container = container;
    this.edition = initialEdition;
    this.callbacks = callbacks;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const demSource = getSharedDemSource();
      const isNarrow = container.clientWidth < 768;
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
        attributionControl: false,
        dragRotate: true,
        pitchWithRotate: true,
      });

      this.map.addControl(
        new maplibregl.AttributionControl({ compact: true }),
        'bottom-right',
      );

      this.bindEvents();
    } catch {
      this.callbacks.onWebGLError?.();
    }
  }

  private bindEvents(): void {
    this.map.on('error', (ev) => {
      // Only fall back to 2D SVG if WebGL context itself fails
      const msg = String(ev?.error?.message ?? '');
      if (msg.toLowerCase().includes('webgl')) {
        this.callbacks.onWebGLError?.();
      }
    });

    this.map.on('load', () => {
      if (this.disposed) return;
      this.isLoaded = true;
      this.addRouteLayers();
      this.applyStageToMap(this.activeStage, true);
      this.applyFilterToMap(this.pendingFilter);
      this.applySegmentToMap(this.pendingSegment);
    });

    this.map.on('render', () => {
      this.projectMarkers();
    });

    this.map.on('mousemove', (e) => {
      const now = performance.now();
      if (now - this.lastGeoReport < 85 || !this.callbacks.onCursorGeoMove) return;
      this.lastGeoReport = now;
      const elev = this.map.queryTerrainElevation(e.lngLat);
      const elevM = typeof elev === 'number' && Number.isFinite(elev) ? Math.max(0, Math.round(elev)) : 0;
      this.callbacks.onCursorGeoMove(e.lngLat.lng, e.lngLat.lat, elevM);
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

  private addRouteLayers(): void {
    this.map.addSource('transfer-arcs', {
      type: 'geojson',
      data: buildTransferArcsFeatureCollection(this.edition),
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
      data: buildAllStagesFeatureCollection(this.edition),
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
        'line-color': '#2B2925',
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1.5, 10, 2.6, 14, 3.5],
        'line-opacity': 0.42,
      },
    });

    this.map.addSource('active-stage', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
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

    this.map.addLayer({
      id: 'active-route-flow',
      type: 'line',
      source: 'active-stage',
      layout: {
        'line-cap': 'butt',
        'line-join': 'round',
      },
      paint: {
        'line-color': '#FFF8D0',
        'line-width': ['interpolate', ['linear'], ['zoom'], 5, 1.4, 11, 2.4, 15, 3.2],
        'line-opacity': 0.72,
        'line-dasharray': DASH_SEQUENCE[0],
      },
    });

    this.map.addSource('active-segment', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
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
      data: { type: 'FeatureCollection', features: [] },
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

    if (!this.reducedMotion) {
      this.flowIntervalId = window.setInterval(() => {
        if (this.disposed || !this.isLoaded || this.activeStage === 0) return;
        this.dashStep = (this.dashStep + 1) % DASH_SEQUENCE.length;
        if (this.map.getLayer('active-route-flow')) {
          this.map.setPaintProperty(
            'active-route-flow',
            'line-dasharray',
            DASH_SEQUENCE[this.dashStep],
          );
        }
      }, 95);
    }
  }

  public setEdition(edition: TourEdition, stageNumber = 0, immediate = false): void {
    this.edition = edition;

    if (this.isLoaded) {
      const transferSource = this.map.getSource('transfer-arcs') as
        | maplibregl.GeoJSONSource
        | undefined;
      const allStagesSource = this.map.getSource('all-stages') as
        | maplibregl.GeoJSONSource
        | undefined;
      transferSource?.setData(buildTransferArcsFeatureCollection(edition));
      allStagesSource?.setData(buildAllStagesFeatureCollection(edition));
    }

    this.setHighlightedSegment(null);
    this.setStage(stageNumber, immediate);
  }

  public setStage(stageNumber: number, immediate = false): void {
    const maxStage = this.edition.stages.length;
    const clamped = Math.max(0, Math.min(maxStage, Math.round(stageNumber)));
    this.activeStage = clamped;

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
    this.map.resize();

    const activeSource = this.map.getSource('active-stage') as
      | maplibregl.GeoJSONSource
      | undefined;
    const anchorsSource = this.map.getSource('active-anchors') as
      | maplibregl.GeoJSONSource
      | undefined;

    const w = Math.max(320, this.container.clientWidth);
    const h = Math.max(480, this.container.clientHeight);
    const isNarrow = w < 768;

    if (stageNumber === 0) {
      this.activeMarkers = [];
      this.callbacks.onActiveMarkerSpecs?.([]);
      activeSource?.setData({ type: 'FeatureCollection', features: [] });
      anchorsSource?.setData({ type: 'FeatureCollection', features: [] });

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

    const coords = getStageCoordinates(this.edition, stage);
    this.activeMarkers = buildStageMarkers(this.edition, stage, coords);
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

    // Progressive draw-in along real road coordinates
    if (immediate || this.reducedMotion || coords.length < 4) {
      activeSource?.setData({
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: coords },
      });
    } else {
      const start = performance.now();
      const drawDuration = 720;
      const stepDraw = (now: number) => {
        if (this.disposed || this.activeStage !== stageNumber) return;
        const t = Math.min(1, (now - start) / drawDuration);
        const eased = 1 - Math.pow(1 - t, 3);
        const endIdx = Math.max(2, Math.round(eased * coords.length));
        activeSource?.setData({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: coords.slice(0, endIdx),
          },
        });
        if (t < 1) {
          this.drawRafId = requestAnimationFrame(stepDraw);
        }
      };
      this.drawRafId = requestAnimationFrame(stepDraw);
    }

    this.applyFilterToMap(this.pendingFilter);

    // Frame the stage bounding box cleanly around HUD & Scrubber using deterministic Mercator zoom
    const bounds = new maplibregl.LngLatBounds();
    for (const c of coords) {
      bounds.extend(c);
    }

    const sw = bounds.getSouthWest();
    const ne = bounds.getNorthEast();
    const centerLon = (sw.lng + ne.lng) / 2;
    const centerLat = (sw.lat + ne.lat) / 2;

    const padding = isNarrow
      ? { left: 28, right: 28, top: 72, bottom: 356 }
      : { left: 425, right: 78, top: 82, bottom: 142 };

    const latRad = (centerLat * Math.PI) / 180;
    const spanLon = Math.max(0.055, (ne.lng - sw.lng) * 1.12);
    const spanLat = Math.max(0.045, ((ne.lat - sw.lat) / Math.max(0.4, Math.cos(latRad))) * 1.18);

    const effW = Math.max(180, w - padding.left - padding.right);
    const effH = Math.max(220, h - padding.top - padding.bottom);

    const zoomX = Math.log2((360 * effW) / (512 * spanLon));
    const zoomY = Math.log2((360 * effH) / (512 * spanLat));
    const maxZoom = stage.distanceKm < 35 ? 12.6 : 11.4;
    const targetZoom = Math.max(6.8, Math.min(maxZoom, Math.min(zoomX, zoomY) + 0.35));

    const pitch = stage.type === 'mountain' ? 60 : stage.type === 'hilly' ? 52 : 44;
    const bearing = stage.number % 2 === 0 ? -18 : 16;

    this.map.flyTo({
      center: [centerLon, centerLat],
      zoom: targetZoom,
      pitch,
      bearing,
      padding,
      duration: immediate || this.reducedMotion ? 0 : 1200,
      essential: true,
    });
  }

  public setFilteredStages(matchingStages: Set<number> | null): void {
    this.pendingFilter = matchingStages;
    if (this.isLoaded) {
      this.applyFilterToMap(matchingStages);
    }
  }

  private applyFilterToMap(matchingStages: Set<number> | null): void {
    if (!this.map.getLayer('all-stages-line')) return;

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
      segSource.setData({ type: 'FeatureCollection', features: [] });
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

  public toggleTopDownView(): void {
    if (!this.isLoaded) return;
    if (this.isTopDown) {
      this.resetCamera();
      return;
    }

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

  public setControlsEnabled(enabled: boolean): void {
    if (!this.map) return;
    if (enabled) {
      this.map.dragPan.enable();
      this.map.dragRotate.enable();
      this.map.scrollZoom.enable();
      this.map.touchZoomRotate.enable();
      this.map.keyboard.enable();
    } else {
      this.map.dragPan.disable();
      this.map.dragRotate.disable();
      this.map.scrollZoom.disable();
      this.map.touchZoomRotate.disable();
      this.map.keyboard.disable();
    }
  }

  private projectMarkers(): void {
    if (this.activeStage === 0 || !this.callbacks.onProjectedMarkers || this.activeMarkers.length === 0) {
      return;
    }

    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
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

    this.callbacks.onProjectedMarkers(screens);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.drawRafId);
    window.clearInterval(this.flowIntervalId);
    this.map?.remove();
  }
}
