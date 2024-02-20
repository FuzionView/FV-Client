import React from 'react';
import { useParams } from 'react-router-dom';
import { Map, MenuBar, Toast } from '@components';
import { AppContext, AppContextType, DEFAULT_CONTEXT_VALUE } from '@context';
// @ts-expect-error - we don't have types for this but it's fine
import { buffer } from '@turf/turf';
import type {
  BasemapID,
  FacilityOperator,
  LayerId,
  LayerStack,
  Message,
  Report,
  TicketFeature,
} from '@types';
import { mergeLayers, RequestCache } from '@utils';
import type { FeatureCollection } from 'geojson';
import { uniqueId } from 'lodash';

import dummyFO from './dummyData/dummyFO.json';

import '@styles/main.scss';

interface Props {
  ticketNumber: number | null;
}

class App extends React.Component<Props, AppContextType> {
  state: AppContextType = { ...DEFAULT_CONTEXT_VALUE };
  cache?: RequestCache;

  componentDidMount(): void {
    const { ticketNumber } = this.props;
    if (ticketNumber) {
      this.cache = new RequestCache(ticketNumber);
      this.setState({ ticketNumber });
    } else {
      this.addMessage({ content: 'No ticket number specified', intent: 'error', title: 'Error' });
    }
  }
  componentDidUpdate(_: Props, prevState: AppContextType) {
    if (this.state.ticketNumber === null) return;
    if (prevState.ticketNumber !== this.state.ticketNumber) {
      // get the report, if it exists then continue with next fetch requests
      this.fetchReport().then((report) => {
        if (report) {
          this.fetchFeatures(report);
          this.fetchTicketGeom(report);
          this.fetchFacilityOperators();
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
  async fetchReport() {
    try {
      const report = await this.cache?.fetchReport();

      if (!report || !report.summary_stats) {
        throw new Error('report_empty');
      }

      // Merge summary stat layers into default layers
      const layers: LayerStack = mergeLayers(report.summary_stats);

      this.setState({ layers, report });

      return report;
    } catch (e) {
      if (e instanceof Error && e.message === 'report_empty') {
        this.addMessage({ content: 'No Data', intent: 'warning', title: 'Warning' });
      } else {
        console.error('Could not fetch report - ', e);
        this.addMessage({ content: 'Could not fetch report', intent: 'error', title: 'Error' });
      }

      return null;
    }
  }
  // For now just use a fake FO report until a service exists
  async fetchFacilityOperators() {
    const facilityOperators = dummyFO as FacilityOperator[];
    this.setState({ facilityOperators });
  }
  async fetchFeatures(report: Report) {
    const rawBbox = report.map_bbox.replace(/BBOX=/g, '').split('%2C').map(Number);
    const bbox = [...rawBbox, 'EPSG:3857'].join(',');

    const BASE_OPTIONS = {
      bbox,
      outputFormat: 'application/json',
      request: 'GetFeature',
      service: 'WFS',
      srsname: 'EPSG:4326',
      version: '1.1.0',
    };

    const requests = ['ms:features_points', 'ms:features_polygons', 'ms:features_lines'].map(
      (typename) => {
        const options = {
          ...BASE_OPTIONS,
          typename,
        };
        return this.cache?.fetchWMSFeatures(options);
      },
    );

    const responses = await Promise.all(requests);
    const featureCollections = (await Promise.all(responses)) as [
      FeatureCollection,
      FeatureCollection,
      FeatureCollection,
    ];

    this.setState({ features: featureCollections });
  }
  async fetchTicketGeom(report: Report) {
    const rawBbox = report.map_bbox.replace(/BBOX=/g, '').split('%2C').map(Number);
    const bbox = [...rawBbox, 'EPSG:3857'].join(',');

    const options = {
      bbox,
      outputFormat: 'application/json',
      request: 'GetFeature',
      service: 'WFS',
      srsname: 'EPSG:4326',
      typename: 'ms:tickets-real',
      version: '1.1.0',
    };

    const ticketGeom = (await this.cache?.fetchWMSFeatures(options)) as TicketFeature;

    // TEMP: using turf to generate a buffer instead since the wkb is not converting properly
    const bufferGeom = buffer(ticketGeom, 100, { units: 'feet' });

    this.setState({ bufferGeom, ticketGeom });
  }
  render() {
    const currentBasemap = Object.values(this.state.basemaps).find((b) => b.visible);
    const className = ['app-container', `basemap-${currentBasemap?.id ?? 'none'}`].join(' ');
    return (
      <AppContext.Provider value={this.state}>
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
        </div>
      </AppContext.Provider>
    );
  }
}

const WithRouterParams = () => {
  // Updated, react-router based ticketNumber
  const { ticketNumber: newTicketNumber } = useParams();

  // Legacy, query-string-provided ticketNumber (uumpt.com/?ticketId=12345)
  const queryParams = new URLSearchParams(window.location.search);
  const legacyTicketNumber = queryParams.get('ticketNumber');

  let ticketNumber: number | null = null;

  if (newTicketNumber) {
    ticketNumber = Number(newTicketNumber);
  } else if (legacyTicketNumber) {
    ticketNumber = Number(legacyTicketNumber);
  }

  return <App ticketNumber={ticketNumber} />;
};

export default WithRouterParams;
