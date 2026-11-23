export type StageType = 'flat' | 'hilly' | 'mountain' | 'itt' | 'ttt';

export type ClimbCategory = 'HC' | '1' | '2' | '3' | '4';

export interface Climb {
  name: string;
  category: ClimbCategory;
  kmMarker: number;
  altitudeM: number;
  lengthKm: number;
  avgGradientPct: number;
  maxGradientPct?: number;
  isSummitFinish?: boolean;
  lonLat: [number, number];
}

export interface ElevationPoint {
  km: number;
  altitudeM: number;
  gradientPct: number;
}

export interface RestDay {
  id: 'rest-1' | 'rest-2';
  afterStage: number;
  dateIso: string;
  dateLabel: string;
  location: string;
  region: string;
  note: string;
}

export interface Stage {
  number: number;
  dateIso: string;
  dateLabel: string;
  startTown: string;
  finishTown: string;
  region: string;
  distanceKm: number;
  type: StageType;
  elevationGainM: number;
  startAltitudeM: number;
  finishAltitudeM: number;
  isSummitFinish: boolean;
  startTimeCest: string;
  finishTimeCest: string;
  headline: string;
  summary: string;
  tacticalNote: string;
  waypoints: [number, number][]; // [lon, lat][]
  climbs: Climb[];
}

export const TOUR_METADATA = {
  edition: '113e Édition',
  year: 2026,
  title: 'Tour de France 2026',
  routeLabel: 'Barcelona → Paris',
  datesLabel: 'July 4 – July 26, 2026',
  totalStages: 21,
  totalDistanceKm: 3318,
  totalElevationGainM: 54440,
};

export const REST_DAYS: RestDay[] = [
  {
    id: 'rest-1',
    afterStage: 9,
    dateIso: '2026-07-13',
    dateLabel: 'Mon · Jul 13',
    location: 'Cantal / Aurillac',
    region: 'Massif Central',
    note: 'First recovery pause after Catalonia, the Pyrenees, and the Dordogne sprint corridor.',
  },
  {
    id: 'rest-2',
    afterStage: 15,
    dateIso: '2026-07-20',
    dateLabel: 'Mon · Jul 20',
    location: 'Lac Léman / Évian-les-Bains',
    region: 'Haute-Savoie',
    note: 'Alpine bivouac on the shores of Lake Geneva ahead of the Stage 16 chrono and Alpe d’Huez double.',
  },
];

export const STAGES_2026: Stage[] = [
  {
    number: 1,
    dateIso: '2026-07-04',
    dateLabel: 'Sat · Jul 4',
    startTown: 'Barcelona',
    finishTown: 'Barcelona',
    region: 'Catalonia, Spain',
    distanceKm: 19.6,
    type: 'ttt',
    elevationGainM: 210,
    startAltitudeM: 12,
    finishAltitudeM: 108,
    isSummitFinish: false,
    startTimeCest: '14:00',
    finishTimeCest: '17:30',
    headline: 'Grand Départ Waterfront Chrono & Montjuïc Kick',
    summary:
      'The 113th Tour opens on the Mediterranean waterfront of Barcelona with a fast Team Time Trial governed by individual rider timing on the final ramp up Montjuïc.',
    tacticalNote:
      'GC squads must balance aerodynamic cohesion along the Passeig de Colom before unleashing their leaders onto the rising finishing avenue at the Estadi Olímpic.',
    waypoints: [
      [2.196, 41.388],
      [2.178, 41.374],
      [2.156, 41.364],
      [2.152, 41.365],
    ],
    climbs: [
      {
        name: 'Côte de Montjuïc',
        category: '4',
        kmMarker: 19.2,
        altitudeM: 112,
        lengthKm: 1.8,
        avgGradientPct: 5.2,
        maxGradientPct: 9,
        lonLat: [2.156, 41.364],
      },
    ],
  },
  {
    number: 2,
    dateIso: '2026-07-05',
    dateLabel: 'Sun · Jul 5',
    startTown: 'Tarragona',
    finishTown: 'Barcelona',
    region: 'Catalonia, Spain',
    distanceKm: 168.5,
    type: 'hilly',
    elevationGainM: 2500,
    startAltitudeM: 24,
    finishAltitudeM: 128,
    isSummitFinish: false,
    startTimeCest: '13:15',
    finishTimeCest: '17:20',
    headline: 'Garraf Coastline & Triple Montjuïc Circuit',
    summary:
      'Leaving Roman Tarragona along the Costa Daurada, the peloton sweeps inland over the Côte de Begues before three explosive laps around Montjuïc Castle.',
    tacticalNote:
      'Pure punchers will target the double-digit pitches beneath the fortress walls, where bonus seconds could reshuffle the opening Maillot Jaune.',
    waypoints: [
      [1.245, 41.119],
      [1.725, 41.225],
      [1.918, 41.331],
      [2.165, 41.364],
    ],
    climbs: [
      {
        name: 'Côte de Begues',
        category: '2',
        kmMarker: 118.4,
        altitudeM: 412,
        lengthKm: 6.4,
        avgGradientPct: 5.8,
        lonLat: [1.918, 41.331],
      },
      {
        name: 'Côte du Château de Montjuïc',
        category: '3',
        kmMarker: 164.0,
        altitudeM: 173,
        lengthKm: 1.6,
        avgGradientPct: 7.4,
        maxGradientPct: 12,
        lonLat: [2.165, 41.364],
      },
    ],
  },
  {
    number: 3,
    dateIso: '2026-07-06',
    dateLabel: 'Mon · Jul 6',
    startTown: 'Granollers',
    finishTown: 'Les Angles',
    region: 'Catalonia → Pyrenees',
    distanceKm: 195.9,
    type: 'mountain',
    elevationGainM: 3850,
    startAltitudeM: 145,
    finishAltitudeM: 1648,
    isSummitFinish: true,
    startTimeCest: '12:15',
    finishTimeCest: '17:25',
    headline: 'Crossing the Border into the Eastern Pyrenees',
    summary:
      'A punishing Day 3 foray out of Spain climbs steadily through the Ripollès valley over the Col de Toses before crossing into France for an early summit finish at Les Angles.',
    tacticalNote:
      'With nearly 4,000 meters of climbing already on the third day of racing, any rider under-prepared in early July faces immediate minutes lost.',
    waypoints: [
      [2.288, 41.608],
      [2.195, 41.930],
      [1.992, 42.335],
      [2.094, 42.515],
      [2.074, 42.577],
    ],
    climbs: [
      {
        name: 'Col de Toses',
        category: '1',
        kmMarker: 132.0,
        altitudeM: 1790,
        lengthKm: 23.4,
        avgGradientPct: 4.5,
        lonLat: [1.992, 42.335],
      },
      {
        name: 'Col de la Quillane',
        category: '2',
        kmMarker: 174.5,
        altitudeM: 1713,
        lengthKm: 6.2,
        avgGradientPct: 5.1,
        lonLat: [2.094, 42.515],
      },
      {
        name: 'Les Angles',
        category: '1',
        kmMarker: 195.9,
        altitudeM: 1648,
        lengthKm: 9.8,
        avgGradientPct: 6.8,
        isSummitFinish: true,
        lonLat: [2.074, 42.577],
      },
    ],
  },
  {
    number: 4,
    dateIso: '2026-07-07',
    dateLabel: 'Tue · Jul 7',
    startTown: 'Carcassonne',
    finishTown: 'Foix',
    region: 'Aude → Ariège',
    distanceKm: 181.9,
    type: 'hilly',
    elevationGainM: 2700,
    startAltitudeM: 111,
    finishAltitudeM: 405,
    isSummitFinish: false,
    startTimeCest: '12:55',
    finishTimeCest: '17:20',
    headline: 'Cathar Castles & the Brutal Mur de Péguère',
    summary:
      'Rolling out beneath the medieval ramparts of Carcassonne, the stage enters Ariège ambush territory over Montségur and the 18% concrete ramps of Mur de Péguère.',
    tacticalNote:
      'A classic baroudeur showdown, yet the narrow, treacherous descent off Péguère into Foix forces every GC leader to ride near the front.',
    waypoints: [
      [2.351, 43.213],
      [2.125, 42.990],
      [1.833, 42.876],
      [1.384, 42.905],
      [1.608, 42.966],
    ],
    climbs: [
      {
        name: 'Col de Montségur',
        category: '2',
        kmMarker: 109.5,
        altitudeM: 1059,
        lengthKm: 6.8,
        avgGradientPct: 6.2,
        lonLat: [1.833, 42.876],
      },
      {
        name: 'Mur de Péguère',
        category: '1',
        kmMarker: 154.0,
        altitudeM: 1375,
        lengthKm: 9.3,
        avgGradientPct: 7.9,
        maxGradientPct: 18,
        lonLat: [1.384, 42.905],
      },
    ],
  },
  {
    number: 5,
    dateIso: '2026-07-08',
    dateLabel: 'Wed · Jul 8',
    startTown: 'Lannemezan',
    finishTown: 'Pau',
    region: 'Hautes-Pyrénées → Béarn',
    distanceKm: 158.3,
    type: 'flat',
    elevationGainM: 1600,
    startAltitudeM: 610,
    finishAltitudeM: 205,
    isSummitFinish: false,
    startTimeCest: '13:35',
    finishTimeCest: '17:20',
    headline: 'Fast Foothill Transition to Historic Pau',
    summary:
      'Skirting the northern shadow of the Pyrenees from the Lannemezan plateau into cycling heartland Pau, giving fast finishers their first clean sprint canvas.',
    tacticalNote:
      'Crosswinds across the Gers hillsides can split an inattentive peloton before the high-speed Boulevard des Pyrénées finale.',
    waypoints: [
      [0.385, 43.127],
      [0.072, 43.232],
      [-0.145, 43.285],
      [-0.371, 43.295],
    ],
    climbs: [
      {
        name: 'Côte de Castelnau-Magnoac',
        category: '4',
        kmMarker: 54.0,
        altitudeM: 375,
        lengthKm: 2.2,
        avgGradientPct: 4.4,
        lonLat: [0.506, 43.294],
      },
    ],
  },
  {
    number: 6,
    dateIso: '2026-07-09',
    dateLabel: 'Thu · Jul 9',
    startTown: 'Pau',
    finishTown: 'Gavarnie-Gèdre',
    region: 'High Pyrenees',
    distanceKm: 186.2,
    type: 'mountain',
    elevationGainM: 4150,
    startAltitudeM: 205,
    finishAltitudeM: 1870,
    isSummitFinish: true,
    startTimeCest: '12:10',
    finishTimeCest: '17:25',
    headline: 'Aspin, Giant Tourmalet & Uncharted Gavarnie-Gèdre',
    summary:
      'The Pyrenean centerpiece pairs Tour royalty—Col d’Aspin and the Hors-Catégorie Col du Tourmalet—with an unprecedented amphitheater summit finish at Gavarnie-Gèdre.',
    tacticalNote:
      'After cresting 2,115 meters on the Tourmalet, the long drag up the Gave de Gavarnie favors fearless climbers willing to attack from 15 km out.',
    waypoints: [
      [-0.371, 43.295],
      [0.140, 43.065],
      [0.327, 42.942],
      [0.146, 42.908],
      [-0.010, 42.733],
    ],
    climbs: [
      {
        name: 'Col d’Aspin',
        category: '1',
        kmMarker: 94.0,
        altitudeM: 1490,
        lengthKm: 12.0,
        avgGradientPct: 6.5,
        lonLat: [0.327, 42.942],
      },
      {
        name: 'Col du Tourmalet',
        category: 'HC',
        kmMarker: 136.5,
        altitudeM: 2115,
        lengthKm: 17.1,
        avgGradientPct: 7.3,
        lonLat: [0.146, 42.908],
      },
      {
        name: 'Gavarnie-Gèdre',
        category: '1',
        kmMarker: 186.2,
        altitudeM: 1870,
        lengthKm: 18.7,
        avgGradientPct: 5.4,
        isSummitFinish: true,
        lonLat: [-0.010, 42.733],
      },
    ],
  },
  {
    number: 7,
    dateIso: '2026-07-10',
    dateLabel: 'Fri · Jul 10',
    startTown: 'Hagetmau',
    finishTown: 'Bordeaux',
    region: 'Landes → Gironde',
    distanceKm: 175.1,
    type: 'flat',
    elevationGainM: 950,
    startAltitudeM: 102,
    finishAltitudeM: 12,
    isSummitFinish: false,
    startTimeCest: '13:20',
    finishTimeCest: '17:20',
    headline: 'Pine Forest Sprint Along the Garonne Quays',
    summary:
      'Cutting straight north through the Landes pine corridors and Graves vineyards into Bordeaux’s monumental riverfront Place des Quinconces.',
    tacticalNote:
      'A textbook 65 km/h lead-out drag race on wide flat boulevards where sprint trains can afford zero hesitation.',
    waypoints: [
      [-0.593, 43.654],
      [-0.495, 44.112],
      [-0.510, 44.550],
      [-0.579, 44.838],
    ],
    climbs: [],
  },
  {
    number: 8,
    dateIso: '2026-07-11',
    dateLabel: 'Sat · Jul 11',
    startTown: 'Périgueux',
    finishTown: 'Bergerac',
    region: 'Dordogne',
    distanceKm: 180.4,
    type: 'flat',
    elevationGainM: 1350,
    startAltitudeM: 95,
    finishAltitudeM: 32,
    isSummitFinish: false,
    startTimeCest: '13:10',
    finishTimeCest: '17:20',
    headline: 'Dordogne Limestone Valleys & Vineyard Run-In',
    summary:
      'Winding past prehistoric valleys and bastide towns across the Périgord Noir before flattening out beside the Dordogne river into Bergerac.',
    tacticalNote:
      'Short uncategorized bumps inside the final 30 km invite late-attacking rouleurs to test the tired sprint squads.',
    waypoints: [
      [0.721, 45.184],
      [1.060, 45.050],
      [0.830, 44.855],
      [0.483, 44.851],
    ],
    climbs: [
      {
        name: 'Côte de Monbazillac',
        category: '4',
        kmMarker: 162.0,
        altitudeM: 172,
        lengthKm: 2.4,
        avgGradientPct: 4.8,
        lonLat: [0.491, 44.794],
      },
    ],
  },
  {
    number: 9,
    dateIso: '2026-07-12',
    dateLabel: 'Sun · Jul 12',
    startTown: 'Malemort',
    finishTown: 'Ussel',
    region: 'Corrèze · Massif Central',
    distanceKm: 185.0,
    type: 'hilly',
    elevationGainM: 2850,
    startAltitudeM: 120,
    finishAltitudeM: 632,
    isSummitFinish: false,
    startTimeCest: '12:50',
    finishTimeCest: '17:25',
    headline: 'Relentless Corrèze Foothills Before Rest Day 1',
    summary:
      'Climbing steadily out of the Brive basin onto the Millevaches granite plateau, Stage 9 piles on nearly 3,000 meters of sawtooth climbing into Ussel.',
    tacticalNote:
      'With Rest Day 1 looming on Monday, breakaway specialists will empty the tank over the final rolling circuit.',
    waypoints: [
      [1.560, 45.167],
      [1.775, 45.268],
      [2.040, 45.430],
      [2.309, 45.548],
    ],
    climbs: [
      {
        name: 'Côte de Tulle',
        category: '3',
        kmMarker: 48.0,
        altitudeM: 435,
        lengthKm: 4.2,
        avgGradientPct: 5.5,
        lonLat: [1.775, 45.268],
      },
      {
        name: 'Suc au May',
        category: '2',
        kmMarker: 112.0,
        altitudeM: 908,
        lengthKm: 4.8,
        avgGradientPct: 7.4,
        lonLat: [1.854, 45.479],
      },
      {
        name: 'Côte de Meymac',
        category: '3',
        kmMarker: 158.0,
        altitudeM: 762,
        lengthKm: 3.6,
        avgGradientPct: 5.6,
        lonLat: [2.148, 45.536],
      },
    ],
  },
  {
    number: 10,
    dateIso: '2026-07-14',
    dateLabel: 'Tue · Jul 14 · Bastille Day',
    startTown: 'Aurillac',
    finishTown: 'Le Lioran',
    region: 'Cantal · Massif Central',
    distanceKm: 166.6,
    type: 'mountain',
    elevationGainM: 3900,
    startAltitudeM: 622,
    finishAltitudeM: 1242,
    isSummitFinish: true,
    startTimeCest: '12:40',
    finishTimeCest: '17:20',
    headline: 'Bastille Day Volcanic Ambush Across Puy Mary',
    summary:
      'Zero flat meters exist in the volcanic Cantal Caldera: seven jagged climbs—capped by Pas de Peyrol, Perthus, and Prat de Bouc—converge on Le Lioran ski station.',
    tacticalNote:
      'French contenders always ignite Bastille Day, while GC leaders cannot blink on the 15% switchbacks below Puy Mary.',
    waypoints: [
      [2.445, 44.926],
      [2.618, 45.140],
      [2.676, 45.107],
      [2.785, 45.060],
      [2.749, 45.084],
    ],
    climbs: [
      {
        name: 'Col de la Griffoul',
        category: '2',
        kmMarker: 78.0,
        altitudeM: 1320,
        lengthKm: 5.9,
        avgGradientPct: 7.1,
        lonLat: [2.618, 45.140],
      },
      {
        name: 'Pas de Peyrol (Puy Mary)',
        category: '1',
        kmMarker: 112.0,
        altitudeM: 1589,
        lengthKm: 5.4,
        avgGradientPct: 8.1,
        maxGradientPct: 15,
        lonLat: [2.676, 45.107],
      },
      {
        name: 'Col du Perthus',
        category: '2',
        kmMarker: 134.0,
        altitudeM: 1309,
        lengthKm: 4.4,
        avgGradientPct: 7.9,
        lonLat: [2.712, 45.052],
      },
      {
        name: 'Col de Prat de Bouc',
        category: '2',
        kmMarker: 151.0,
        altitudeM: 1392,
        lengthKm: 7.8,
        avgGradientPct: 6.2,
        lonLat: [2.785, 45.060],
      },
      {
        name: 'Le Lioran',
        category: '3',
        kmMarker: 166.6,
        altitudeM: 1242,
        lengthKm: 3.1,
        avgGradientPct: 5.8,
        isSummitFinish: true,
        lonLat: [2.749, 45.084],
      },
    ],
  },
  {
    number: 11,
    dateIso: '2026-07-15',
    dateLabel: 'Wed · Jul 15',
    startTown: 'Vichy',
    finishTown: 'Nevers',
    region: 'Allier → Nièvre',
    distanceKm: 161.3,
    type: 'flat',
    elevationGainM: 1150,
    startAltitudeM: 260,
    finishAltitudeM: 185,
    isSummitFinish: false,
    startTimeCest: '13:35',
    finishTimeCest: '17:20',
    headline: 'Allier River Valley Run Into Nevers',
    summary:
      'Northward across the gentle Bourbonnais pastures from spa town Vichy to the Loire banks at Nevers—an essential mid-Tour respite for sprinters.',
    tacticalNote:
      'Bunch sprint expected, though exposed agricultural stretches through Moulins reward vigilant echelon positioning.',
    waypoints: [
      [3.427, 46.128],
      [3.333, 46.565],
      [3.210, 46.810],
      [3.160, 46.990],
    ],
    climbs: [],
  },
  {
    number: 12,
    dateIso: '2026-07-16',
    dateLabel: 'Thu · Jul 16',
    startTown: 'Circuit Magny-Cours',
    finishTown: 'Chalon-sur-Saône',
    region: 'Bourgogne-Franche-Comté',
    distanceKm: 179.1,
    type: 'flat',
    elevationGainM: 1450,
    startAltitudeM: 215,
    finishAltitudeM: 178,
    isSummitFinish: false,
    startTimeCest: '13:15',
    finishTimeCest: '17:25',
    headline: 'Motorsport Asphalt to Burgundy Vineyards',
    summary:
      'Flagging off from the Circuit de Nevers Magny-Cours, the peloton crosses the Morvan southern fringes toward the Saône river plains and Chalon-sur-Saône.',
    tacticalNote:
      'Last pure sprint opportunity before four straight days of Vosges, Jura, and Alpine climbing.',
    waypoints: [
      [3.164, 46.864],
      [3.880, 46.840],
      [4.420, 46.805],
      [4.854, 46.781],
    ],
    climbs: [
      {
        name: 'Côte du Haut-Folin',
        category: '3',
        kmMarker: 82.0,
        altitudeM: 648,
        lengthKm: 4.5,
        avgGradientPct: 5.1,
        lonLat: [4.035, 46.996],
      },
    ],
  },
  {
    number: 13,
    dateIso: '2026-07-17',
    dateLabel: 'Fri · Jul 17',
    startTown: 'Dole',
    finishTown: 'Belfort',
    region: 'Jura → Territoire de Belfort',
    distanceKm: 205.8,
    type: 'hilly',
    elevationGainM: 2650,
    startAltitudeM: 213,
    finishAltitudeM: 358,
    isSummitFinish: false,
    startTimeCest: '12:25',
    finishTimeCest: '17:25',
    headline: 'Marathon 205 km Gateway to the Vosges',
    summary:
      'The longest day of the 2026 Tour traverses the Doubs river gorges and Franche-Comté ridges before cresting toward the Lion of Belfort.',
    tacticalNote:
      'Endurance attrition begins here; expect a massive 20-rider breakaway to contest the win while GC teams guard energy for Saturday.',
    waypoints: [
      [5.490, 47.092],
      [6.024, 47.238],
      [6.495, 47.410],
      [6.863, 47.638],
    ],
    climbs: [
      {
        name: 'Côte de Baume-les-Dames',
        category: '3',
        kmMarker: 112.0,
        altitudeM: 520,
        lengthKm: 4.1,
        avgGradientPct: 5.6,
        lonLat: [6.360, 47.352],
      },
      {
        name: 'Col du Mont-de-Fourche',
        category: '2',
        kmMarker: 168.0,
        altitudeM: 620,
        lengthKm: 6.2,
        avgGradientPct: 5.8,
        lonLat: [6.652, 47.584],
      },
    ],
  },
  {
    number: 14,
    dateIso: '2026-07-18',
    dateLabel: 'Sat · Jul 18',
    startTown: 'Mulhouse',
    finishTown: 'Le Markstein Fellering',
    region: 'Alsace · Vosges',
    distanceKm: 155.3,
    type: 'mountain',
    elevationGainM: 3800,
    startAltitudeM: 240,
    finishAltitudeM: 1183,
    isSummitFinish: true,
    startTimeCest: '12:55',
    finishTimeCest: '17:20',
    headline: 'Steep Vosges Ballons & the New Col du Haag',
    summary:
      'Short, sharp, and relentlessly steep across the Alsace crests: Firstplan, Petit Ballon, Platzerwasel, and the rugged Col du Haag lead straight onto the Route des Crêtes at Le Markstein.',
    tacticalNote:
      'The Vosges climbs pack brutal double-digit ramps under dense forest canopy that fracture pacing squads long before the ridge.',
    waypoints: [
      [7.336, 47.751],
      [7.195, 47.985],
      [7.128, 47.978],
      [7.044, 47.943],
      [7.029, 47.925],
    ],
    climbs: [
      {
        name: 'Col du Firstplan',
        category: '2',
        kmMarker: 58.0,
        altitudeM: 722,
        lengthKm: 8.3,
        avgGradientPct: 5.4,
        lonLat: [7.224, 47.992],
      },
      {
        name: 'Petit Ballon',
        category: '1',
        kmMarker: 86.0,
        altitudeM: 1163,
        lengthKm: 9.3,
        avgGradientPct: 8.1,
        lonLat: [7.128, 47.978],
      },
      {
        name: 'Col du Platzerwasel',
        category: '1',
        kmMarker: 114.0,
        altitudeM: 1193,
        lengthKm: 7.1,
        avgGradientPct: 8.4,
        lonLat: [7.044, 47.943],
      },
      {
        name: 'Col du Haag → Le Markstein',
        category: '1',
        kmMarker: 152.0,
        altitudeM: 1233,
        lengthKm: 11.2,
        avgGradientPct: 7.3,
        isSummitFinish: true,
        lonLat: [7.029, 47.925],
      },
    ],
  },
  {
    number: 15,
    dateIso: '2026-07-19',
    dateLabel: 'Sun · Jul 19',
    startTown: 'Champagnole',
    finishTown: 'Plateau de Solaison',
    region: 'Jura → Haute-Savoie Alps',
    distanceKm: 183.9,
    type: 'mountain',
    elevationGainM: 4250,
    startAltitudeM: 540,
    finishAltitudeM: 1507,
    isSummitFinish: true,
    startTimeCest: '12:15',
    finishTimeCest: '17:25',
    headline: 'Jura Crossing to Hors-Catégorie Plateau de Solaison',
    summary:
      'Departing the Jura forests, the race storms into Haute-Savoie for a ferocious Alpine curtain-raiser atop the Plateau de Solaison—11.3 kilometers averaging 9.0%.',
    tacticalNote:
      'With Rest Day 2 waiting on Monday, yellow-jersey challengers will hold nothing back on Solaison’s unrelenting 9% final wall.',
    waypoints: [
      [5.909, 46.747],
      [5.980, 46.320],
      [6.396, 46.239],
      [6.426, 46.029],
    ],
    climbs: [
      {
        name: 'Col de la Croix de la Serra',
        category: '2',
        kmMarker: 68.0,
        altitudeM: 1049,
        lengthKm: 12.1,
        avgGradientPct: 4.3,
        lonLat: [5.802, 46.310],
      },
      {
        name: 'Col de Saxel',
        category: '2',
        kmMarker: 138.0,
        altitudeM: 944,
        lengthKm: 5.5,
        avgGradientPct: 6.4,
        lonLat: [6.396, 46.239],
      },
      {
        name: 'Plateau de Solaison',
        category: 'HC',
        kmMarker: 183.9,
        altitudeM: 1507,
        lengthKm: 11.3,
        avgGradientPct: 9.0,
        maxGradientPct: 14,
        isSummitFinish: true,
        lonLat: [6.426, 46.029],
      },
    ],
  },
  {
    number: 16,
    dateIso: '2026-07-21',
    dateLabel: 'Tue · Jul 21',
    startTown: 'Évian-les-Bains',
    finishTown: 'Thonon-les-Bains',
    region: 'Haute-Savoie · Lake Geneva',
    distanceKm: 26.1,
    type: 'itt',
    elevationGainM: 480,
    startAltitudeM: 375,
    finishAltitudeM: 425,
    isSummitFinish: false,
    startTimeCest: '13:05',
    finishTimeCest: '17:25',
    headline: 'Lake Geneva Individual Chrono & Côte de Larringes',
    summary:
      'Out of Rest Day 2, the lone Individual Time Trial traces the Chablais plateau above Lake Geneva, demanding a climb over Côte de Larringes before a rapid descent into Thonon.',
    tacticalNote:
      'Bike-choice dilemma: aero TT machines save seconds on the lakeside return, yet Larringes rewards lightweight rhythm.',
    waypoints: [
      [6.590, 46.402],
      [6.578, 46.365],
      [6.520, 46.345],
      [6.479, 46.371],
    ],
    climbs: [
      {
        name: 'Côte de Larringes',
        category: '3',
        kmMarker: 11.4,
        altitudeM: 765,
        lengthKm: 9.7,
        avgGradientPct: 4.3,
        lonLat: [6.578, 46.365],
      },
    ],
  },
  {
    number: 17,
    dateIso: '2026-07-22',
    dateLabel: 'Wed · Jul 22',
    startTown: 'Chambéry',
    finishTown: 'Voiron',
    region: 'Savoie → Isère',
    distanceKm: 174.7,
    type: 'hilly',
    elevationGainM: 2400,
    startAltitudeM: 270,
    finishAltitudeM: 290,
    isSummitFinish: false,
    startTimeCest: '13:05',
    finishTimeCest: '17:20',
    headline: 'Chartreuse Passages & Rolling Isère Ambush',
    summary:
      'Far harder than a sprint transition looks on paper: exiting Chambéry straight up the Chartreuse flanks before 100 km of rolling Chartreuse foothills into Voiron.',
    tacticalNote:
      'Deceptive terrain—an early 2,400 m vertical tally makes controlling a determined breakaway almost impossible.',
    waypoints: [
      [5.918, 45.565],
      [5.925, 45.463],
      [5.740, 45.440],
      [5.590, 45.367],
    ],
    climbs: [
      {
        name: 'Col du Granier',
        category: '1',
        kmMarker: 36.0,
        altitudeM: 1134,
        lengthKm: 9.7,
        avgGradientPct: 8.6,
        lonLat: [5.925, 45.463],
      },
      {
        name: 'Côte de Saint-Geoire',
        category: '3',
        kmMarker: 132.0,
        altitudeM: 585,
        lengthKm: 3.4,
        avgGradientPct: 5.9,
        lonLat: [5.634, 45.458],
      },
    ],
  },
  {
    number: 18,
    dateIso: '2026-07-23',
    dateLabel: 'Thu · Jul 23',
    startTown: 'Voiron',
    finishTown: 'Orcières-Merlette',
    region: 'Isère → Hautes-Alpes',
    distanceKm: 185.2,
    type: 'mountain',
    elevationGainM: 3900,
    startAltitudeM: 290,
    finishAltitudeM: 1825,
    isSummitFinish: true,
    startTimeCest: '12:20',
    finishTimeCest: '17:25',
    headline: 'Trièves Passes & Summit Finish at Orcières-Merlette',
    summary:
      'Opening the Alpine finale trilogy, the peloton ascends the scenic Col de Parquetout and steep Col du Noyer before climbing high above the Champsaur valley to Orcières-Merlette.',
    tacticalNote:
      'The 12% upper hairpins of Col du Noyer 30 km from the line serve as a springboard ahead of Friday and Saturday at Alpe d’Huez.',
    waypoints: [
      [5.590, 45.367],
      [5.790, 44.890],
      [5.984, 44.692],
      [6.326, 44.684],
    ],
    climbs: [
      {
        name: 'Col de Parquetout',
        category: '1',
        kmMarker: 116.0,
        altitudeM: 1382,
        lengthKm: 7.4,
        avgGradientPct: 8.2,
        lonLat: [5.868, 44.835],
      },
      {
        name: 'Col du Noyer',
        category: '1',
        kmMarker: 148.0,
        altitudeM: 1664,
        lengthKm: 7.5,
        avgGradientPct: 8.4,
        lonLat: [5.984, 44.692],
      },
      {
        name: 'Orcières-Merlette',
        category: '1',
        kmMarker: 185.2,
        altitudeM: 1825,
        lengthKm: 7.1,
        avgGradientPct: 6.7,
        isSummitFinish: true,
        lonLat: [6.326, 44.684],
      },
    ],
  },
  {
    number: 19,
    dateIso: '2026-07-24',
    dateLabel: 'Fri · Jul 24',
    startTown: 'Gap',
    finishTown: 'Alpe d’Huez',
    region: 'Hautes-Alpes → Oisans',
    distanceKm: 127.9,
    type: 'mountain',
    elevationGainM: 3600,
    startAltitudeM: 745,
    finishAltitudeM: 1850,
    isSummitFinish: true,
    startTimeCest: '13:30',
    finishTimeCest: '17:20',
    headline: 'Alpe d’Huez Act I — The Iconic 21 Hairpins',
    summary:
      'An explosive 128 km Alpine sprint from Gap via Col Bayard and Col d’Ornon sets up a classic head-to-head duel up the 21 mythic switchbacks of Alpe d’Huez.',
    tacticalNote:
      'Pure watts-per-kilogram theater: 13.8 km at 8.1%, starting at over 10% through La Garde before the roar of Dutch Corner.',
    waypoints: [
      [6.080, 44.559],
      [6.075, 44.615],
      [5.967, 45.009],
      [6.029, 45.056],
      [6.070, 45.092],
    ],
    climbs: [
      {
        name: 'Col Bayard',
        category: '2',
        kmMarker: 14.0,
        altitudeM: 1246,
        lengthKm: 6.8,
        avgGradientPct: 7.3,
        lonLat: [6.075, 44.615],
      },
      {
        name: 'Col d’Ornon',
        category: '2',
        kmMarker: 94.0,
        altitudeM: 1371,
        lengthKm: 11.2,
        avgGradientPct: 5.7,
        lonLat: [5.967, 45.009],
      },
      {
        name: 'Alpe d’Huez (21 Hairpins)',
        category: 'HC',
        kmMarker: 127.9,
        altitudeM: 1850,
        lengthKm: 13.8,
        avgGradientPct: 8.1,
        maxGradientPct: 13,
        isSummitFinish: true,
        lonLat: [6.070, 45.092],
      },
    ],
  },
  {
    number: 20,
    dateIso: '2026-07-25',
    dateLabel: 'Sat · Jul 25 · Queen Stage',
    startTown: 'Le Bourg-d’Oisans',
    finishTown: 'Alpe d’Huez',
    region: 'Oisans · Maurienne · High Alps',
    distanceKm: 171.0,
    type: 'mountain',
    elevationGainM: 5600,
    startAltitudeM: 720,
    finishAltitudeM: 1850,
    isSummitFinish: true,
    startTimeCest: '11:55',
    finishTimeCest: '17:25',
    headline: 'The Queen Stage — Croix de Fer, Galibier & Sarenne Finale',
    summary:
      '5,600 vertical meters in a single Alpine epic: Croix de Fer, Télégraphe, the 2,642 m Col du Galibier roof, and the wild Col de Sarenne backdoor into Alpe d’Huez.',
    tacticalNote:
      'Arguably the hardest penultimate stage in modern Tour history—altitude and fatigue above 2,000 meters decide the 2026 Maillot Jaune.',
    waypoints: [
      [6.029, 45.056],
      [6.204, 45.228],
      [6.445, 45.203],
      [6.408, 45.064],
      [6.144, 45.085],
      [6.070, 45.092],
    ],
    climbs: [
      {
        name: 'Col de la Croix de Fer',
        category: 'HC',
        kmMarker: 36.0,
        altitudeM: 2067,
        lengthKm: 29.0,
        avgGradientPct: 5.2,
        lonLat: [6.204, 45.228],
      },
      {
        name: 'Col du Télégraphe',
        category: '1',
        kmMarker: 86.0,
        altitudeM: 1566,
        lengthKm: 11.9,
        avgGradientPct: 7.1,
        lonLat: [6.445, 45.203],
      },
      {
        name: 'Col du Galibier (Souvenir Henri Desgrange)',
        category: 'HC',
        kmMarker: 112.0,
        altitudeM: 2642,
        lengthKm: 17.7,
        avgGradientPct: 6.9,
        lonLat: [6.408, 45.064],
      },
      {
        name: 'Col de Sarenne',
        category: '2',
        kmMarker: 155.0,
        altitudeM: 1999,
        lengthKm: 12.8,
        avgGradientPct: 7.5,
        lonLat: [6.144, 45.085],
      },
      {
        name: 'Alpe d’Huez (via Sarenne)',
        category: 'HC',
        kmMarker: 171.0,
        altitudeM: 1850,
        lengthKm: 5.5,
        avgGradientPct: 6.5,
        isSummitFinish: true,
        lonLat: [6.070, 45.092],
      },
    ],
  },
  {
    number: 21,
    dateIso: '2026-07-26',
    dateLabel: 'Sun · Jul 26 · Paris Finale',
    startTown: 'Thoiry',
    finishTown: 'Paris Champs-Élysées',
    region: 'Yvelines → Paris',
    distanceKm: 130.0,
    type: 'flat',
    elevationGainM: 1100,
    startAltitudeM: 155,
    finishAltitudeM: 42,
    isSummitFinish: false,
    startTimeCest: '16:10',
    finishTimeCest: '19:15',
    headline: 'Montmartre Cobbles & Grand Finale on the Champs-Élysées',
    summary:
      'Champagne processional out of Thoiry gives way to electric Parisian circuits featuring triple passes over the cobbled Côte de la Butte Montmartre before the sprint under the Arc de Triomphe.',
    tacticalNote:
      'Following the 2024 Olympic blueprint, Montmartre’s cobbles disrupt pure sprint trains and reward fearless classics specialists.',
    waypoints: [
      [1.794, 48.865],
      [2.120, 48.840],
      [2.343, 48.887],
      [2.308, 48.870],
    ],
    climbs: [
      {
        name: 'Côte de la Butte Montmartre (×3)',
        category: '4',
        kmMarker: 108.0,
        altitudeM: 130,
        lengthKm: 1.1,
        avgGradientPct: 5.9,
        lonLat: [2.343, 48.887],
      },
    ],
  },
];

const profileCache = new Map<number, ElevationPoint[]>();

/**
 * Generates a smooth, deterministic 56-point 2D elevation profile using
 * piecewise valley-to-summit interpolation anchored at the stage's true
 * start/finish altitudes and every categorized climb.
 */
export function buildElevationProfile(stage: Stage): ElevationPoint[] {
  const cached = profileCache.get(stage.number);
  if (cached) return cached;

  const samples = 56;
  const dist = stage.distanceKm;

  // Build sorted key anchor nodes: [km, altitude]
  const anchors: { km: number; alt: number; isPeak?: boolean }[] = [
    { km: 0, alt: stage.startAltitudeM },
  ];

  const sortedClimbs = [...stage.climbs].sort((a, b) => a.kmMarker - b.kmMarker);
  for (let cIdx = 0; cIdx < sortedClimbs.length; cIdx++) {
    const climb = sortedClimbs[cIdx];
    const baseEst = Math.max(
      18,
      Math.round(climb.altitudeM - climb.lengthKm * 10 * climb.avgGradientPct),
    );
    const footKm = Math.max(0.5, climb.kmMarker - climb.lengthKm);

    // Add climb foot valley anchor if there is room after previous anchor
    const prevAnchor = anchors[anchors.length - 1];
    if (footKm - prevAnchor.km > 2.5) {
      anchors.push({ km: footKm, alt: baseEst });
    }

    anchors.push({ km: climb.kmMarker, alt: climb.altitudeM, isPeak: true });

    // Add descent valley after non-summit climbs if space remains before next climb or finish
    const nextKm =
      cIdx < sortedClimbs.length - 1
        ? Math.max(climb.kmMarker + 1, sortedClimbs[cIdx + 1].kmMarker - sortedClimbs[cIdx + 1].lengthKm)
        : dist;

    if (!climb.isSummitFinish && nextKm - climb.kmMarker > 4.0) {
      const descKm = climb.kmMarker + Math.min((nextKm - climb.kmMarker) * 0.45, Math.max(4, climb.lengthKm * 0.85));
      const valleyAlt = Math.max(
        25,
        Math.round(
          Math.min(
            baseEst + 60,
            climb.altitudeM * 0.55 + stage.finishAltitudeM * 0.45,
          ),
        ),
      );
      anchors.push({ km: descKm, alt: valleyAlt });
    }
  }

  const lastAnchor = anchors[anchors.length - 1];
  if (Math.abs(lastAnchor.km - dist) > 0.6) {
    anchors.push({ km: dist, alt: stage.finishAltitudeM });
  } else {
    lastAnchor.km = dist;
    lastAnchor.alt = stage.finishAltitudeM;
  }

  const interpolateAnchor = (km: number): number => {
    if (km <= anchors[0].km) return anchors[0].alt;
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i];
      const b = anchors[i + 1];
      if (km >= a.km && km <= b.km) {
        const span = Math.max(0.01, b.km - a.km);
        const u = (km - a.km) / span;
        // Smoothstep S-curve for natural road grade transitions
        const s = u * u * (3 - 2 * u);
        return a.alt + (b.alt - a.alt) * s;
      }
    }
    return anchors[anchors.length - 1].alt;
  };

  const rawAlts: number[] = [];
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    const km = t * dist;
    let alt = interpolateAnchor(km);

    // Subtle organic road undulation only on flat/hilly stretches without climbs
    if (stage.climbs.length <= 1) {
      const waveAmp = stage.type === 'flat' ? 28 : stage.type === 'hilly' ? 75 : 18;
      const envelope = Math.sin(t * Math.PI);
      const ripple =
        Math.sin(t * Math.PI * 5 + stage.number) * 0.55 +
        Math.cos(t * Math.PI * 10 + stage.number * 1.7) * 0.3;
      alt += ripple * waveAmp * envelope;
    }

    rawAlts.push(Math.max(8, alt));
  }

  rawAlts[0] = stage.startAltitudeM;
  rawAlts[samples - 1] = stage.finishAltitudeM;

  const smoothed = rawAlts.map((val, idx) => {
    if (idx === 0 || idx === samples - 1) return val;
    return rawAlts[idx - 1] * 0.12 + val * 0.76 + rawAlts[idx + 1] * 0.12;
  });

  const points: ElevationPoint[] = smoothed.map((altitudeM, idx) => {
    const km = (idx / (samples - 1)) * dist;
    let gradientPct = 0;
    if (idx > 0) {
      const dKm = dist / (samples - 1);
      const dAlt = altitudeM - smoothed[idx - 1];
      gradientPct = Math.max(-13.5, Math.min(16.5, (dAlt / (dKm * 1000)) * 100));
    }
    return {
      km: Number(km.toFixed(1)),
      altitudeM: Math.round(altitudeM),
      gradientPct: Number(gradientPct.toFixed(1)),
    };
  });

  profileCache.set(stage.number, points);
  return points;
}

export function getStageTypeLabel(type: StageType): string {
  switch (type) {
    case 'mountain':
      return 'Mountain';
    case 'hilly':
      return 'Hilly';
    case 'flat':
      return 'Flat';
    case 'itt':
      return 'Time Trial';
    case 'ttt':
      return 'Team TT';
  }
}

export function getStageTypeAccent(type: StageType): {
  badgeBg: string;
  badgeText: string;
  dotColor: string;
} {
  switch (type) {
    case 'mountain':
      return {
        badgeBg: 'bg-[#D62828]/10 border-[#D62828]/30',
        badgeText: 'text-[#A81B1B]',
        dotColor: '#D62828',
      };
    case 'hilly':
      return {
        badgeBg: 'bg-[#FFD400]/30 border-[#8C6D00]/35',
        badgeText: 'text-[#5C4700]',
        dotColor: '#B88B00',
      };
    case 'flat':
      return {
        badgeBg: 'bg-[#1B7A43]/10 border-[#1B7A43]/30',
        badgeText: 'text-[#145D33]',
        dotColor: '#1B7A43',
      };
    case 'itt':
    case 'ttt':
      return {
        badgeBg: 'bg-[#1E4D8C]/10 border-[#1E4D8C]/30',
        badgeText: 'text-[#183E72]',
        dotColor: '#1E4D8C',
      };
  }
}

export function buildSparklineSvgPath(
  points: ElevationPoint[],
  width: number,
  height: number,
  maxRefAlt?: number,
): { linePath: string; areaPath: string } {
  if (points.length === 0) return { linePath: '', areaPath: '' };
  const alts = points.map((p) => p.altitudeM);
  const minAlt = Math.min(...alts, 0);
  const maxAlt = Math.max(maxRefAlt ?? 0, ...alts, 320);
  const span = Math.max(200, maxAlt - minAlt);

  const coords = points.map((p, idx) => {
    const x = (idx / (points.length - 1)) * width;
    const norm = (p.altitudeM - minAlt) / span;
    const y = height - 2 - norm * (height - 5);
    return [x, y] as const;
  });

  const linePath = coords
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L${width.toFixed(1)},${height.toFixed(1)} L0,${height.toFixed(1)} Z`;

  return { linePath, areaPath };
}
