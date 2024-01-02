import { MUMPFeature, TicketFeature } from '@types';
import { Polygon } from 'geojson';
import L from 'leaflet';

export const MINNESOTA_BBOX: [[number, number], [number, number]] = [
  [43.49926865177651, -97.23965108111081],
  [49.384686592055914, -89.4903653503535],
];

export const createFeaturePopup = (feature: MUMPFeature) => `
        <table>
            <tr><td>Dataset: </td><td>${feature.properties.dataset_name}</td></tr>
            <tr><td>Feature Class: </td><td>${feature.properties.feature_class_name}</td></tr>
            <tr><td>Material: </td><td>${feature.properties.material}</td></tr>
            <tr><td>Owner: </td><td>${feature.properties.owner_name}</td></tr>
            <tr><td>Status (OCC): </td><td>${feature.properties.status}</td></tr>
            <tr><td>Ticket No: </td><td>${feature.properties.ticket_no}</td></tr>
            <tr><td>Updated At: </td><td>${feature.properties.updated_at}</td></tr>
        </table>
    `;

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

/** Some of these styles will be overridden by CSS depending on what basemap is
 * turned on */
export const DEFAULT_POINT_STYLE = {
  className: 'fv-feature fv-point',
  color: '#000',
  fillOpacity: 1,
  opacity: 1,
  radius: 12,
  weight: 2,
};

/** Some of these styles will be overridden by CSS depending on what basemap is
 * turned on */
export const DEFAULT_LINE_STYLE = {
  className: 'fv-feature fv-line',
  weight: 5,
};

/** Some of these styles will be overridden by CSS depending on what basemap is
 * turned on */
export const DEFAULT_POLYGON_STYLE = {
  className: 'fv-feature fv-polygon',
};

export const FEATURE_LAYER_STYLE = {
  onEachFeature: (feature, layer: L.Path) => {
    layer.bindPopup(createFeaturePopup(feature), {
      maxWidth: 500,
    });
    layer.on('popupopen', () => {
      // Leaflet doesn't allow dynamically updating classnames with builtin
      // methods, so modify SVG claslist directly
      // @ts-expect-error _path exists
      const svg = layer._path as SVGElement;
      svg.classList.add('popup-open');
    });
    layer.on('popupclose', () => {
      // Leaflet doesn't allow dynamically updating classnames with builtin
      // methods, so modify SVG claslist directly
      // @ts-expect-error _path exists
      const svg = layer._path as SVGElement;
      svg.classList.remove('popup-open');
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

export const getTicketLayer = (ticketGeom: TicketFeature) =>
  L.geoJSON(ticketGeom, {
    style: () => ({
      className: 'fv-feature fv-ticket',
      fill: false,
      interactive: false,
      weight: 5,
    }),
  });

export const getBufferLayer = (bufferGeom: Polygon) =>
  L.geoJSON(bufferGeom, {
    style: () => ({
      className: 'fv-feature fv-buffer',
      dashArray: '5 10',
      fill: true,
      interactive: false,
      weight: 3,
    }),
  });
