import L, { LayerGroup } from 'leaflet';
import { debounce } from 'lodash';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import './BaseMap.scss';

interface Props {
  controls?: ReactNode;
  mapId: string;
  masterLayer: LayerGroup;
  onMapReady: (map: L.Map) => void;
}

let map: L.Map | null = null;

/**
 * Wraps a Leaflet map in a react-friendly way. Additionally,
 * - Creates a Leaflet map that fills the width of its container.
 * - Accepts a single layer group to add to the map (props.masterLayer)
 * - Passes a reference to the map in `onMapReady`.
 * - Accepts react map controls.
 */
export const BaseMap = ({ controls, mapId, masterLayer, onMapReady }: Props) => {
  const isMountedRef = useRef(false);
  const [mapSize, setMapSize] = useState<{
    height: string;
    width: string;
  }>({ height: '500px', width: '500px' });

  // Keep track of whether this component is mounted
  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const resizeMap = useCallback(() => {
    const mapWrapper = document.querySelector('.map-wrapper');

    setMapSize({
      height: `${mapWrapper?.clientHeight}px`,
      width: `${mapWrapper?.clientWidth}px`,
    });
  }, []);

  const debouncedResize = useCallback(() => debounce(resizeMap, 500), [resizeMap]);

  // If the map size changes, force a re-render
  useEffect(() => {
    if (map) map.invalidateSize();
  }, [mapSize]);

  // On component mount, listen for resize events
  useEffect(() => {
    window.addEventListener('resize', debouncedResize);

    return () => {
      window.removeEventListener('resize', debouncedResize);
    };
  }, [debouncedResize]);

  // On component mount, create the map, add our master layer, and fire onReady
  // callback. Also handle cleanup on unmount.
  useEffect(() => {
    if (!map) {
      map = L.map(mapId, {
        layers: [masterLayer],
        zoomControl: false,
      });
      resizeMap();
      onMapReady(map);
    }

    // On component unmount, remove map
    return () => {
      map?.remove();
      map = null;
    };
  }, [resizeMap]);

  return (
    <>
      <div className="map-wrapper">
        <div className="map" id={mapId} role="main" style={mapSize} />
      </div>
      {controls}
    </>
  );
};
