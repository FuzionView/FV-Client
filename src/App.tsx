import React from 'react';
import '@styles/main.scss';
import { MenuBar, Map } from '@components';
import { FacilityOperator, Layer, Report } from '@types';
import { AppContext, AppContextType, DEFAULT_CONTEXT_VALUE } from '@context';

import dummyReport from './dummyData/dummyReport.json';
import dummyFO from './dummyData/dummyFO.json';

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
  updateLayers() {
    if (this.state.report) {
    }
  }
  async fetchReport() {
    // For now just use a fake report
    const report = dummyReport as Report;
    const layers: Layer[] = Object.entries(report.summary_stats).map(([id, _]) => ({
      id,
      visible: true,
    }));
    this.setState({ report, layers });
  }
  async fetchFacilityOperators() {
    // For now just use a fake report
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
