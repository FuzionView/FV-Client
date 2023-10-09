import React from 'react';
import '@styles/main.scss';
import { MenuBar, Map } from '@components';
import { Layer, Report } from '@types';
import { AppContext, AppContextType, DEFAULT_CONTEXT_VALUE } from './AppContext';

import dummyReport from './dummyReport.json';

interface Props {}

class App extends React.Component<Props, AppContextType> {
  state = { ...DEFAULT_CONTEXT_VALUE };
  queryParams = new URLSearchParams(window.location.search);

  componentDidMount(): void {
    if (this.state.ticketNumber === null) {
      const queryParam = this.queryParams.get('ticketNumber');
      const ticketNumber = queryParam ? Number(queryParam) : null;
      this.setState({ ticketNumber });
    }
  }
  componentDidUpdate(_: Props, prevState: AppContextType) {
    if (prevState.ticketNumber !== this.state.ticketNumber && this.state.ticketNumber !== null) {
      this.fetchReport();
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
    // const { ticketNumber } = this.state;
    // const response = await fetch(
    //   `https://uumpt.sharedgeo.net/tickets/${ticketNumber}/report.json`,
    // );
    // const report = await response.json();

    // For now just use a fake report
    const report = dummyReport as Report;
    const layers: Layer[] = Object.entries(report.summary_stats).map(([id, _]) => ({
      id,
      visible: true,
    }));
    this.setState({ report, layers });
  }
  render() {
    return (
      <AppContext.Provider value={this.state}>
        <div className="app-container">
          <MenuBar onToggleLayer={this.onToggleLayer} />
          <Map />
        </div>
      </AppContext.Provider>
    );
  }
}

export default App;
