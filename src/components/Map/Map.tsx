import { useCallback, useEffect, useRef, useState } from 'react';
import { useTicketViewerStore } from '@store';
import { LeafletBBox } from '@types';
import L from 'leaflet';
import { debounce } from 'lodash';

import '../../packages/LeafletMeasure/src/leaflet.measure.js';

import { LocatorComponent, ZoomToTicketComponent } from './controls';
import { MASTER_LAYER } from './layers.js';
import {
  addMapControls,
  createDigLayer,
  createFeatureBufferLayer,
  createFeatureLayers,
  createTicketBufferLayer,
  createTicketLayer,
  enableNearbyFeatures,
  getBboxOptsFromReport,
  MINNESOTA_BBOX,
  rebuildLayerGroup,
  reorderLayers,
} from './utils';

import '../../packages/LeafletMeasure/src/leaflet.measure.css';
import './Map.scss';

let map: L.Map | null = null;

export const Map = () => {
  const layers = useTicketViewerStore((state) => state.layers);
  const selectedFeature = useTicketViewerStore((state) => state.selectedFeature);
  const basemaps = useTicketViewerStore((state) => state.basemaps);
  const report = useTicketViewerStore((state) => state.report);
  const features = useTicketViewerStore((state) => state.features);
  const ticketGeom = useTicketViewerStore((state) => state.ticketGeom);
  const digLayerVisible = useTicketViewerStore((state) => state.digLayerVisible);
  const ticketBufferGeom = useTicketViewerStore((state) => state.ticketBufferGeom);
  const addMessage = useTicketViewerStore((state) => state.addMessage);
  const setZoom = useTicketViewerStore((state) => state.setZoom);

  const isMountedRef = useRef(false);

  // Starts with placeholder values that will get updated on render
  const [mapSize, setMapSize] = useState<{
    width: string;
    height: string;
  }>({ height: '500px', width: '500px' });

  const [mapBbox, setMapBbox] = useState<{
    epsg4326: LeafletBBox;
    epsg3857: LeafletBBox;
  } | null>(null);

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

  const updateBBox = useCallback(() => {
    if (!report) {
      setMapBbox(null);
    } else {
      const { epsg3857, epsg4326 } = getBboxOptsFromReport(report);

      if (epsg3857 && epsg4326) {
        setMapBbox({
          epsg3857,
          epsg4326,
        });
      } else {
        console.error('Could not get bbox from report');
      }
    }
  }, [setMapBbox, report]);

  // On component mount, create the map, add our master layer, and set the map
  // in state
  useEffect(() => {
    map = L.map('map', {
      layers: [MASTER_LAYER],
      zoomControl: false,
    });
    map.on('zoomend', () => {
      const zoom = map?.getZoom();
      if (zoom) {
        setZoom(zoom);
      }
    });
    resizeMap();
    addMapControls(map);
    updateBBox();
    rebuildLayerGroup();
    enableNearbyFeatures(map);

    // On component unmount, remove map
    return () => {
      map?.remove();
      map = null;
    };
  }, [resizeMap, setZoom, updateBBox]);

  const debouncedResize = useCallback(() => debounce(resizeMap, 500), [resizeMap]);

  // When bounding box of report changes, zoom the map
  useEffect(() => {
    if (isMountedRef.current) {
      if (!mapBbox) {
        map?.fitBounds(MINNESOTA_BBOX);
      } else {
        map?.fitBounds(mapBbox.epsg4326);
      }
    }
  }, [mapBbox]);

  // If mapStyle changes ()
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

  // Update bounding box when report changes
  useEffect(() => {
    updateBBox();
  }, [report, updateBBox]);

  // When the report / features / layers, etc change, get an ordered list of the
  // layers we need to display and re-add them to the master layer group
  useEffect(() => {
    rebuildLayerGroup();
  }, [report, features, layers, ticketGeom, ticketBufferGeom, basemaps, digLayerVisible]);

  // When the features change, make the Leaflet layers to display them (as well
  // as the dig layer)
  useEffect(() => {
    createFeatureLayers(features);
    createDigLayer(features);
  }, [features]);

  // When the ticket geometry changes, make the leaflet ticket layer
  useEffect(() => {
    createTicketLayer(ticketGeom);
  }, [ticketGeom]);

  // When the ticket buffer geometry changes, make the leaflet ticket buffer layer
  useEffect(() => {
    createTicketBufferLayer(ticketBufferGeom);
  }, [ticketBufferGeom]);

  // When the user clicks on a feature, make the buffer layers that appear
  // beneath the feature (accuracy, feature width)
  useEffect(() => {
    createFeatureBufferLayer(selectedFeature);
    reorderLayers();
  }, [selectedFeature]);

  return (
    <>
      <div className="map-wrapper">
        <div id="map" style={mapSize} role="main" />
      </div>
      <LocatorComponent map={map} addMessage={addMessage} />
      <ZoomToTicketComponent map={map} addMessage={addMessage} bbox={mapBbox?.epsg4326} />
    </>
  );
};
