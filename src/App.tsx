import React from 'react';
import { Map, MenuBar } from '@components';
import { AppContext, AppContextType, DEFAULT_CONTEXT_VALUE } from '@context';
import type {
  BasemapID,
  FacilityOperator,
  LayerId,
  LayerStack,
  Report,
  TicketFeature,
} from '@types';
import { mergeLayers } from '@utils';

import { Buffer } from 'buffer';
// @ts-ignore - no types for this project
import { reproject } from 'reproject';
import wkx from 'wkx';
import type { FeatureCollection, Polygon } from 'geojson';

import dummyFO from './dummyData/dummyFO.json';

import '@styles/main.scss';

interface Props {}

class App extends React.Component<Props, AppContextType> {
  state: AppContextType = { ...DEFAULT_CONTEXT_VALUE };
  queryParams = new URLSearchParams(window.location.search);

  componentDidMount(): void {
    if (this.state.ticketNumber === null) {
      const queryParam = this.queryParams.get('ticketNumber');
      const ticketNumber = queryParam ? Number(queryParam) : null;
      this.setState({ ticketNumber });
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
  async fetchReport() {
    try {
      const response = await fetch(
        `http://localhost:5173/api/tickets/${this.state.ticketNumber}/report.json`,
      );
      const report = (await response.json()) as Report;

      if (!report || !report.summary_stats) {
        throw new Error('Report was empty');
      }

      // Merge summary stat layers into default layers
      const layers: LayerStack = mergeLayers(report.summary_stats);

      this.setState({ layers, report });

      return report;
    } catch (e) {
      console.error('Could not fetch report', e);

      return null;
    }
  }
  async fetchFacilityOperators() {
    // For now just use a fake FO report until a service exists
    const facilityOperators = dummyFO as FacilityOperator[];
    this.setState({ facilityOperators });
  }
  async fetchFeatures(report: Report) {
    const rawBbox = report.map_bbox.replace(/BBOX=/g, '').split('%2C').map(Number);
    const bbox = [...rawBbox, 'EPSG:3857'].join(',');

    const BASE_OPTIONS = {
      outputFormat: 'application/json',
      request: 'GetFeature',
      service: 'WFS',
      srsname: 'EPSG:4326',
      version: '1.1.0',
      bbox,
    };

    const requests = ['ms:features_points', 'ms:features_polygons', 'ms:features_lines'].map(
      (typename) => {
        const options = {
          ...BASE_OPTIONS,
          typename,
        };
        return fetch(
          `http://localhost:5173/api/tickets/${this.state.ticketNumber}/wms?${new URLSearchParams(
            options,
          )}`,
        );
      },
    );

    const responses = await Promise.all(requests);
    const featureCollections = (await Promise.all(responses.map((resp) => resp.json()))) as [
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
      version: '1.1.0',
      typename: 'ms:tickets-real',
    };

    const request = await fetch(
      `http://localhost:5173/api/tickets/${this.state.ticketNumber}/wms?${new URLSearchParams(
        options,
      )}`,
    );
    const ticketGeom = (await request.json()) as TicketFeature;

    // grab buffered ticket geom WKB from ticket feature and convert to a
    // geojson Polygon feature
    const bufferWKB = ticketGeom.features[0].properties.buffered_geom;
    const bufferBuffer = Buffer.from(bufferWKB, 'hex'); // a Buffer that holds a buffer :P
    const bufferGeom = wkx.Geometry.parse(bufferBuffer).toGeoJSON() as Polygon;
    const bufferGeom4326 = reproject(bufferGeom, 'EPSG:3857', 'EPSG:4326');

    // TODO: for some reason this is not reprojecting correctly, but once I get
    // it figured out add it to the app state
    console.log('EPSG:3857', bufferGeom);
    console.log('EPSG:4326', bufferGeom4326);

    this.setState({ ticketGeom });
  }
  render() {
    return (
      <AppContext.Provider value={this.state}>
        <div className="app-container">
          <Map
            layers={this.state.layers}
            basemaps={this.state.basemaps}
            report={this.state.report}
            features={this.state.features}
            ticketGeom={this.state.ticketGeom}
            bufferGeom={this.state.bufferGeom}
          />
          <MenuBar onToggleLayer={this.onToggleLayer} onToggleBasemap={this.onToggleBasemap} />
        </div>
      </AppContext.Provider>
    );
  }
}

export default App;
