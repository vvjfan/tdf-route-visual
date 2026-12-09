import type { ScrubberFilter } from '../components/StageScrubber';
import type { RouteExportFormat } from '../utils/routeExport';

export type Locale = 'en' | 'zh-CN';

export interface Messages {
  app: {
    mapAriaLabel: (year: number) => string;
    formatGeoCursor: (lat: number, lon: number, elevM: number) => string;
    pinStart: (altM: number) => string;
    pinFinish: (altM: number) => string;
    pinSummit: (altM: number) => string;
    mapLoadingTerrain: string;
    mapUpdatingTiles: string;
    mapSwitchingEdition: (year: number) => string;
    mapFallbackMode: string;
    filterActiveBanner: (label: string, count: number) => string;
    clearFilter: string;
    toastExportedIcs: (label: string) => string;
    toastExportedGpx: (n: number) => string;
    toastWatchAdded: (n: number) => string;
    toastWatchRemoved: (n: number) => string;
    toastCameraReset: string;
    mapHoverHint: string;
  };
  topBar: {
    brandAriaLabel: (year: number) => string;
    brandMinimal: string;
    editionSwitcherLabel: string;
    overview: string;
    languageSwitcherLabel: string;
    dualTimeTitle: string;
    dualTimeBoth: string;
    dualTimeCestOnly: string;
    watchlistAria: (count: number) => string;
    watchlistTitle: string;
    watchlistLabel: string;
    exportIcsAria: string;
    exportIcsTitle: string;
    scheduleIndex: string;
    scheduleIndexShort: string;
    scheduleIndexTitle: string;
    moreMenuAria: string;
    moreMenuLabel: string;
    dualTimeToggleLabel: (localAbbr: string) => string;
    exportFullCalendarLabel: string;
    shortcutsLabel: string;
    geoHoverHint: string;
  };
  preloader: {
    brandHeader: (editionLabel: string) => string;
    titlePrefix: string;
    titleSuffix: string;
    status: string;
    kmProgress: (paddedCurrent: string, totalKm: number) => string;
    verticalGain: (gainStr: string) => string;
  };
  stageHud: {
    overviewAria: (year: number) => string;
    statStages: string;
    statRestSuffix: (count: number) => string;
    statDistance: string;
    statClimbing: string;
    beginStage01: string;
    fullTimetable: string;
    gestureHint: string;
    stageTelemetryAria: (n: number) => string;
    stageCounter: (n: number) => string;
    summitBadge: string;
    removeWatchAria: string;
    addWatchAria: string;
    removeWatchTitle: string;
    addWatchTitle: string;
    metricDistance: string;
    metricGain: string;
    metricCeiling: string;
    sparklineAria: string;
    categorizedCols: (count: number) => string;
    flatProfile: string;
    profileLink: string;
    stageDossier: string;
    stageDossierTitle: string;
    gpxAria: (n: number) => string;
    gpxTitle: string;
    icsAria: (n: number) => string;
    icsTitle: string;
    prevStage: string;
    prevStageTitle: string;
    nextStage: string;
    nextStageTitle: string;
    returnOverview: string;
    hideOverview: string;
    showOverview: string;
    legendRoute: string;
    legendActive: string;
    legendTransfer: string;
    metricGainTooltip: string;
    metricCeilingTooltip: string;
    exportMenuLabel: string;
    exportGpxOption: string;
    exportIcsOption: string;
    progressLabel: (n: number, total: number) => string;
    clickMapHint: string;
  };
  camera: {
    controlsAria: string;
    gestureHint: string;
    zoomInAria: string;
    zoomInTitle: string;
    zoomOutAria: string;
    zoomOutTitle: string;
    rotateAria: string;
    rotateTitle: string;
    switchTo3dAria: string;
    switchTo2dAria: string;
    switchTo3dTitle: string;
    switchTo2dTitle: string;
    resetAria: string;
    resetTitle: string;
    resetLabel: string;
    mode2dLabel: string;
    mode3dLabel: string;
    viewModeGroupAria: string;
    compassAria: (deg: number) => string;
    compassTitle: string;
  };
  scrubber: {
    navAria: string;
    hoverStageCode: (n: number) => string;
    hoverGain: (gainStr: string) => string;
    filters: { id: ScrubberFilter; label: string; shortLabel: string }[];
    watchlistDesktopLabel: (count: number) => string;
    watchlistMobileLabel: (count: number) => string;
    dragHint: string;
    overviewAria: string;
    stageAria: (n: number, start: string, finish: string, gain: number) => string;
    restDayTitle: (idx: number, dateLabel: string) => string;
    restDayShort: (idx: number) => string;
    elevationAxisHint: string;
    summitMarkerLegend: string;
    keyColPrefix: string;
    clearFilterAria: string;
  };
  scheduleModal: {
    eyebrow: (year: number, editionLabel: string) => string;
    title: string;
    exportFullIcs: string;
    exportFullIcsShort: string;
    closeAria: string;
    tabs: Record<ScrubberFilter, string>;
    watchlistTabLabel: (count: number) => string;
    searchPlaceholder: string;
    searchAria: string;
    stagesUnit: string;
    gainLabel: (gainStr: string) => string;
    emptyTitle: string;
    emptyWatchlistHint: string;
    emptyFilterHint: string;
    resetFilters: string;
    toggleWatchAria: (n: number) => string;
    summitBadge: string;
    flyAction: string;
    dossierAction: string;
    restDayBadge: string;
  };
  dossier: {
    headerTitle: (n: number) => string;
    prevAria: string;
    nextAria: string;
    removeWatchAria: string;
    addWatchAria: string;
    closeAria: string;
    summitFinish: string;
    raceScheduleSuffix: string;
    addStageIcs: string;
    franceRaceTime: string;
    yourLocalTime: (tzName: string) => string;
    metricDistance: string;
    metricGain: string;
    metricStartAlt: string;
    metricFinishAlt: string;
    elevationHeading: string;
    climbsHeading: (n: number) => string;
    noClimbsNotice: string;
    colCat: string;
    colClimb: string;
    colKm: string;
    colLength: string;
    colSummit: string;
    climbFinishTag: string;
    routeOverview: string;
    tacticalOutlook: string;
    flyToStage: (n: number) => string;
    escToClose: string;
    exportDisclosureTitle: string;
    exportDisclosureSubtitle: string;
    exportExpandCta: string;
    exportCollapseCta: string;
    climbActionSlice: string;
    climbActionInspect: string;
    climbHint: string;
  };
  chart: {
    kmLabel: string;
    altLabel: string;
    gradLabel: string;
    hoverHint: string;
    sliderAria: (n: number) => string;
    sliderValueText: (km: number, alt: number, grad: number) => string;
    segmentStart: string;
    segmentEnd: string;
  };
  routeExport: {
    sectionAria: string;
    heading: string;
    devicesSubtitle: string;
    segmentPreset: string;
    fullStageLabel: string;
    fullStageButton: (kmStr: string) => string;
    startKmLabel: string;
    endKmLabel: string;
    sliceDist: string;
    sliceGain: string;
    elevSpan: string;
    gpsPts: string;
    formatHints: Record<RouteExportFormat, string>;
    downloadCta: (formatUpper: string, activeLabel: string) => string;
    exportedStatus: (filename: string) => string;
  };
  fallbackMap: {
    ariaLabel: (year: number) => string;
  };
  ics: {
    calName: (year: number, editionNum: number) => string;
    prodId: (year: number) => string;
    stageEventTitle: (
      year: number,
      n: number,
      start: string,
      finish: string,
      km: number,
    ) => string;
    location: (start: string, finish: string) => string;
    descEdition: (
      year: number,
      editionNum: number,
      n: number,
      typeLabel: string,
    ) => string;
    descRoute: (start: string, finish: string) => string;
    descMetrics: (km: number, gain: number) => string;
    descKeyCols: (colsText: string) => string;
    descFlatTerrain: string;
  };
  shortcuts: {
    title: string;
    closeAria: string;
    keyboardHeading: string;
    mapHeading: string;
    keyboardItems: { keys: string; label: string }[];
    mapItems: { keys: string; label: string }[];
  };
}

export const MESSAGES: Record<Locale, Messages> = {
  en: {
    app: {
      mapAriaLabel: (year) =>
        `Interactive 3D Topographic Map of Tour de France ${year}. Drag to pan, right-drag to orbit 3D, scroll to zoom.`,
      formatGeoCursor: (lat, lon, elevM) => {
        const ew = lon >= 0 ? 'E' : 'W';
        return `${lat.toFixed(2)}°N · ${Math.abs(lon).toFixed(2)}°${ew} · ${elevM} M`;
      },
      pinStart: (altM) => `START · ${altM}m`,
      pinFinish: (altM) => `FINISH · ${altM}m`,
      pinSummit: (altM) => `SUMMIT · ${altM}m`,
      mapLoadingTerrain: 'Loading 3D Alpine terrain…',
      mapUpdatingTiles: 'Updating terrain tiles…',
      mapSwitchingEdition: (year) => `Loading Tour ${year} route…`,
      mapFallbackMode: '2D Map Mode (WebGL 3D unavailable)',
      filterActiveBanner: (label, count) =>
        `Filter: ${label} (${count} stage${count === 1 ? '' : 's'})`,
      clearFilter: 'Clear',
      toastExportedIcs: (label) => `Calendar exported: ${label}`,
      toastExportedGpx: (n) => `Exported Stage ${String(n).padStart(2, '0')} GPX route`,
      toastWatchAdded: (n) => `Stage ${String(n).padStart(2, '0')} added to Watchlist`,
      toastWatchRemoved: (n) => `Stage ${String(n).padStart(2, '0')} removed from Watchlist`,
      toastCameraReset: 'Camera reset to stage view',
      mapHoverHint: 'Click stage line on map to inspect',
    },
    topBar: {
      brandAriaLabel: (year) => `Tour de France ${year} Overview`,
      brandMinimal: 'TDF',
      editionSwitcherLabel: 'Tour de France edition',
      overview: 'Overview',
      languageSwitcherLabel: 'Language',
      dualTimeTitle: 'Toggle local timezone conversion alongside France CEST',
      dualTimeBoth: 'CEST + Local',
      dualTimeCestOnly: 'CEST Only',
      watchlistAria: (count) => `Open Watchlist (${count} starred stages)`,
      watchlistTitle: 'Open starred Watchlist stages',
      watchlistLabel: 'Watchlist',
      exportIcsAria: 'Export full 21-stage Tour de France schedule (.ics)',
      exportIcsTitle: 'Download full 21-stage calendar (.ics)',
      scheduleIndex: 'Schedule Index',
      scheduleIndexShort: 'Schedule',
      scheduleIndexTitle: 'Open Full 21-Stage Schedule Index (Key I)',
      moreMenuAria: 'Display options and tools',
      moreMenuLabel: 'Options',
      dualTimeToggleLabel: (localAbbr) => `Show local time (${localAbbr})`,
      exportFullCalendarLabel: 'Export Full 21-Stage Calendar (.ics)',
      shortcutsLabel: 'Keyboard Shortcuts',
      geoHoverHint: 'Move pointer over map for coordinates & terrain elevation',
    },
    preloader: {
      brandHeader: (editionLabel) => `Tour de France · ${editionLabel}`,
      titlePrefix: '21 Stages Across ',
      titleSuffix: '',
      status: 'Sculpting Topographic Mesh',
      kmProgress: (paddedCurrent, totalKm) => `${paddedCurrent} / ${totalKm} KM`,
      verticalGain: (gainStr) => `${gainStr} M Vertical Gain`,
    },
    stageHud: {
      overviewAria: (year) => `Tour de France ${year} Overview`,
      statStages: 'Stages',
      statRestSuffix: (count) => `+ ${count} Rest`,
      statDistance: 'Distance',
      statClimbing: 'Climbing',
      beginStage01: 'Begin Stage 01',
      fullTimetable: 'Full Timetable',
      gestureHint: 'Drag to pan · Right-drag to orbit 3D · Scroll to zoom',
      stageTelemetryAria: (n) => `Stage ${n} Telemetry`,
      stageCounter: (n) => `STAGE ${String(n).padStart(2, '0')} / 21`,
      summitBadge: 'Summit',
      removeWatchAria: 'Remove stage from Watchlist',
      addWatchAria: 'Add stage to Watchlist',
      removeWatchTitle: 'Remove from Watchlist',
      addWatchTitle: 'Star stage to Watchlist',
      metricDistance: 'Distance',
      metricGain: 'Gain D+',
      metricCeiling: 'Ceiling',
      sparklineAria: 'Inspect full 2D elevation profile in Stage Dossier',
      categorizedCols: (count) => `${count} Categorized Col${count > 1 ? 's' : ''}`,
      flatProfile: 'Flat Sprinter Profile',
      profileLink: 'Inspect 2D Profile ↗',
      stageDossier: 'Stage Dossier',
      stageDossierTitle: 'Open Stage Dossier (Key D)',
      gpxAria: (n) => `Download Stage ${n} GPX route for bike computer`,
      gpxTitle: 'Export full stage route (.gpx) for Garmin / Wahoo / Rouvy',
      icsAria: (n) => `Download Stage ${n} calendar (.ics)`,
      icsTitle: 'Add Stage to Calendar (.ics)',
      prevStage: 'Previous stage',
      prevStageTitle: 'Previous stage (←)',
      nextStage: 'Next stage',
      nextStageTitle: 'Next stage (→)',
      returnOverview: 'Return to Overview',
      hideOverview: 'Collapse',
      showOverview: 'Tour Overview',
      legendRoute: 'Stage Route',
      legendActive: 'Active Stage',
      legendTransfer: 'Transfer',
      metricGainTooltip: 'Cumulative vertical elevation gain (D+) across the stage',
      metricCeilingTooltip: 'Highest elevation point along the stage route',
      exportMenuLabel: 'Export',
      exportGpxOption: 'GPX Route (.gpx)',
      exportIcsOption: 'Calendar Event (.ics)',
      progressLabel: (n, total) => `Stage ${n} of ${total}`,
      clickMapHint: 'Drag to pan · Right-drag to tilt · Click any route',
    },
    camera: {
      controlsAria: '3D Map Camera Controls',
      gestureHint: 'Drag Pan · Right-Drag / Ctrl+Drag Orbit 3D · Scroll Zoom',
      zoomInAria: 'Zoom in map',
      zoomInTitle: 'Zoom In',
      zoomOutAria: 'Zoom out map',
      zoomOutTitle: 'Zoom Out',
      rotateAria: 'Rotate map 45 degrees',
      rotateTitle: 'Orbit 3D Bearing +45°',
      switchTo3dAria: 'Switch to 3D alpine perspective',
      switchTo2dAria: 'Switch to 2D top-down view',
      switchTo3dTitle: 'Switch to 3D Alpine Tilt (Key 3)',
      switchTo2dTitle: 'Top-Down Cartographic View (Key 2)',
      resetAria: 'Reset camera to curated stage view (Key R)',
      resetTitle: 'Reset View (Key R)',
      resetLabel: 'Reset',
      mode2dLabel: '2D',
      mode3dLabel: '3D',
      viewModeGroupAria: 'Map perspective mode',
      compassAria: (deg) => `Compass bearing ${Math.round(deg)}°. Click to reset North.`,
      compassTitle: 'Reset North (0°)',
    },
    scrubber: {
      navAria: '21-Stage Elevation Scrubber',
      hoverStageCode: (n) => `E${String(n).padStart(2, '0')}`,
      hoverGain: (gainStr) => `${gainStr} m D+`,
      filters: [
        { id: 'all', label: 'All (21)', shortLabel: 'All' },
        { id: 'mountain', label: 'Mountain', shortLabel: 'Mtn' },
        { id: 'hilly', label: 'Hilly', shortLabel: 'Hilly' },
        { id: 'flat', label: 'Flat', shortLabel: 'Flat' },
        { id: 'tt', label: 'Time Trials', shortLabel: 'TT' },
        { id: 'watchlist', label: '★ Watchlist', shortLabel: '★' },
      ],
      watchlistDesktopLabel: (count) => `★ Watchlist (${count})`,
      watchlistMobileLabel: (count) => `★ (${count})`,
      dragHint: 'Drag or Click Horizon · 00–21',
      overviewAria: 'Overview 00',
      stageAria: (n, start, finish, gain) =>
        `Stage ${n}: ${start} to ${finish}, ${gain}m gain`,
      restDayTitle: (idx, dateLabel) => `Rest Day ${idx} · ${dateLabel}`,
      restDayShort: (idx) => `R${idx}`,
      elevationAxisHint: 'Bar height = Climbing Gain',
      summitMarkerLegend: '▲ Summit Finish',
      keyColPrefix: 'Key Col',
      clearFilterAria: 'Clear active stage filter',
    },
    scheduleModal: {
      eyebrow: (year, editionLabel) => `Tour de France ${year} · ${editionLabel}`,
      title: 'Official Race Schedule Index',
      exportFullIcs: 'Export Full Tour (.ics)',
      exportFullIcsShort: '.ics',
      closeAria: 'Close Schedule Index',
      tabs: {
        all: 'All Stages',
        mountain: 'Mountain',
        hilly: 'Hilly',
        flat: 'Flat',
        tt: 'Time Trials',
        watchlist: '★ Watchlist',
      },
      watchlistTabLabel: (count) => `★ Watchlist (${count})`,
      searchPlaceholder: 'City, col, or stage #...',
      searchAria: 'Filter stages by city, mountain col, or stage number',
      stagesUnit: 'stages',
      gainLabel: (gainStr) => `${gainStr} m D+`,
      emptyTitle: 'No stages match your current filter.',
      emptyWatchlistHint:
        'Star stages from the map HUD, Dossier, or table to build your personal Watchlist.',
      emptyFilterHint: 'Clear the search query or switch back to All Stages.',
      resetFilters: 'Reset Filters',
      toggleWatchAria: (n) => `Toggle Watchlist for Stage ${n}`,
      summitBadge: 'Summit',
      flyAction: 'Fly',
      dossierAction: 'Dossier',
      restDayBadge: 'Rest Day',
    },
    dossier: {
      headerTitle: (n) => `Dossier · Stage ${String(n).padStart(2, '0')} / 21`,
      prevAria: 'Previous stage dossier',
      nextAria: 'Next stage dossier',
      removeWatchAria: 'Remove from Watchlist',
      addWatchAria: 'Add to Watchlist',
      closeAria: 'Close Stage Dossier',
      summitFinish: 'Summit Finish',
      raceScheduleSuffix: 'Race Schedule',
      addStageIcs: 'Add Stage (.ics)',
      franceRaceTime: 'France Race Time (Europe/Paris)',
      yourLocalTime: (tzName) => `Your Local Time (${tzName})`,
      metricDistance: 'Distance',
      metricGain: 'Vertical D+',
      metricStartAlt: 'Start Alt',
      metricFinishAlt: 'Finish Alt',
      elevationHeading: '2D Elevation & Gradient Profile',
      climbsHeading: (n) => `Categorized Climbs (${n})`,
      noClimbsNotice:
        'No categorized mountain passes on this stage — fast sprinter transition favoring organized lead-out trains.',
      colCat: 'Cat',
      colClimb: 'Climb',
      colKm: 'KM',
      colLength: 'Length',
      colSummit: 'Summit',
      climbFinishTag: '· Finish',
      routeOverview: 'Route Overview',
      tacticalOutlook: 'Tactical Outlook',
      flyToStage: (n) => `Fly Camera to Stage ${String(n).padStart(2, '0')}`,
      escToClose: 'Esc to close',
      exportDisclosureTitle: 'Route Slice & Device Export',
      exportDisclosureSubtitle: 'Garmin · Wahoo · Karoo · Rouvy · Tacx (.gpx / .tcx / .geojson)',
      exportExpandCta: 'Configure',
      exportCollapseCta: 'Hide',
      climbActionSlice: 'Slice',
      climbActionInspect: 'Inspect',
      climbHint: 'Click a climb to inspect on profile, or Slice to highlight & export',
    },
    chart: {
      kmLabel: 'KM',
      altLabel: 'ALT',
      gradLabel: 'GRAD',
      hoverHint: 'Hover or scrub profile',
      sliderAria: (n) => `Interactive elevation profile for Stage ${n}`,
      sliderValueText: (km, alt, grad) =>
        `${km} km, ${alt} meters altitude, ${grad}% gradient`,
      segmentStart: 'START',
      segmentEnd: 'END',
    },
    routeExport: {
      sectionAria: 'Export Route Segment for Bike Computer or Virtual Cycling',
      heading: 'Export Route · Cycling Computer & Trainer',
      devicesSubtitle: 'Garmin Edge · Wahoo ELEMNT · Karoo · Rouvy · Tacx · Strava · Komoot',
      segmentPreset: 'Segment Preset',
      fullStageLabel: 'Full Stage',
      fullStageButton: (kmStr) => `Full Stage (${kmStr} km)`,
      startKmLabel: 'Start KM',
      endKmLabel: 'End KM',
      sliceDist: 'Slice Dist',
      sliceGain: 'Slice D+',
      elevSpan: 'Elev Span',
      gpsPts: 'GPS Pts',
      formatHints: {
        gpx: 'Garmin · Wahoo · Komoot · Strava',
        tcx: 'Garmin Courses · Rouvy · Tacx',
        geojson: 'GIS · Custom Mapping Apps',
      },
      downloadCta: (formatUpper, activeLabel) => `Download ${formatUpper} — ${activeLabel}`,
      exportedStatus: (filename) =>
        `Exported ${filename} — ready to import into your device or trainer`,
    },
    fallbackMap: {
      ariaLabel: (year) => `2D Cartographic Fallback Map of Tour de France ${year}`,
    },
    ics: {
      calName: (year, editionNum) => `Tour de France ${year} (${editionNum}e Edition)`,
      prodId: (year) => `-//TDF ${year} Cartographic Schedule//EN`,
      stageEventTitle: (year, n, start, finish, km) =>
        `TDF ${year} Stage ${n}: ${start} → ${finish} (${km} km)`,
      location: (start, finish) => `${start} to ${finish}`,
      descEdition: (year, editionNum, n, typeLabel) =>
        `Tour de France ${year} (${editionNum}e Edition) — Stage ${n} (${typeLabel})`,
      descRoute: (start, finish) => `Route: ${start} -> ${finish}`,
      descMetrics: (km, gain) => `Distance: ${km} km | Elevation Gain: ${gain} m`,
      descKeyCols: (colsText) => `Key Cols: ${colsText}`,
      descFlatTerrain: 'Flat / Sprinter Terrain',
    },
    shortcuts: {
      title: 'Keyboard & Map Controls',
      closeAria: 'Close keyboard shortcuts',
      keyboardHeading: 'Keyboard Shortcuts',
      mapHeading: '3D Map Navigation',
      keyboardItems: [
        { keys: '← / →', label: 'Previous / Next stage' },
        { keys: '0', label: 'Return to Tour overview' },
        { keys: 'I', label: 'Open Schedule Index' },
        { keys: 'D', label: 'Open Stage Dossier' },
        { keys: '2 / 3', label: 'Switch 2D top-down / 3D alpine tilt' },
        { keys: 'R', label: 'Reset camera to curated stage view' },
        { keys: '?', label: 'Open this shortcuts cheatsheet' },
        { keys: 'Esc', label: 'Close active menu, drawer, or modal' },
      ],
      mapItems: [
        { keys: 'Drag', label: 'Pan across the topographic map' },
        { keys: 'Right-drag / Ctrl+drag', label: 'Orbit bearing and 3D pitch' },
        { keys: 'Scroll / Pinch', label: 'Zoom into valleys and cols' },
        { keys: 'Click route', label: 'Jump directly to that stage' },
      ],
    },
  },

  'zh-CN': {
    app: {
      mapAriaLabel: (year) =>
        `${year} 环法自行车赛交互式三维地形图。拖动可平移地图，右键拖动可旋转三维视角，滚轮可缩放。`,
      formatGeoCursor: (lat, lon, elevM) => {
        const ew = lon >= 0 ? 'E' : 'W';
        return `${lat.toFixed(2)}°N · ${Math.abs(lon).toFixed(2)}°${ew} · 海拔 ${elevM} m`;
      },
      pinStart: (altM) => `起点 · ${altM}m`,
      pinFinish: (altM) => `终点 · ${altM}m`,
      pinSummit: (altM) => `山顶终点 · ${altM}m`,
      mapLoadingTerrain: '正在加载三维山地地形…',
      mapUpdatingTiles: '正在更新地形瓦片…',
      mapSwitchingEdition: (year) => `正在加载 ${year} 环法路线…`,
      mapFallbackMode: '二维地图模式（当前环境不支持 WebGL 3D）',
      filterActiveBanner: (label, count) => `筛选：${label}（${count} 个赛段）`,
      clearFilter: '清除筛选',
      toastExportedIcs: (label) => `已导出日历：${label}`,
      toastExportedGpx: (n) => `已导出第 ${String(n).padStart(2, '0')} 赛段 GPX 路线`,
      toastWatchAdded: (n) => `已将第 ${String(n).padStart(2, '0')} 赛段加入关注`,
      toastWatchRemoved: (n) => `已将第 ${String(n).padStart(2, '0')} 赛段移出关注`,
      toastCameraReset: '视角已重置至当前赛段',
      mapHoverHint: '点击地图路线即可查看该赛段',
    },
    topBar: {
      brandAriaLabel: (year) => `返回 ${year} 环法自行车赛总览`,
      brandMinimal: '环法',
      editionSwitcherLabel: '切换环法年份',
      overview: '总览',
      languageSwitcherLabel: '语言切换',
      dualTimeTitle: '切换是否同时显示法国夏令时（CEST）与您的当地时间',
      dualTimeBoth: '法国 + 本地',
      dualTimeCestOnly: '仅法国时间',
      watchlistAria: (count) => `打开关注列表（已关注 ${count} 个赛段）`,
      watchlistTitle: '查看已关注的赛段',
      watchlistLabel: '关注',
      exportIcsAria: '导出全部 21 个赛段日历文件（.ics）',
      exportIcsTitle: '下载全部 21 个赛段日历（.ics）',
      scheduleIndex: '赛程总览',
      scheduleIndexShort: '赛程',
      scheduleIndexTitle: '打开 21 赛段完整赛程表（快捷键 I）',
      moreMenuAria: '显示选项与更多工具',
      moreMenuLabel: '选项',
      dualTimeToggleLabel: (localAbbr) => `显示当地时间（${localAbbr}）`,
      exportFullCalendarLabel: '导出完整 21 赛段日历 (.ics)',
      shortcutsLabel: '快捷键指南',
      geoHoverHint: '在地图上移动指针可查看实时经纬度与海拔',
    },
    preloader: {
      brandHeader: (editionLabel) => `环法自行车赛 · ${editionLabel}`,
      titlePrefix: '跨越',
      titleSuffix: '的 21 个赛段',
      status: '正在构建三维地形网格',
      kmProgress: (paddedCurrent, totalKm) => `${paddedCurrent} / ${totalKm} 公里`,
      verticalGain: (gainStr) => `累计爬升 ${gainStr} 米`,
    },
    stageHud: {
      overviewAria: (year) => `${year} 环法自行车赛总览`,
      statStages: '赛段',
      statRestSuffix: (count) => `+ ${count} 休息日`,
      statDistance: '总里程',
      statClimbing: '累计爬升',
      beginStage01: '从第 01 赛段开始',
      fullTimetable: '完整赛程表',
      gestureHint: '拖动平移 · 右键拖动旋转 3D · 滚轮缩放',
      stageTelemetryAria: (n) => `第 ${n} 赛段遥测卡`,
      stageCounter: (n) => `第 ${String(n).padStart(2, '0')} / 21 赛段`,
      summitBadge: '山顶终点',
      removeWatchAria: '取消关注该赛段',
      addWatchAria: '关注该赛段',
      removeWatchTitle: '取消关注',
      addWatchTitle: '关注该赛段',
      metricDistance: '里程',
      metricGain: '累计爬升',
      metricCeiling: '最高海拔',
      sparklineAria: '在赛段档案中查看完整二维海拔剖面图',
      categorizedCols: (count) => `${count} 个评级爬坡点`,
      flatProfile: '平路冲刺赛段剖面',
      profileLink: '查看二维剖面 ↗',
      stageDossier: '赛段档案',
      stageDossierTitle: '打开赛段档案详情（快捷键 D）',
      gpxAria: (n) => `下载第 ${n} 赛段 GPX 骑行路线文件`,
      gpxTitle: '导出完整赛段路线（.gpx），适用于 Garmin / Wahoo / Rouvy',
      icsAria: (n) => `下载第 ${n} 赛段日历文件（.ics）`,
      icsTitle: '将赛段添加到日历（.ics）',
      prevStage: '上一赛段',
      prevStageTitle: '上一赛段（←）',
      nextStage: '下一赛段',
      nextStageTitle: '下一赛段（→）',
      returnOverview: '返回全景总览',
      hideOverview: '收起',
      showOverview: '赛事总览',
      legendRoute: '赛段路线',
      legendActive: '当前赛段',
      legendTransfer: '转场路线',
      metricGainTooltip: '全赛段累计爬升总高度（D+）',
      metricCeilingTooltip: '本赛段路线最高海拔点',
      exportMenuLabel: '导出',
      exportGpxOption: 'GPX 骑行路线 (.gpx)',
      exportIcsOption: '赛段日历 (.ics)',
      progressLabel: (n, total) => `第 ${n} / ${total} 赛段`,
      clickMapHint: '拖动平移 · 右键旋转 3D · 点击任意赛段路线',
    },
    camera: {
      controlsAria: '三维地图视角控制',
      gestureHint: '拖动平移 · 右键 / Ctrl+拖动旋转 3D · 滚轮缩放',
      zoomInAria: '放大地图',
      zoomInTitle: '放大',
      zoomOutAria: '缩小地图',
      zoomOutTitle: '缩小',
      rotateAria: '将地图旋转 45 度',
      rotateTitle: '三维视角顺时针旋转 +45°',
      switchTo3dAria: '切换为 3D 阿尔卑斯俯仰视角',
      switchTo2dAria: '切换为 2D 垂直俯视视角',
      switchTo3dTitle: '切换至 3D 山地透视视角（快捷键 3）',
      switchTo2dTitle: '2D 垂直地形俯视图（快捷键 2）',
      resetAria: '重置相机至当前赛段预设视角（快捷键 R）',
      resetTitle: '重置视角（快捷键 R）',
      resetLabel: '重置',
      mode2dLabel: '2D',
      mode3dLabel: '3D',
      viewModeGroupAria: '地图视角模式',
      compassAria: (deg) => `当前方位角 ${Math.round(deg)}°，点击恢复正北朝向`,
      compassTitle: '恢复正北朝向 (0°)',
    },
    scrubber: {
      navAria: '21 赛段海拔快速滑块',
      hoverStageCode: (n) => `第${String(n).padStart(2, '0')}站`,
      hoverGain: (gainStr) => `爬升 ${gainStr} m`,
      filters: [
        { id: 'all', label: '全部 (21)', shortLabel: '全部' },
        { id: 'mountain', label: '山地', shortLabel: '山地' },
        { id: 'hilly', label: '丘陵', shortLabel: '丘陵' },
        { id: 'flat', label: '平路', shortLabel: '平路' },
        { id: 'tt', label: '计时赛', shortLabel: '计时' },
        { id: 'watchlist', label: '★ 关注', shortLabel: '★' },
      ],
      watchlistDesktopLabel: (count) => `★ 关注 (${count})`,
      watchlistMobileLabel: (count) => `★ (${count})`,
      dragHint: '拖动或点击地平线 · 00–21',
      overviewAria: '00 总览',
      stageAria: (n, start, finish, gain) =>
        `第 ${n} 赛段：${start} 至 ${finish}，累计爬升 ${gain} 米`,
      restDayTitle: (idx, dateLabel) => `第 ${idx} 休息日 · ${dateLabel}`,
      restDayShort: (idx) => `休${idx}`,
      elevationAxisHint: '柱高 = 累计爬升',
      summitMarkerLegend: '▲ 山顶终点',
      keyColPrefix: '核心爬坡',
      clearFilterAria: '清除当前赛段筛选',
    },
    scheduleModal: {
      eyebrow: (year, editionLabel) => `${year} 环法自行车赛 · ${editionLabel}`,
      title: '官方赛程总览表',
      exportFullIcs: '导出完整赛程 (.ics)',
      exportFullIcsShort: '.ics',
      closeAria: '关闭赛程总览表',
      tabs: {
        all: '全部赛段',
        mountain: '山地赛段',
        hilly: '丘陵赛段',
        flat: '平路赛段',
        tt: '计时赛',
        watchlist: '★ 我的关注',
      },
      watchlistTabLabel: (count) => `★ 我的关注 (${count})`,
      searchPlaceholder: '搜索城市、山口或赛段号...',
      searchAria: '按城市、山口或赛段号筛选赛段',
      stagesUnit: '个赛段',
      gainLabel: (gainStr) => `爬升 ${gainStr} m`,
      emptyTitle: '没有符合当前筛选条件的赛段。',
      emptyWatchlistHint: '在地图卡片、赛段档案或赛程表中点击星标，即可建立个人观赛关注列表。',
      emptyFilterHint: '请清空搜索关键词或切换回“全部赛段”。',
      resetFilters: '重置筛选',
      toggleWatchAria: (n) => `切换第 ${n} 赛段的关注状态`,
      summitBadge: '山顶终点',
      flyAction: '飞览',
      dossierAction: '档案',
      restDayBadge: '休息日',
    },
    dossier: {
      headerTitle: (n) => `赛段档案 · 第 ${String(n).padStart(2, '0')} / 21 赛段`,
      prevAria: '查看上一赛段档案',
      nextAria: '查看下一赛段档案',
      removeWatchAria: '取消关注该赛段',
      addWatchAria: '关注该赛段',
      closeAria: '关闭赛段档案',
      summitFinish: '山顶终点',
      raceScheduleSuffix: '比赛时间',
      addStageIcs: '添加到日历 (.ics)',
      franceRaceTime: '法国比赛时间（Europe/Paris）',
      yourLocalTime: (tzName) => `您的当地时间（${tzName}）`,
      metricDistance: '赛段里程',
      metricGain: '累计爬升',
      metricStartAlt: '起点海拔',
      metricFinishAlt: '终点海拔',
      elevationHeading: '二维海拔与坡度剖面图',
      climbsHeading: (n) => `评级爬坡点 (${n})`,
      noClimbsNotice: '本赛段未设评级爬坡山口——属于高速平路过渡赛段，利于冲刺车队组织带冲。',
      colCat: '等级',
      colClimb: '爬坡点',
      colKm: '里程点',
      colLength: '坡长 / 均坡',
      colSummit: '坡顶海拔',
      climbFinishTag: '· 终点',
      routeOverview: '路线概览',
      tacticalOutlook: '战术前瞻',
      flyToStage: (n) => `视角飞览至第 ${String(n).padStart(2, '0')} 赛段`,
      escToClose: '按 Esc 关闭',
      exportDisclosureTitle: '路线分段截取与码表导出',
      exportDisclosureSubtitle: '支持 Garmin · Wahoo · Karoo · Rouvy · Tacx（.gpx / .tcx / .geojson）',
      exportExpandCta: '展开配置',
      exportCollapseCta: '收起',
      climbActionSlice: '截取',
      climbActionInspect: '定位',
      climbHint: '点击爬坡行可在剖面图定位，点击“截取”可在地图高亮并导出',
    },
    chart: {
      kmLabel: '里程',
      altLabel: '海拔',
      gradLabel: '坡度',
      hoverHint: '悬停或拖动查看剖面数据',
      sliderAria: (n) => `第 ${n} 赛段交互式海拔剖面图`,
      sliderValueText: (km, alt, grad) => `${km} 公里，海拔 ${alt} 米，坡度 ${grad}%`,
      segmentStart: '起点',
      segmentEnd: '终点',
    },
    routeExport: {
      sectionAria: '导出码表与智能骑行台路线分段',
      heading: '导出路线 · 码表与智能骑行台',
      devicesSubtitle: 'Garmin Edge · Wahoo ELEMNT · Karoo · Rouvy · Tacx · Strava · Komoot',
      segmentPreset: '快速分段预设',
      fullStageLabel: '完整赛段',
      fullStageButton: (kmStr) => `完整赛段 (${kmStr} km)`,
      startKmLabel: '起点里程',
      endKmLabel: '终点里程',
      sliceDist: '分段距离',
      sliceGain: '分段爬升',
      elevSpan: '海拔区间',
      gpsPts: '轨迹点数',
      formatHints: {
        gpx: 'Garmin · Wahoo · Komoot · Strava',
        tcx: 'Garmin 路线 · Rouvy · Tacx',
        geojson: 'GIS · 地图应用开发',
      },
      downloadCta: (formatUpper, activeLabel) => `下载 ${formatUpper} — ${activeLabel}`,
      exportedStatus: (filename) => `已导出 ${filename} — 可直接导入骑行码表或骑行台`,
    },
    fallbackMap: {
      ariaLabel: (year) => `${year} 环法自行车赛二维地形备选图`,
    },
    ics: {
      calName: (year, editionNum) => `${year} 环法自行车赛（第 ${editionNum} 届）`,
      prodId: (year) => `-//TDF ${year} Cartographic Schedule//ZH`,
      stageEventTitle: (year, n, start, finish, km) =>
        `${year} 环法第 ${n} 赛段：${start} → ${finish} (${km} km)`,
      location: (start, finish) => `${start} 至 ${finish}`,
      descEdition: (year, editionNum, n, typeLabel) =>
        `${year} 环法自行车赛（第 ${editionNum} 届）— 第 ${n} 赛段（${typeLabel}）`,
      descRoute: (start, finish) => `路线：${start} -> ${finish}`,
      descMetrics: (km, gain) => `里程：${km} km | 累计爬升：${gain} m`,
      descKeyCols: (colsText) => `核心爬坡：${colsText}`,
      descFlatTerrain: '平路 / 冲刺赛段',
    },
    shortcuts: {
      title: '快捷键与地图操控指南',
      closeAria: '关闭快捷键指南',
      keyboardHeading: '键盘快捷键',
      mapHeading: '三维地图操控',
      keyboardItems: [
        { keys: '← / →', label: '切换上一 / 下一赛段' },
        { keys: '0', label: '返回赛事全景总览' },
        { keys: 'I', label: '打开 21 赛段完整赛程表' },
        { keys: 'D', label: '打开当前赛段档案抽屉' },
        { keys: '2 / 3', label: '切换 2D 垂直俯视 / 3D 山地透视' },
        { keys: 'R', label: '重置视角至当前赛段预设角度' },
        { keys: '?', label: '打开快捷键与操控指南' },
        { keys: 'Esc', label: '关闭当前弹窗、抽屉或菜单' },
      ],
      mapItems: [
        { keys: '左键拖动', label: '平移三维地形地图' },
        { keys: '右键 / Ctrl+拖动', label: '旋转方位角与三维俯仰角' },
        { keys: '滚轮 / 双指缩放', label: '缩放地形与山地山口' },
        { keys: '点击路线', label: '直接选中并飞览对应赛段' },
      ],
    },
  },
};
