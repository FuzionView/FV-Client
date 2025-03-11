import { useCallback, useEffect, useState } from 'react';
import { MINNESOTA_BBOX } from '@constants';
import { useTicketViewerStore } from '@store';
import { LeafletBBox } from '@types';
import L from 'leaflet';

import '../../packages/LeafletMeasure/src/leaflet.measure.js';

import { BaseMap } from '../BaseMap/BaseMap.js';

import { LocatorComponent, ZoomToTicketComponent } from './controls/index.js';
import { MASTER_LAYER } from './layers.js';
import {
  addMapControls,
  createFeatureLayers,
  createTicketBufferLayer,
  createTicketLayer,
  enableNearbyFeatures,
  getBboxOptsFromReport,
  rebuildLayerGroup,
  reorderLayers,
} from './utils.js';

import '../../packages/LeafletMeasure/src/leaflet.measure.css';
import './TicketViewerMap.scss';

const handleBboxChange = (map: L.Map | null, bbox: LeafletBBox | undefined) => {
  if (map && bbox) {
    map.fitBounds(bbox);
  }
};

export const TicketViewerMap = () => {
  const [map, setMap] = useState<L.Map | null>(null);

  const layers = useTicketViewerStore((state) => state.layers);
  const selectedFeature = useTicketViewerStore((state) => state.selectedFeature);
  const basemaps = useTicketViewerStore((state) => state.basemaps);
  const report = useTicketViewerStore((state) => state.report);
  const features = useTicketViewerStore((state) => state.features);
  const ticketGeom = useTicketViewerStore((state) => state.ticketGeom);
  const ticketBufferGeom = useTicketViewerStore((state) => state.ticketBufferGeom);
  const addMessage = useTicketViewerStore((state) => state.addMessage);
  const setZoom = useTicketViewerStore((state) => state.setZoom);

  const [mapBbox, setMapBbox] = useState<{
    epsg4326: LeafletBBox;
    epsg3857: LeafletBBox;
  } | null>(null);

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

  const onMapReady = useCallback(
    (newMap: L.Map) => {
      setMap(newMap);
      addMapControls(newMap);
      rebuildLayerGroup();
      enableNearbyFeatures(newMap);
      newMap.on('zoomend', () => {
        const zoom = newMap.getZoom();
        if (zoom) {
          setZoom(zoom);
        }
      });

      handleBboxChange(newMap, mapBbox?.epsg4326 ?? MINNESOTA_BBOX);
    },
    [mapBbox],
  );

  // When bounding box of report changes, zoom the map
  useEffect(() => {
    handleBboxChange(map, mapBbox?.epsg4326 ?? MINNESOTA_BBOX);
  }, [mapBbox, map]);

  // Update bounding box when report changes
  useEffect(() => {
    updateBBox();
  }, [report, updateBBox]);

  // When the report / features / layers, etc change, get an ordered list of the
  // layers we need to display and re-add them to the master layer group
  useEffect(() => {
    rebuildLayerGroup();
  }, [report, features, layers, ticketGeom, ticketBufferGeom, basemaps]);

  // When the features change, recreate the Leaflet layers to display them
  useEffect(() => {
    createFeatureLayers(features);
  }, [features]);

  // When the ticket geometry changes, make the leaflet ticket layer
  useEffect(() => {
    createTicketLayer(ticketGeom);
  }, [ticketGeom]);

  // When the ticket buffer geometry changes, make the leaflet ticket buffer layer
  useEffect(() => {
    createTicketBufferLayer(ticketBufferGeom);
  }, [ticketBufferGeom]);

  // When the user clicks on a feature, make sure the layers are in the correct order
  useEffect(() => {
    reorderLayers();
  }, [selectedFeature]);

  return (
    <BaseMap
      mapId="ticket-viewer-map"
      masterLayer={MASTER_LAYER}
      onMapReady={onMapReady}
      controls={
        <>
          <LocatorComponent map={map} addMessage={addMessage} />
          <ZoomToTicketComponent map={map} addMessage={addMessage} bbox={mapBbox?.epsg4326} />
        </>
      }
    />
  );
};
