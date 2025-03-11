import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MINNESOTA_BBOX } from '@constants';
import { LeafletBBox } from '@types';

import { useDataProviderMapStore } from '../../store/DataProviderMapStore';
import { BaseMap } from '../BaseMap/BaseMap';

import { MASTER_LAYER, rebuildLayerGroup } from './layers';

const handleBboxChange = (map: L.Map | null, bbox: LeafletBBox | undefined) => {
  if (map && bbox) {
    map.fitBounds(bbox);
  }
};

export const DataProviderMap = () => {
  const [map, setMap] = useState<L.Map | null>(null);
  const { dataProviderId } = useParams();

  const layers = useDataProviderMapStore((state) => state.layers);
  const basemaps = useDataProviderMapStore((state) => state.basemaps);
  const setZoom = useDataProviderMapStore((state) => state.setZoom);

  const onMapReady = useCallback(
    (newMap: L.Map) => {
      setMap(newMap);
      newMap.on('zoomend', () => {
        const zoom = newMap.getZoom();
        if (zoom) {
          setZoom(zoom);
        }
      });
      if (dataProviderId) {
        rebuildLayerGroup(dataProviderId);
      }
      handleBboxChange(newMap, MINNESOTA_BBOX);
    },
    [dataProviderId],
  );

  useEffect(() => {
    if (dataProviderId) {
      rebuildLayerGroup(dataProviderId);
    }
  }, [layers, basemaps]);

  // On map ready, zoom to Minnesota
  useEffect(() => {
    if (map) {
      handleBboxChange(map, MINNESOTA_BBOX);
    }
  }, [map]);

  return <BaseMap mapId="data-provider-map" masterLayer={MASTER_LAYER} onMapReady={onMapReady} />;
};
