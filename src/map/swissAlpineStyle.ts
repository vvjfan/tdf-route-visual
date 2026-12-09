import type { StyleSpecification } from 'maplibre-gl';
import type mlcontour from 'maplibre-contour';

export type DemSourceInstance = InstanceType<typeof mlcontour.DemSource>;

/**
 * Builds a bespoke Editorial Swiss-Alpine Cartography MapLibre StyleSpecification
 * combining OpenFreeMap vector tiles, AWS Terrarium 3D DEM relief & hillshading,
 * and client-side WebWorker vector contour lines.
 */
export function buildSwissAlpineStyle(demSource: DemSourceInstance): StyleSpecification {
  return {
    version: 8,
    name: 'Tour de France Swiss-Alpine Cartography',
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      openmaptiles: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
      },
      terrainSource: {
        type: 'raster-dem',
        tiles: [demSource.sharedDemProtocolUrl],
        tileSize: 256,
        maxzoom: 11,
        encoding: 'terrarium',
      },
      hillshadeSource: {
        type: 'raster-dem',
        tiles: [demSource.sharedDemProtocolUrl],
        tileSize: 256,
        maxzoom: 11,
        encoding: 'terrarium',
      },
      contourSource: {
        type: 'vector',
        tiles: [
          demSource.contourProtocolUrl({
            multiplier: 1,
            overzoom: 0,
            thresholds: {
              8: [250, 1000],
              10: [100, 500],
              12: [50, 250],
            },
            elevationKey: 'ele',
            levelKey: 'level',
            contourLayer: 'contours',
          }),
        ],
        minzoom: 8,
        maxzoom: 12,
      },
    },
    terrain: {
      source: 'terrainSource',
      exaggeration: 1.5,
    },
    sky: {
      'sky-color': '#F2EFE9',
      'horizon-color': '#EFECE5',
      'fog-color': '#F2EFE9',
      'sky-horizon-blend': 0.55,
      'horizon-fog-blend': 0.65,
      'fog-ground-blend': 0.45,
    },
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: {
          'background-color': '#F2EFE9',
        },
      },
      {
        id: 'landcover-wood',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['==', ['get', 'class'], 'wood'],
        paint: {
          'fill-color': '#E8E3D8',
          'fill-opacity': 0.5,
        },
      },
      {
        id: 'landcover-ice',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['==', ['get', 'class'], 'ice'],
        paint: {
          'fill-color': '#FFFFFF',
          'fill-opacity': 0.78,
        },
      },
      {
        id: 'water',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'fill-color': '#DDD7CB',
        },
      },
      {
        id: 'water-outline',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'water',
        paint: {
          'line-color': 'rgba(17, 17, 16, 0.26)',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 0.6, 12, 1.2],
        },
      },
      {
        id: 'waterway-river',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'waterway',
        filter: ['in', ['get', 'class'], ['literal', ['river', 'canal']]],
        paint: {
          'line-color': '#858E94',
          'line-width': ['interpolate', ['linear'], ['zoom'], 5, 0.4, 12, 1.8],
          'line-opacity': 0.62,
        },
      },
      {
        id: 'hillshade',
        type: 'hillshade',
        source: 'hillshadeSource',
        paint: {
          'hillshade-exaggeration': 0.44,
          'hillshade-illumination-direction': 315,
          'hillshade-shadow-color': '#8B8478',
          'hillshade-highlight-color': '#FFFFFF',
          'hillshade-accent-color': '#A39B8E',
        },
      },
      {
        id: 'contours-minor',
        type: 'line',
        source: 'contourSource',
        'source-layer': 'contours',
        minzoom: 9.5,
        filter: ['==', ['get', 'level'], 0],
        paint: {
          'line-color': 'rgba(17, 17, 16, 0.13)',
          'line-width': 0.65,
        },
      },
      {
        id: 'contours-major',
        type: 'line',
        source: 'contourSource',
        'source-layer': 'contours',
        minzoom: 8,
        filter: ['>', ['get', 'level'], 0],
        paint: {
          'line-color': 'rgba(17, 17, 16, 0.30)',
          'line-width': 1.15,
        },
      },
      {
        id: 'contour-labels',
        type: 'symbol',
        source: 'contourSource',
        'source-layer': 'contours',
        minzoom: 10.5,
        filter: ['>', ['get', 'level'], 0],
        layout: {
          'symbol-placement': 'line',
          'text-field': ['concat', ['to-string', ['get', 'ele']], ' m'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 9.5,
          'text-max-angle': 25,
        },
        paint: {
          'text-color': '#5C5953',
          'text-halo-color': '#F2EFE9',
          'text-halo-width': 1.4,
        },
      },
      {
        id: 'roads-minor',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 10,
        filter: ['in', ['get', 'class'], ['literal', ['secondary', 'tertiary']]],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': 'rgba(17, 17, 16, 0.11)',
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.5, 14, 1.4],
        },
      },
      {
        id: 'roads-major',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        minzoom: 7.5,
        filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': 'rgba(17, 17, 16, 0.16)',
          'line-width': ['interpolate', ['linear'], ['zoom'], 7.5, 0.5, 13, 1.8],
        },
      },
      {
        id: 'boundary-country',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'boundary',
        filter: [
          'all',
          ['==', ['get', 'admin_level'], 2],
          ['==', ['get', 'maritime'], 0],
        ],
        paint: {
          'line-color': 'rgba(17, 17, 16, 0.34)',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 0.8, 10, 1.5],
          'line-dasharray': [4, 3],
        },
      },
      {
        id: 'place-peak',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'mountain_peak',
        minzoom: 9.5,
        filter: ['<=', ['coalesce', ['get', 'rank'], 10], 4],
        layout: {
          'text-field': [
            'case',
            ['has', 'ele'],
            [
              'concat',
              '▲ ',
              ['coalesce', ['get', 'name:latin'], ['get', 'name']],
              '\n',
              ['to-string', ['get', 'ele']],
              ' m',
            ],
            ['concat', '▲ ', ['coalesce', ['get', 'name:latin'], ['get', 'name']]],
          ],
          'text-font': ['Noto Sans Regular'],
          'text-size': 10,
          'text-anchor': 'center',
          'text-padding': 6,
        },
        paint: {
          'text-color': '#5C5953',
          'text-halo-color': '#F2EFE9',
          'text-halo-width': 1.5,
        },
      },
      {
        id: 'place-city',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 5,
        filter: [
          'all',
          ['in', ['get', 'class'], ['literal', ['city', 'town']]],
          ['<=', ['coalesce', ['get', 'rank'], 10], 5],
        ],
        layout: {
          'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 5, 9.5, 10, 12],
          'text-letter-spacing': 0.08,
          'text-transform': 'uppercase',
          'text-padding': 8,
        },
        paint: {
          'text-color': '#3A3833',
          'text-halo-color': '#F2EFE9',
          'text-halo-width': 1.8,
        },
      },
    ],
  };
}
