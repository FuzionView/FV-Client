import { TICKET_VIEWER_LAYERS } from '@constants';
import { LayerStack, Report } from '@types';

/** Merges list of default layers with layers returned by report. Report will
 * only return layers that have data, so this makes sure to include empty layers
 * in output. */
export const mergeLayers = (summaryStats: Report['summary_stats']): LayerStack => {
  const newLayers = { ...TICKET_VIEWER_LAYERS };
  Object.entries(summaryStats ?? {}).forEach(([layerId, layer]) => {
    newLayers[layerId] = {
      ...newLayers[layerId],
      ...layer,
      // set default visibility to true for layers that are present in the report
      visible: true,
    };
  });
  return newLayers;
};
