import booleanIntersects from '@turf/boolean-intersects';
import circle from '@turf/circle';
import { MUMPFeature, TicketFeature } from '@types';
import { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import L from 'leaflet';

import { useTicketViewerStore } from '../../store/TicketViewerStore';
import { featurePopupToString } from '../FeaturePopup/FeaturePopup';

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

/** Some of these styles may be overridden by CSS depending on what basemap is
 * turned on */
export const DEFAULT_POINT_STYLE = {
  className: 'fv-feature fv-point',
  color: '#000',
  fillOpacity: 1,
  opacity: 1,
  radius: 12,
  weight: 2,
};

export const DEFAULT_LINE_STYLE = {
  className: 'fv-feature fv-line',
  weight: 6,
};

export const DEFAULT_POLYGON_STYLE = {
  className: 'fv-feature fv-polygon',
};

const getPopupMaxWidth = () => {
  if (document.body.clientWidth > 1200) {
    return 600;
  }
  return 300;
};

export const FEATURE_LAYER_STYLE = {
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
      return {
        ...DEFAULT_LINE_STYLE,
        color: color_hex || '#eeeeee',
      };
    }

    return {
      ...DEFAULT_POLYGON_STYLE,
      color: color_hex || '#eeeeee',
    };
  },
} as L.GeoJSONOptions;

export const DIG_LAYER_STYLE = {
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

export const FEATURE_BUFFER_LAYER_STYLE = {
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

export const getTicketLayer = (ticketGeom: TicketFeature) =>
  L.geoJSON(ticketGeom, {
    style: () => ({
      className: 'fv-feature fv-ticket',
      fill: false,
      interactive: false,
      name: 'ticket-layer',
      weight: 5,
    }),
  });

export const getTicketBufferLayer = (ticketBufferGeom: FeatureCollection<Polygon | MultiPolygon>) =>
  L.geoJSON(ticketBufferGeom, {
    style: () => ({
      className: 'fv-feature fv-buffer',
      dashArray: '5 10',
      fill: true,
      interactive: false,
      name: 'ticket-buffer-layer',
      weight: 3,
    }),
  });
