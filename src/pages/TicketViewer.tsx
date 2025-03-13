import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { AlertDialog, TicketViewerMap, TicketViewerMenuBar, ToastContainer } from '@components';
import { TICKET_VIEWER_LAYERS } from '@constants';
import { useTicketViewerStore } from '@store';
import { buffer } from '@turf/turf';
import { LayerStack } from '@types';
import { mergeLayers } from '@utils';

import { useFetchFeatures, useFetchReport, useFetchTicketGeom } from '../api/hooks';

import './TicketViewer.scss';

export const TicketViewer = () => {
  const setTicketNumber = useTicketViewerStore((state) => state.setTicketNumber);
  const addMessage = useTicketViewerStore((state) => state.addMessage);
  const setReport = useTicketViewerStore((state) => state.setReport);
  const setLayers = useTicketViewerStore((state) => state.setLayers);
  const setTicketGeom = useTicketViewerStore((state) => state.setTicketGeom);
  const setTicketBufferGeom = useTicketViewerStore((state) => state.setTicketBufferGeom);
  const setFeatures = useTicketViewerStore((state) => state.setFeatures);
  const clearAll = useTicketViewerStore((state) => state.clearAll);
  const basemaps = useTicketViewerStore((state) => state.basemaps);
  const alerts = useTicketViewerStore((state) => state.alerts);
  const zoom = useTicketViewerStore((state) => state.zoom);

  const { ticketNumber } = useParams();
  const { data: report, isError: reportError } = useFetchReport(ticketNumber);
  const { data: ticketGeom } = useFetchTicketGeom(ticketNumber, report);
  const { data: features } = useFetchFeatures(ticketNumber, report);

  useEffect(() => {
    if (ticketNumber) {
      setTicketNumber(ticketNumber);
    } else {
      addMessage({ content: 'No ticket number specified', intent: 'error', title: 'Error' });
    }
  }, [addMessage, setTicketNumber, ticketNumber]);

  // After fetching the report, check the report. If it's the appropriate
  // format, set the report in zustand store.
  useEffect(() => {
    if (report) {
      if ('summary_stats' in report && !!report.summary_stats) {
        const layers: LayerStack = mergeLayers(report.summary_stats);
        setReport(report);
        setLayers(layers);
      } else if ('status' in report && report.status === 'error') {
        addMessage({
          content: 'Ticket number is invalid or expired.',
          intent: 'error',
          title: 'Invalid Ticket',
        });
      } else if ('map_bbox' in report && !!report.map_bbox) {
        // Use just default layers if summary_stats are empty / ticket does not have features
        const layers = { ...TICKET_VIEWER_LAYERS };
        setReport(report);
        setLayers(layers);
        addMessage({ content: 'This ticket has no features', intent: 'warning', title: 'Warning' });
      } else {
        addMessage({ content: 'Unknown ticket response', intent: 'warning', title: 'Warning' });
      }
    }
  }, [addMessage, setReport, setLayers, report]);

  useEffect(() => {
    if (reportError) {
      addMessage({ content: 'Could not fetch report', intent: 'error', title: 'Error' });
    }
  }, [reportError, addMessage]);

  useEffect(() => {
    if (ticketGeom) {
      const bufferGeom = buffer(ticketGeom, 100, { units: 'feet' });
      setTicketGeom(ticketGeom);
      setTicketBufferGeom(bufferGeom);
    }
  }, [ticketGeom, setTicketGeom, setTicketBufferGeom]);

  useEffect(() => {
    if (features) {
      setFeatures(features);
    }
  }, [features, setFeatures]);

  useEffect(
    () =>
      // clear state on unmount
      () =>
        clearAll(),
    [clearAll],
  );

  const className = useMemo(() => {
    const currentBasemap = Object.values(basemaps).find((b) => b.visible);
    return [
      'ticket-viewer-container',
      `basemap-${currentBasemap?.id ?? 'none'}`,
      `zoom-${zoom}`,
    ].join(' ');
  }, [basemaps, zoom]);

  return (
    <div className={className}>
      <TicketViewerMap />
      <TicketViewerMenuBar />
      <ToastContainer />
      {alerts.map((alert) => (
        <AlertDialog key={alert.id} {...alert} />
      ))}
    </div>
  );
};
