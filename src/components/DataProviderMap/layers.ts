import { getApiPrefix } from '@utils';

import '../../utils/betterWMS';

import L from 'leaflet';

import { useDataProviderMapStore } from '../../store/DataProviderMapStore';

const requestPrefix = getApiPrefix();

/** Master layer group that contains all map layers */
export const MASTER_LAYER = L.layerGroup();

export const BASEMAPS = {
  aerial: L.tileLayer.wms(`https://maps.sharedgeo.org/datasets/mn/mncomp_proxy.map?`, {
    crs: L.CRS.EPSG4326,
    format: 'image/png',
    layers: 'mncomp',
    maxZoom: 25,
    tileSize: 1024,
    transparent: true,
  }),
  osm: L.tileLayer.wms(`https://maps.sharedgeo.org/datasets/basemaps/osm-default.map?`, {
    crs: L.CRS.EPSG4326,
    format: 'image/png',
    layers: 'default',
    maxZoom: 25,
    tileSize: 1024,
    transparent: true,
  }),
};

export const getFeatureLayer = (dataProviderId: string) => {
  // @ts-expect-error - We use the "betterWms" extension of the TileLayer class.
  // This helps handle clicking on a feature and opening a popup.
  return L.tileLayer.betterWms(`${requestPrefix}/api/owners/${dataProviderId}/wms`, {
    crs: L.CRS.EPSG4326,
    format: 'image/png',
    // have tickets on by default
    layers: 'tickets',
    maxZoom: 25,
    styles: '',
    tileSize: 1024,
    transparent: true,
    version: '1.1.1',
  });
};

// TODO: pass data provider id to this function
export const getOrderedLayers = (dataProviderId: string) => {
  const { basemaps: BASEMAP_STATE, layers: LAYER_STATE } = useDataProviderMapStore.getState();

  // get visible basemap
  const newBasemap = Object.values(BASEMAP_STATE).find((b) => b.visible);
  const basemap = newBasemap ? BASEMAPS[newBasemap.id] : L.geoJson();

  // get feature layer + set layer param
  const featureLayer = getFeatureLayer(dataProviderId);
  const layers = Object.keys(LAYER_STATE)
    .filter((layerId) => LAYER_STATE[layerId].visible)
    .join(',');
  featureLayer.setParams({ layers });

  return [basemap, featureLayer];
};

/** Visually reorders layers according to `this.getOrderedLayers` without rebuilding the layer group */
export const reorderLayers = (dataProviderId: string) => {
  const orderedLayers = getOrderedLayers(dataProviderId);
  orderedLayers.forEach((l) => l.bringToFront());
};

export const rebuildLayerGroup = (dataProviderId: string) => {
  MASTER_LAYER.clearLayers();

  const orderedLayers = getOrderedLayers(dataProviderId);
  orderedLayers.forEach((layer) => MASTER_LAYER.addLayer(layer));

  // enforce layer ordering (since LayerGroup doesn't respect order)
  orderedLayers.forEach((l) => l.bringToFront());
};
