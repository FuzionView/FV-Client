import booleanIntersects from '@turf/boolean-intersects';
import circle from '@turf/circle';
import { MUMPFeature } from '@types';
import { getApiPrefix } from '@utils';
import L from 'leaflet';

import { useTicketViewerStore } from '../../store/TicketViewerStore';
import { featurePopupToString } from '../FeaturePopup/FeaturePopup';

import { getPopupMaxWidth } from './utils';

/** Some of these styles may be overridden by CSS depending on what basemap is
 * turned on */
const DEFAULT_POINT_STYLE = {
  className: 'fv-feature fv-point',
  color: '#000',
  fillOpacity: 1,
  opacity: 1,
  radius: 12,
  weight: 2,
};

const DEFAULT_LINE_STYLE = {
  className: 'fv-feature fv-line',
  weight: 6,
};

const DEFAULT_POLYGON_STYLE = {
  className: 'fv-feature fv-polygon',
};

const FEATURE_LAYER_STYLE = {
  name: 'feature-layer',
  onEachFeature: (feature: MUMPFeature, layer: L.Path) => {
    // Create a placeholder popup (we'll modify the content in the onClick handler)
    layer.bindPopup('loading', { maxWidth: getPopupMaxWidth() });
    const popup = layer.getPopup() as L.Popup;

    // @ts-expect-error _mumpID is a property we're adding to make it easier to
    // find this layer later
    layer._mumpID = feature.properties.id;

    layer.on('popupopen', () => {
      // Leaflet doesn't allow dynamically updating classnames with builtin
      // methods, so modify SVG classlist directly
      // @ts-expect-error _path exists
      const svg = layer._path as SVGElement;
      svg.classList.add('popup-open');

      // persist which feature has been selected in the state so we can display
      // additional (accuracy, width) layers
      const { setSelectedFeature } = useTicketViewerStore.getState();
      setSelectedFeature(feature);
    });
    layer.on('popupclose', () => {
      // Leaflet doesn't allow dynamically updating classnames with builtin
      // methods, so modify SVG classlist directly
      // @ts-expect-error _path exists
      const svg = layer._path as SVGElement;
      svg.classList.remove('popup-open');

      const { removeSelectedFeature } = useTicketViewerStore.getState();
      removeSelectedFeature();
    });
    layer.on('click', (e) => {
      const latlng = e.latlng ?? e.target.getCenter?.() ?? e.target._latlng;

      // Try to get a list of nearby features since features can often be
      // stacked closely together. This will populate a list at the bottom of
      // the feature popup
      let intersections;
      if (latlng) {
        const { features } = useTicketViewerStore.getState();
        const buffer = circle([latlng.lng, latlng.lat], 0.005);
        intersections = features
          ?.map((fc) => fc.features)
          .flat()
          .filter(
            (f) => booleanIntersects(buffer, f) && f.properties?.id !== feature.properties.id,
          ) as MUMPFeature[];
      }

      const popupContent = featurePopupToString({
        feature,
        intersections,
      });
      popup.setContent(popupContent);

      // Make sure that when we open a popup on a layer, we bring that layer to
      // the front so it's visible
      layer.bringToFront();
    });
  },
  pointToLayer: (_, latlng) => L.circleMarker(latlng),
  style: (feature) => {
    if (!feature) return {};
    const { geometry, properties } = feature;
    const { color_hex } = properties;

    if (geometry.type === 'Point') {
      return {
        ...DEFAULT_POINT_STYLE,
        fillColor: color_hex || '#eeeeee',
      };
    }

    if (geometry.type === 'LineString' || geometry.type === 'MultiLineString') {
      const lineStyle: L.PathOptions = {
        ...DEFAULT_LINE_STYLE,
        color: color_hex || '#eeeeee',
      };

      if (feature.properties.status === 'abandoned') {
        lineStyle.dashArray = '3 10';
      }

      return lineStyle;
    }

    return {
      ...DEFAULT_POLYGON_STYLE,
      color: color_hex || '#eeeeee',
    };
  },
} as L.GeoJSONOptions;

const DIG_LAYER_STYLE = {
  name: 'dig-layer',
  style: (feature) => {
    if (!feature) return {};

    return {
      className: 'fv-feature fv-dig-polygon',
      interactive: false,
      weight: 0,
    };
  },
} as L.GeoJSONOptions;

const FEATURE_BUFFER_LAYER_STYLE = {
  name: 'feature-buffer-layer',
  style: (feature) => {
    if (!feature) return {};

    return {
      className: 'fv-feature fv-feature-buffer-polygon',
      interactive: false,
      weight: 0,
    };
  },
} as L.GeoJSONOptions;

const TICKET_LAYER_STYLE = {
  className: 'fv-feature fv-ticket',
  fill: false,
  interactive: false,
  name: 'ticket-layer',
  weight: 5,
};

const TICKET_BUFFER_STYLE = {
  className: 'fv-feature fv-buffer',
  dashArray: '5 10',
  fill: true,
  interactive: false,
  name: 'ticket-buffer-layer',
  weight: 3,
};

export const LAYERS = {
  basemaps: {
    aerial: L.tileLayer.wms(`${getApiPrefix()}/maps/demo/wms/wms_proxy.map?`, {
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
  },
  digLayer: L.geoJSON(undefined, DIG_LAYER_STYLE),

  featureBufferLayer: L.geoJSON(undefined, FEATURE_BUFFER_LAYER_STYLE),

  featureLayers: {
    comm_cable_conduit: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    electric: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    oil_gas_steam: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    potable_water: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    reclaimed_water: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    reference: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    sewers_drains: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    survey: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
  },

  ticketBufferLayer: L.geoJSON(undefined, TICKET_BUFFER_STYLE),

  ticketLayer: L.geoJSON(undefined, TICKET_LAYER_STYLE),
};

/** Master layer group that contains all map layers */
export const MASTER_LAYER = L.layerGroup();
