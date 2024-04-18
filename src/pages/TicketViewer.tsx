import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { AlertDialog, Map, MenuBar, ToastContainer } from '@components';
import { useTicketViewerStore } from '@store';
// @ts-expect-error - we don't have types for this but it's fine
import { buffer } from '@turf/turf';
import { LayerStack } from '@types';
import { mergeLayers } from '@utils';

import { useFetchFeatures, useFetchReport, useFetchTicketGeom } from '../api/hooks';

import './TicketViewer.scss';

export const TicketViewer = () => {
  const state = useTicketViewerStore();

  const { ticketNumber } = useParams();
  const { data: report, isError: reportError } = useFetchReport(ticketNumber);
  const { data: ticketGeom } = useFetchTicketGeom(ticketNumber, report);
  const { data: features } = useFetchFeatures(ticketNumber, report);

  useEffect(() => {
    if (ticketNumber) {
      state.setTicketNumber(ticketNumber);
    } else {
      state.addMessage({ content: 'No ticket number specified', intent: 'error', title: 'Error' });
    }
  }, [ticketNumber]);

  useEffect(() => {
    if (report) {
      if (report.summary_stats) {
        const layers: LayerStack = mergeLayers(report.summary_stats);
        state.setReport(report);
        state.setLayers(layers);
      } else {
        state.addMessage({ content: 'No Data', intent: 'warning', title: 'Warning' });
      }
    }
  }, [report]);

  useEffect(() => {
    if (reportError) {
      state.addMessage({ content: 'Could not fetch report', intent: 'error', title: 'Error' });
    }
  }, [reportError]);

  useEffect(() => {
    if (ticketGeom) {
      const bufferGeom = buffer(ticketGeom, 100, { units: 'feet' });
      state.setTicketGeom(ticketGeom);
      state.setBufferGeom(bufferGeom);
    }
  }, [ticketGeom]);

  useEffect(() => {
    if (features) {
      state.setFeatures(features);
    }
  }, [features]);

  const className = useMemo(() => {
    const currentBasemap = Object.values(state.basemaps).find((b) => b.visible);
    return ['app-container', `basemap-${currentBasemap?.id ?? 'none'}`].join(' ');
  }, [state.basemaps]);

  console.log(state);

  return (
    <div className={className}>
      <Map />
      <MenuBar />
      <ToastContainer />
      {state.alerts.map((alert) => (
        <AlertDialog key={alert.id} {...alert} />
      ))}
    </div>
  );
};
