import { useTicketViewerStore } from '@store';
import { featureCollection } from '@turf/turf';
import { LayerId, LeafletBBox, MUMPFeature, Report, TicketFeature } from '@types';
import { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import L from 'leaflet';
import proj4 from 'proj4';

import { LocatorControl, ZoomToTicketControl } from './controls';
import { LAYERS, MASTER_LAYER } from './layers';

export const MINNESOTA_BBOX: [[number, number], [number, number]] = [
  [43.49926865177651, -97.23965108111081],
  [49.384686592055914, -89.4903653503535],
];

/**
 * Takes a list of features and organizes them by feature class
 */
export const getFeaturesByFeatureClass = (features: MUMPFeature[]): Record<string, MUMPFeature[]> =>
  features.reduce(
    (prev, feature) => {
      const { feature_class } = feature.properties;
      if (!prev[feature_class]) {
        prev[feature_class] = [feature];
      } else {
        prev[feature_class].push(feature);
      }
      return prev;
    },
    {} as Record<string, MUMPFeature[]>,
  );

export const getPopupMaxWidth = () => {
  if (document.body.clientWidth > 1200) {
    return 600;
  }
  return 300;
};

export const forEachFeatureLayer = (callback: (layerId: LayerId, layer: L.GeoJSON) => void) =>
  Object.entries(LAYERS.featureLayers).forEach(([layerId, layer]) => {
    if (layer) {
      callback(layerId as LayerId, layer);
    }
  });

export const getLayerWithFeatureId = (id: string | number) => {
  const featureId = Number(id);
  let matchingLayer: L.Layer;

  Object.values(LAYERS.featureLayers).forEach((layerGroup) => {
    layerGroup.eachLayer((layer) => {
      // @ts-expect-error _mumpID will be defined on layer add
      if (Number(layer._mumpID) === featureId) {
        matchingLayer = layer;
      }
    });
  });

  // @ts-expect-error this will be defined above
  if (!matchingLayer) {
    console.error('Could not find feature layer.');
    return;
  }

  return matchingLayer;
};

/** Used when user clicks "nearby feature" id within an existing popup */
export const openPopupForNearbyFeature = (featureId: number) => {
  const layer = getLayerWithFeatureId(featureId);
  layer?.fireEvent('click');
};

export const hoverNearbyFeature = (featureId: number) => {
  const layer = getLayerWithFeatureId(featureId);
  // @ts-expect-error bringToFront exists
  layer?.bringToFront();
};

export const addMapControls = (map: L.Map | null) => {
  if (!map) return;

  L.control
    .zoom({
      position: 'bottomleft',
    })
    .addTo(map);

  L.control
    .scale({
      position: 'bottomright',
    })
    .addTo(map);

  new LocatorControl({ position: 'bottomleft' }).addTo(map);

  new ZoomToTicketControl({ position: 'bottomleft' }).addTo(map);

  // @ts-expect-error .measure exists
  L.control.measure({ position: 'bottomleft' }).addTo(map);
};

/** Populates layers for all underground features we want to map */
export const createFeatureLayers = (features?: FeatureCollection[]) => {
  if (!features) return;

  // clear data from layer
  forEachFeatureLayer((_, layer) => layer.clearLayers());

  const allFeatures = [
    ...(features[0]?.features ?? []),
    ...(features[1]?.features ?? []),
    ...(features[2]?.features ?? []),
  ] as MUMPFeature[];

  // features are fetched by geometry type, we're going to separate them
  // based on their feature class
  const featuresByFeatureClass = getFeaturesByFeatureClass(allFeatures);

  // Add data to their respective layers
  Object.entries(featuresByFeatureClass).forEach(([layerId, features]) => {
    const fc = featureCollection(features) as FeatureCollection;
    LAYERS.featureLayers[layerId as LayerId].addData(fc);
  });
};

/** Clear and re-add the geometry of the submitted ticket to the ticket layer */
export const createTicketLayer = (ticketGeom?: TicketFeature) => {
  if (!ticketGeom) return;

  LAYERS.ticketLayer.clearLayers();
  LAYERS.ticketLayer.addData(ticketGeom);
};

/** Currently a 100-foot buffer around the ticket's boundary */
export const createTicketBufferLayer = (
  ticketBufferGeom?: FeatureCollection<Polygon | MultiPolygon>,
) => {
  if (!ticketBufferGeom) return;

  LAYERS.ticketBufferLayer.clearLayers();
  LAYERS.ticketBufferLayer.addData(ticketBufferGeom);
};

/** If a user clicks within a popup and the target element is a link for a
 * nearby feature, get the feature ID associated with that feature */
export const getNearbyFeatureId = (evt: MouseEvent) => {
  const { target } = evt;
  if (target instanceof HTMLElement && target.classList.contains('nearby-feature-button')) {
    return target.getAttribute('data-feature-id');
  }
  return null;
};

export const getBboxOptsFromReport = (report?: Report) => {
  if (!report) return {};

  const { map_bbox } = report;

  const coordinates = map_bbox.replace(/BBOX=/g, '').split('%2C').map(Number);

  const bottomLeft = proj4('EPSG:3857', 'EPSG:4326', [coordinates[0], coordinates[1]]);
  const topRight = proj4('EPSG:3857', 'EPSG:4326', [coordinates[2], coordinates[3]]);

  const epsg3857 = [
    [coordinates[0], coordinates[1]],
    [coordinates[2], coordinates[3]],
  ] as LeafletBBox;

  // Save lat/lng since Leaflet expects it for `fitBounds`. Also, use lat,lng
  // order instead of x,y
  const epsg4326 = [
    [bottomLeft[1], bottomLeft[0]],
    [topRight[1], topRight[0]],
  ] as LeafletBBox;

  return {
    epsg3857,
    epsg4326,
  };
};

/**
 * Using the app state, get all _visible_ map layers in the order they should be displayed
 *
 * **ORDER** (starting from the bottom-most layer)
 *  - Basemaps
 *  - Ticket buffer layer
 *  - Ticket layer
 *  - Feature layers
 *    - Polygons
 *    - Lines
 *    - Points
 */
export const getOrderedLayers = () => {
  const { basemaps: BASEMAP_STATE, layers: LAYER_STATE } = useTicketViewerStore.getState();

  // get visible basemap
  const newBasemap = Object.values(BASEMAP_STATE).find((b) => b.visible);
  const basemap = newBasemap ? LAYERS.basemaps[newBasemap.id] : L.geoJson();

  // get visible feature layers
  const featureLayers: L.GeoJSON[] = [];
  forEachFeatureLayer((layerId, layer) => {
    const visible = LAYER_STATE[layerId].visible;
    if (visible) {
      featureLayers.push(layer);
    }
  });

  return [basemap, LAYERS.ticketBufferLayer, LAYERS.ticketLayer, ...featureLayers];
};

/** Visually reorders layers according to `this.getOrderedLayers` without rebuilding the layer group */
export const reorderLayers = () => {
  const orderedLayers = getOrderedLayers();
  orderedLayers.forEach((l) => l.bringToFront());
};

/** Rebuilds the layer group that manages layer ordering then reorders layers */
export const rebuildLayerGroup = () => {
  MASTER_LAYER.clearLayers();

  const orderedLayers = getOrderedLayers();
  orderedLayers.forEach((layer) => MASTER_LAYER.addLayer(layer));

  // enforce layer ordering (since LayerGroup doesn't respect order)
  orderedLayers.forEach((l) => l.bringToFront());
};

/** Enables clicking on a "nearby feature" link in a feature popup.  */
export const enableNearbyFeatures = (map: L.Map | null) => {
  if (!map) return;

  map.on('popupopen', (e) => {
    // @ts-expect-error _contentNode does exist
    const node = e.popup._contentNode;
    node.addEventListener('click', (evt: MouseEvent) => {
      const featureId = getNearbyFeatureId(evt);
      if (featureId) openPopupForNearbyFeature(Number(featureId));
    });
    node.addEventListener('mouseover', (evt: MouseEvent) => {
      const featureId = getNearbyFeatureId(evt);
      if (featureId) hoverNearbyFeature(Number(featureId));
    });
    node.addEventListener('mouseout', (evt: MouseEvent) => {
      const featureId = getNearbyFeatureId(evt);
      if (featureId) reorderLayers();
    });
  });
};
