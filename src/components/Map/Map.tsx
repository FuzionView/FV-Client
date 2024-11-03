import { useCallback, useEffect, useState } from 'react';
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

  // Starts with placeholder values that will get updated on render
  const [mapStyle, setMapStyle] = useState<{
    width: string;
    height: string;
  }>({ height: '500px', width: '500px' });

  const [mapBbox, setMapBbox] = useState<{
    epsg4326: LeafletBBox;
    epsg3857: LeafletBBox;
  } | null>(null);

  const handleWindowResize = useCallback(() => {
    const mapWrapper = document.querySelector('.map-wrapper');

    setMapStyle({
      height: `${mapWrapper?.clientHeight}px`,
      width: `${mapWrapper?.clientWidth}px`,
    });
  }, []);

  const debouncedResize = useCallback(debounce(handleWindowResize, 500), [handleWindowResize]);

  const updateBBox = useCallback(() => {
    if (!report) {
      setMapBbox(null);
      map?.fitBounds(MINNESOTA_BBOX);
      return;
    }

    const { epsg3857, epsg4326 } = getBboxOptsFromReport(report);

    if (epsg3857 && epsg4326) {
      setMapBbox({
        epsg3857,
        epsg4326,
      });

      map?.fitBounds(epsg4326);
    }
  }, [setMapBbox]);

  useEffect(() => {
    if (map) map.invalidateSize();
  }, [mapStyle]);

  useEffect(() => {
    if (!map) {
      handleWindowResize();

      map = L.map('map', {
        zoomControl: false,
      });

      map.on('zoomend', () => {
        const zoom = map?.getZoom();
        if (zoom) {
          setZoom(zoom);
        }
      });

      MASTER_LAYER.addTo(map);

      addMapControls(map);
      updateBBox();
      rebuildLayerGroup();
      enableNearbyFeatures();
    }

    window.addEventListener('resize', debouncedResize);

    return () => {
      window.removeEventListener('resize', debouncedResize);
      map?.remove();
    };
  }, []);

  useEffect(() => {
    updateBBox();
  }, [report]);

  useEffect(() => {
    rebuildLayerGroup();
  }, [report, features, layers, ticketGeom, ticketBufferGeom, basemaps, digLayerVisible]);

  useEffect(() => {
    createFeatureLayers(features);
    createDigLayer(features);
  }, [features]);

  useEffect(() => {
    createTicketLayer(ticketGeom);
  }, [ticketGeom]);

  useEffect(() => {
    createTicketBufferLayer(ticketBufferGeom);
  }, [ticketBufferGeom]);

  useEffect(() => {
    createFeatureBufferLayer(selectedFeature);
    reorderLayers();
  }, [selectedFeature]);

  return (
    <>
      <div className="map-wrapper">
        <div id="map" style={mapStyle} role="main" />
      </div>
      <LocatorComponent map={map} addMessage={addMessage} />
      <ZoomToTicketComponent map={map} addMessage={addMessage} bbox={mapBbox?.epsg4326} />
    </>
  );
};
