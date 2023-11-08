import { FeaturesByFeatureClass, MUMPFeature } from '@types';
import L from 'leaflet';

export const MINNESOTA_BBOX: [[number, number], [number, number]] = [
  [43.49926865177651, -97.23965108111081],
  [49.384686592055914, -89.4903653503535],
];

// export const createFeaturePopup = (feature: MUMPFeature) => `
//     <dl>
//       <dt>Dataset: </dt><dd>${feature.properties.dataset_name}</dd>
//       <dt>Feature Class: </dt><dd>${feature.properties.feature_class_name}</dd>
//       <dt>Material: </dt><dd>${feature.properties.material}</dd>
//       <dt>Owner: </dt><dd>${feature.properties.owner_name}</dd>
//       <dt>Status (OCC): </dt><dd>${feature.properties.status}</dd>
//       <dt>Ticket No: </dt><dd>${feature.properties.ticket_no}</dd>
//       <dt>Updated At: </dt><dd>${feature.properties.updated_at}</dd>
//     </dl>
//   `;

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

export const DEFAULT_POINT_STYLE = {
  color: '#000',
  fillOpacity: 0.8,
  opacity: 1,
  radius: 8,
  weight: 1,
};

/**
 * Takes features organized by feature class and turns them into leaflet layers
 * with appropriate styling
 * @param featuresByFeatureClass - an object where keys are feature class IDs
 * and values are an array of features corresponding to that feature class
 * @returns an object whose keys are feature class IDs and values are Leaflet
 * GeoJSON layers
 */
export const getFeatureLayers = (featuresByFeatureClass: FeaturesByFeatureClass) =>
  Object.entries(featuresByFeatureClass).reduce(
    (prev, featureClass) => {
      const [layerId, features] = featureClass;
      prev[layerId] = L.geoJSON(features, {
        onEachFeature: (feature, layer) =>
          layer.bindPopup(createFeaturePopup(feature), {
            maxWidth: 500,
          }),
        pointToLayer: (_, latlng) => L.circleMarker(latlng),
        style: (feature) => {
          if (!feature) return {};
          const { geometry, properties } = feature;
          const { color_hex } = properties;

          if (geometry.type === 'Point')
            return {
              ...DEFAULT_POINT_STYLE,
              fillColor: color_hex || '#eeeeee',
            };

          return {
            color: color_hex || '#eeeeee',
          };
        },
      });
      return prev;
    },
    {} as Record<string, L.GeoJSON>,
  );
