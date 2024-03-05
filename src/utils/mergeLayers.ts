import { LAYERS } from '@constants';
import { LayerId, LayerStack, Report } from '@types';

/** Merges list of default layers with layers returned by report. Report will
 * only return layers that have data, so this makes sure to include empty layers
 * in output. */
export const mergeLayers = (summaryStats: Report['summary_stats']): LayerStack => {
  const newLayers = { ...LAYERS };
  Object.entries(summaryStats).forEach(([layerId, layer]) => {
    newLayers[layerId as LayerId] = {
      ...newLayers[layerId as LayerId],
      ...layer,
      // set default visibility to true for layers that are present in the report
      visible: true,
    };
  });
  return newLayers;
};
