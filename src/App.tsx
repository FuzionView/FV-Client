import React from 'react';
import { Map, MenuBar } from '@components';
import { AppContext, AppContextType, DEFAULT_CONTEXT_VALUE } from '@context';
import { FacilityOperator, Layer, Report } from '@types';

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
      this.fetchReport();
      this.fetchFacilityOperators();
    }
  }
  onToggleLayer = (id: string) => {
    const layers = this.state.layers.map((layer) => {
      if (layer.id === id) {
        return {
          ...layer,
          visible: !layer.visible,
        };
      }
      return layer;
    });
    this.setState({ layers });
  };
  async fetchReport() {
    const response = await fetch(
      `http://localhost:5173/api/tickets/${this.state.ticketNumber}/report.json`,
    );
    const report = (await response.json()) as Report;
    const layers: Layer[] = Object.entries(report.summary_stats).map(([id]) => ({
      id,
      visible: true,
    }));
    console.log('report', report);
    this.setState({ layers, report });
  }
  async fetchFacilityOperators() {
    // For now just use a fake FO report until a service exists
    const facilityOperators = dummyFO as FacilityOperator[];
    this.setState({ facilityOperators });
  }
  render() {
    return (
      <AppContext.Provider value={this.state}>
        <div className="app-container">
          <MenuBar onToggleLayer={this.onToggleLayer} />
          <Map layers={this.state.layers} report={this.state.report} />
        </div>
      </AppContext.Provider>
    );
  }
}

export default App;
