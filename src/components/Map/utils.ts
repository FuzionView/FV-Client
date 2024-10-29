import { LayerId, MUMPFeature } from '@types';

import { LAYERS } from './layers';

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
