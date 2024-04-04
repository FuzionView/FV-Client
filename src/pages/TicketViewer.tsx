import React from 'react';
import { useParams } from 'react-router-dom';
import { AlertDialog, Map, MenuBar, Toast } from '@components';
// @ts-expect-error - we don't have types for this but it's fine
import { buffer } from '@turf/turf';
import type { Alert, BasemapID, LayerId, LayerStack, Message, Report } from '@types';
import {
  fetchLines,
  fetchPoints,
  fetchPolygons,
  fetchReport,
  fetchTicketGeom,
  mergeLayers,
  RequestCache,
} from '@utils';
import { uniqueId } from 'lodash';
import { v4 as uuid } from 'uuid';

import {
  DEFAULT_CONTEXT_VALUE,
  TicketViewerContext,
  TicketViewerContextType,
} from '../contexts/TicketViewerContext';

import './TicketViewer.scss';

// Num minutes * ms in one minute
const AUTH_TIMEOUT = 60 * (60 * 1000);

interface Props {
  ticketNumber: number | null;
}

class BaseTicketViewer extends React.Component<Props, TicketViewerContextType> {
  state: TicketViewerContextType = { ...DEFAULT_CONTEXT_VALUE };

  cache?: RequestCache;

  authTimeout: ReturnType<typeof setTimeout>;

  constructor(props: Props) {
    super(props);

    // TODO: update this per Jim's comment
    this.authTimeout = setTimeout(
      () =>
        this.addAlertDialog({
          description: 'Please refresh your browser to keep using the ticket viewer.',
          title: 'Timeout Warning',
        }),
      AUTH_TIMEOUT,
    );
  }

  componentDidMount(): void {
    const { ticketNumber } = this.props;
    if (ticketNumber) {
      this.cache = new RequestCache(ticketNumber);
      this.setState({ ticketNumber });
    } else {
      this.addMessage({ content: 'No ticket number specified', intent: 'error', title: 'Error' });
    }
  }

  componentDidUpdate(_: Props, prevState: TicketViewerContextType) {
    if (this.state.ticketNumber === null) return;
    if (prevState.ticketNumber !== this.state.ticketNumber) {
      // get the report, if it exists then continue with next fetch requests
      this.fetchReport().then((report) => {
        if (report) {
          this.fetchFeatures(report);
          this.fetchTicketGeom(report);
        }
      });
    }
  }

  onToggleLayer = (id: LayerId) => {
    const layers = {
      ...this.state.layers,
      [id]: {
        ...this.state.layers[id],
        visible: !this.state.layers[id].visible,
      },
    };
    this.setState({ layers });
  };

  onToggleBasemap = (id: string) => {
    const basemaps = {
      ...this.state.basemaps,
    };
    Object.keys(basemaps).forEach((basemapID) => {
      basemaps[basemapID as BasemapID].visible = false;
    });
    basemaps[id as BasemapID].visible = true;

    this.setState({ basemaps });
  };

  addMessage = (message: Omit<Message, 'id'>) => {
    const messageWithId = {
      ...message,
      id: uniqueId(),
    };
    const messages = [...this.state.messages, messageWithId];
    this.setState({ messages });
  };

  addAlertDialog = (alert: Omit<Alert, 'id'>) => {
    const alertWithId: Alert = {
      ...alert,
      id: uuid(),
    };
    const alerts = [...this.state.alerts, alertWithId];
    this.setState({ alerts });
  };

  async fetchReport() {
    if (!this.state.ticketNumber || !this.cache) return null;

    const report = await fetchReport(this.state.ticketNumber, this.cache);

    // Show some different error messages if report does not return, or if
    // summary_stats is null (we know ticket exists but we don't have data or
    // data is expired)
    if (!report) {
      this.addMessage({ content: 'Could not fetch report', intent: 'error', title: 'Error' });
    }
    if (report && !report.summary_stats) {
      this.addMessage({ content: 'No Data', intent: 'warning', title: 'Warning' });
      this.setState({ report });
    }
    if (report && report.summary_stats) {
      const layers: LayerStack = mergeLayers(report.summary_stats);
      this.setState({ layers, report });
      return report;
    }

    return null;
  }

  async fetchFeatures(report: Report) {
    if (!this.cache) return;

    const features = await Promise.all([
      fetchPoints(report, this.cache),
      fetchLines(report, this.cache),
      fetchPolygons(report, this.cache),
    ]);

    this.setState({ features });
  }

  async fetchTicketGeom(report: Report) {
    if (!this.cache) return;

    const ticketGeom = await fetchTicketGeom(report, this.cache);

    // TEMP: using turf to generate a buffer instead since the wkb is not converting properly
    const bufferGeom = buffer(ticketGeom, 100, { units: 'feet' });

    this.setState({ bufferGeom, ticketGeom });
  }

  render() {
    const currentBasemap = Object.values(this.state.basemaps).find((b) => b.visible);
    const className = ['app-container', `basemap-${currentBasemap?.id ?? 'none'}`].join(' ');
    return (
      <TicketViewerContext.Provider value={this.state}>
        <div className={className}>
          <Map
            layers={this.state.layers}
            basemaps={this.state.basemaps}
            report={this.state.report}
            features={this.state.features}
            ticketGeom={this.state.ticketGeom}
            bufferGeom={this.state.bufferGeom}
            addMessage={this.addMessage}
          />
          <MenuBar onToggleLayer={this.onToggleLayer} onToggleBasemap={this.onToggleBasemap} />
          <Toast messages={this.state.messages} />
          {this.state.alerts.map((alert) => (
            <AlertDialog key={alert.id} {...alert} />
          ))}
        </div>
      </TicketViewerContext.Provider>
    );
  }
}

export const TicketViewer = () => {
  // Get ticket number from router
  const { ticketNumber } = useParams();

  return <BaseTicketViewer ticketNumber={Number(ticketNumber)} />;
};
