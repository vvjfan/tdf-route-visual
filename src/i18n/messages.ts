import type { ScrubberFilter } from '../components/StageScrubber';
import type { RouteExportFormat } from '../utils/routeExport';

export type Locale = 'en' | 'zh-CN';

export interface Messages {
  meta: {
    documentTitle: string;
    documentDescription: string;
  };
  app: {
    mapAriaLabel: string;
    geoDefaultLabel: string;
    formatGeoCursor: (lat: number, lon: number, elevM: number) => string;
    pinStart: (altM: number) => string;
    pinFinish: (altM: number) => string;
    pinSummit: (altM: number) => string;
  };
  topBar: {
    brandAriaLabel: string;
    brandShort: string;
    edition: string;
    overview: string;
    overviewTitle: string;
    languageSwitcherLabel: string;
    dualTimeTitle: string;
    dualTimeBoth: string;
    dualTimeCestOnly: string;
    watchlistAria: (count: number) => string;
    watchlistTitle: string;
    exportIcsAria: string;
    exportIcsTitle: string;
    scheduleIndex: string;
    scheduleIndexShort: string;
    scheduleIndexTitle: string;
  };
  preloader: {
    brandHeader: string;
    datesRange: string;
    eyebrow: string;
    titlePrefix: string;
    titleAccent: string;
    titleSuffix: string;
    status: string;
    kmProgress: (paddedCurrent: string) => string;
    verticalGain: string;
  };
  stageHud: {
    overviewAria: string;
    heroLine1: string;
    heroLine2: string;
    heroBody: string;
    statStages: string;
    statRestSuffix: string;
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
    restDayTitle: (idx: 1 | 2) => string;
    restDayShort: (idx: 1 | 2) => string;
  };
  scheduleModal: {
    eyebrow: string;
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
    ariaLabel: string;
  };
  ics: {
    calName: string;
    prodId: string;
    stageEventTitle: (n: number, start: string, finish: string, km: number) => string;
    location: (start: string, finish: string) => string;
    descEdition: (n: number, typeLabel: string) => string;
    descRoute: (start: string, finish: string) => string;
    descMetrics: (km: number, gain: number) => string;
    descKeyCols: (colsText: string) => string;
    descFlatTerrain: string;
  };
}

export const MESSAGES: Record<Locale, Messages> = {
  en: {
    meta: {
      documentTitle: 'Tour de France 2026 — 113e Édition · Alpine Cartographic Schedule',
      documentDescription:
        'Interactive 3D Swiss-Alpine cartographic flythrough and race schedule for the 113th Tour de France (July 4–26, 2026 · Barcelona to Paris).',
    },
    app: {
      mapAriaLabel:
        'Interactive 3D Topographic Map of Tour de France 2026. Drag to pan, right-drag to orbit 3D, scroll to zoom.',
      geoDefaultLabel: '45.85°N · 02.35°E · FRANCE',
      formatGeoCursor: (lat, lon, elevM) => {
        const ew = lon >= 0 ? 'E' : 'W';
        return `${lat.toFixed(2)}°N · ${Math.abs(lon).toFixed(2)}°${ew} · ${elevM} M`;
      },
      pinStart: (altM) => `START · ${altM}m`,
      pinFinish: (altM) => `FINISH · ${altM}m`,
      pinSummit: (altM) => `SUMMIT · ${altM}m`,
    },
    topBar: {
      brandAriaLabel: 'Tour de France 2026 Overview',
      brandShort: 'TDF ’26',
      edition: '113e Édition',
      overview: 'Overview',
      overviewTitle: 'Return to France & Catalonia Overview (Key 0)',
      languageSwitcherLabel: 'Language',
      dualTimeTitle: 'Toggle local timezone conversion alongside France CEST',
      dualTimeBoth: 'CEST + Local',
      dualTimeCestOnly: 'CEST Only',
      watchlistAria: (count) => `Open Watchlist (${count} starred stages)`,
      watchlistTitle: 'Open starred Watchlist stages',
      exportIcsAria: 'Export full 21-stage Tour de France schedule (.ics)',
      exportIcsTitle: 'Download full 21-stage calendar (.ics)',
      scheduleIndex: 'Schedule Index',
      scheduleIndexShort: 'Schedule',
      scheduleIndexTitle: 'Open Full 21-Stage Schedule Index (Key I)',
    },
    preloader: {
      brandHeader: 'Tour de France · 113e Édition',
      datesRange: '04 — 26 JUL 2026',
      eyebrow: 'Cartographic Route Relief · Barcelona → Paris',
      titlePrefix: '21 Stages Across the ',
      titleAccent: 'Alps & Pyrenees',
      titleSuffix: '',
      status: 'Sculpting Topographic Mesh',
      kmProgress: (paddedCurrent) => `${paddedCurrent} / 3318 KM`,
      verticalGain: '54,440 M Vertical Gain',
    },
    stageHud: {
      overviewAria: 'Tour de France 2026 Overview',
      heroLine1: 'La Grande Boucle',
      heroLine2: 'Barcelona to Paris',
      heroBody:
        'Explore the complete 21-stage 2026 route sculpted across Catalonia, the Pyrenees, Massif Central, Vosges, and a double Alpe d’Huez Alpine climax.',
      statStages: 'Stages',
      statRestSuffix: '+ 2 Rest',
      statDistance: 'Distance',
      statClimbing: 'Climbing',
      beginStage01: 'Begin Stage 01',
      fullTimetable: 'Full Timetable',
      gestureHint: 'Drag to pan · Right-drag to orbit 3D · Scroll to zoom',
      stageTelemetryAria: (n) => `Stage ${n} Telemetry`,
      stageCounter: (n) => `ÉTAPE ${String(n).padStart(2, '0')} / 21`,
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
      profileLink: 'Profile ↗',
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
      switchTo3dTitle: 'Switch to 3D Alpine Tilt',
      switchTo2dTitle: 'Top-Down Cartographic View',
      resetAria: 'Reset camera to curated stage view (Key R)',
      resetTitle: 'Reset View (Key R)',
      resetLabel: 'Reset',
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
      restDayTitle: (idx) => (idx === 1 ? 'Rest Day 1 · Jul 13' : 'Rest Day 2 · Jul 20'),
      restDayShort: (idx) => (idx === 1 ? 'R1' : 'R2'),
    },
    scheduleModal: {
      eyebrow: 'Tour de France 2026 · 113e Édition',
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
      headerTitle: (n) => `Dossier · Étape ${String(n).padStart(2, '0')} / 21`,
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
      ariaLabel: '2D Cartographic Fallback Map of Tour de France 2026',
    },
    ics: {
      calName: 'Tour de France 2026 (113e Edition)',
      prodId: '-//TDF 2026 Cartographic Schedule//EN',
      stageEventTitle: (n, start, finish, km) =>
        `TDF 2026 Stage ${n}: ${start} → ${finish} (${km} km)`,
      location: (start, finish) => `${start} to ${finish}`,
      descEdition: (n, typeLabel) =>
        `Tour de France 2026 (113e Edition) — Stage ${n} (${typeLabel})`,
      descRoute: (start, finish) => `Route: ${start} -> ${finish}`,
      descMetrics: (km, gain) => `Distance: ${km} km | Elevation Gain: ${gain} m`,
      descKeyCols: (colsText) => `Key Cols: ${colsText}`,
      descFlatTerrain: 'Flat / Sprinter Terrain',
    },
  },

  'zh-CN': {
    meta: {
      documentTitle: '2026 环法自行车赛 — 第 113 届 · 阿尔卑斯地形赛程图集',
      documentDescription:
        '第 113 届环法自行车赛（2026年7月4日—26日 · 巴塞罗那至巴黎）三维瑞士阿尔卑斯风格地形漫游与官方赛程指南。',
    },
    app: {
      mapAriaLabel:
        '2026 环法自行车赛交互式三维地形图。拖动可平移地图，右键拖动可旋转三维视角，滚轮可缩放。',
      geoDefaultLabel: '45.85°N · 02.35°E · 法国',
      formatGeoCursor: (lat, lon, elevM) => {
        const ew = lon >= 0 ? 'E' : 'W';
        return `${lat.toFixed(2)}°N · ${Math.abs(lon).toFixed(2)}°${ew} · 海拔 ${elevM} m`;
      },
      pinStart: (altM) => `起点 · ${altM}m`,
      pinFinish: (altM) => `终点 · ${altM}m`,
      pinSummit: (altM) => `山顶终点 · ${altM}m`,
    },
    topBar: {
      brandAriaLabel: '返回 2026 环法自行车赛总览',
      brandShort: '环法 ’26',
      edition: '第 113 届',
      overview: '总览',
      overviewTitle: '返回法国与加泰罗尼亚全景（快捷键 0）',
      languageSwitcherLabel: '语言切换',
      dualTimeTitle: '切换是否同时显示法国夏令时（CEST）与您的当地时间',
      dualTimeBoth: '法国 + 本地',
      dualTimeCestOnly: '仅法国时间',
      watchlistAria: (count) => `打开收藏夹（已收藏 ${count} 个赛段）`,
      watchlistTitle: '查看已收藏的赛段',
      exportIcsAria: '导出全部 21 个赛段日历文件（.ics）',
      exportIcsTitle: '下载全部 21 个赛段日历（.ics）',
      scheduleIndex: '赛程总览',
      scheduleIndexShort: '赛程',
      scheduleIndexTitle: '打开 21 赛段完整赛程表（快捷键 I）',
    },
    preloader: {
      brandHeader: '环法自行车赛 · 第 113 届',
      datesRange: '2026年7月4日 — 26日',
      eyebrow: '立体地形路线图集 · 巴塞罗那 → 巴黎',
      titlePrefix: '跨越',
      titleAccent: '阿尔卑斯与比利牛斯',
      titleSuffix: '的 21 个赛段',
      status: '正在构建三维地形网格',
      kmProgress: (paddedCurrent) => `${paddedCurrent} / 3318 公里`,
      verticalGain: '累计爬升 54,440 米',
    },
    stageHud: {
      overviewAria: '2026 环法自行车赛总览',
      heroLine1: '2026 环法自行车赛',
      heroLine2: '巴塞罗那至巴黎',
      heroBody:
        '全景探索 2026 年全部 21 个赛段路线：纵贯加泰罗尼亚、比利牛斯山脉、中央高原、孚日山脉，并迎来连续两日决战阿尔普迪埃的阿尔卑斯高潮。',
      statStages: '赛段',
      statRestSuffix: '+ 2 休息日',
      statDistance: '总里程',
      statClimbing: '累计爬升',
      beginStage01: '从第 01 赛段开始',
      fullTimetable: '完整赛程表',
      gestureHint: '拖动平移 · 右键拖动旋转 3D · 滚轮缩放',
      stageTelemetryAria: (n) => `第 ${n} 赛段遥测卡`,
      stageCounter: (n) => `第 ${String(n).padStart(2, '0')} / 21 赛段`,
      summitBadge: '山顶终点',
      removeWatchAria: '从收藏夹移除该赛段',
      addWatchAria: '将该赛段加入收藏夹',
      removeWatchTitle: '取消收藏',
      addWatchTitle: '收藏该赛段',
      metricDistance: '里程',
      metricGain: '累计爬升',
      metricCeiling: '最高海拔',
      sparklineAria: '在赛段档案中查看完整二维海拔剖面图',
      categorizedCols: (count) => `${count} 个评级爬坡点`,
      flatProfile: '平路冲刺赛段剖面',
      profileLink: '海拔剖面 ↗',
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
      switchTo3dTitle: '切换至 3D 山地透视视角',
      switchTo2dTitle: '2D 垂直地形俯视图',
      resetAria: '重置相机至当前赛段预设视角（快捷键 R）',
      resetTitle: '重置视角（快捷键 R）',
      resetLabel: '重置',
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
        { id: 'watchlist', label: '★ 收藏', shortLabel: '★' },
      ],
      watchlistDesktopLabel: (count) => `★ 收藏 (${count})`,
      watchlistMobileLabel: (count) => `★ (${count})`,
      dragHint: '拖动或点击地平线 · 00–21',
      overviewAria: '00 总览',
      stageAria: (n, start, finish, gain) =>
        `第 ${n} 赛段：${start} 至 ${finish}，累计爬升 ${gain} 米`,
      restDayTitle: (idx) =>
        idx === 1 ? '第 1 休息日 · 7月13日' : '第 2 休息日 · 7月20日',
      restDayShort: (idx) => (idx === 1 ? '休1' : '休2'),
    },
    scheduleModal: {
      eyebrow: '2026 环法自行车赛 · 第 113 届',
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
        watchlist: '★ 我的收藏',
      },
      watchlistTabLabel: (count) => `★ 我的收藏 (${count})`,
      searchPlaceholder: '搜索城市、山口或赛段号...',
      searchAria: '按城市、山口或赛段号筛选赛段',
      stagesUnit: '个赛段',
      gainLabel: (gainStr) => `爬升 ${gainStr} m`,
      emptyTitle: '没有符合当前筛选条件的赛段。',
      emptyWatchlistHint: '在地图卡片、赛段档案或赛程表中点击星标，即可建立个人观赛收藏夹。',
      emptyFilterHint: '请清空搜索关键词或切换回“全部赛段”。',
      resetFilters: '重置筛选',
      toggleWatchAria: (n) => `切换第 ${n} 赛段的收藏状态`,
      summitBadge: '山顶终点',
      flyAction: '飞览',
      dossierAction: '档案',
      restDayBadge: '休息日',
    },
    dossier: {
      headerTitle: (n) => `赛段档案 · 第 ${String(n).padStart(2, '0')} / 21 赛段`,
      prevAria: '查看上一赛段档案',
      nextAria: '查看下一赛段档案',
      removeWatchAria: '取消收藏该赛段',
      addWatchAria: '收藏该赛段',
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
      ariaLabel: '2026 环法自行车赛二维地形备选图',
    },
    ics: {
      calName: '2026 环法自行车赛（第 113 届）',
      prodId: '-//TDF 2026 Cartographic Schedule//ZH',
      stageEventTitle: (n, start, finish, km) =>
        `2026 环法第 ${n} 赛段：${start} → ${finish} (${km} km)`,
      location: (start, finish) => `${start} 至 ${finish}`,
      descEdition: (n, typeLabel) => `2026 环法自行车赛（第 113 届）— 第 ${n} 赛段（${typeLabel}）`,
      descRoute: (start, finish) => `路线：${start} -> ${finish}`,
      descMetrics: (km, gain) => `里程：${km} km | 累计爬升：${gain} m`,
      descKeyCols: (colsText) => `核心爬坡：${colsText}`,
      descFlatTerrain: '平路 / 冲刺赛段',
    },
  },
};
