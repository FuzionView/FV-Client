import React from 'react';
import Leaflet from 'leaflet';

import './Map.scss';
import { AppContext } from '../../AppContext';

interface Props {}

interface State {
  style: {
    width: string;
    height: string;
  };
}

export class Map extends React.Component<Props, State> {
  map: Leaflet.Map | null = null;
  state = {
    style: {
      width: '500px',
      height: '500px',
    },
  };
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  handleWindowResize = () => {
    const mapWrapper = document.querySelector('.map-wrapper');

    this.setState(
      {
        style: {
          width: `${mapWrapper?.clientWidth}px`,
          height: `${mapWrapper?.clientHeight}px`,
        },
      },
      () => {
        if (this.map) this.map.invalidateSize();
      },
    );
  };

  componentWillUnmount(): void {
    window.removeEventListener('resize', this.handleWindowResize);
  }

  componentDidMount() {
    if (!this.map) {
      this.handleWindowResize();

      this.map = Leaflet.map('map');

      this.map.setView([48.7861613, -122.4536192], 13);

      Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(this.map);
    }

    window.addEventListener('resize', this.handleWindowResize);
  }

  render() {
    return (
      <div className="map-wrapper">
        <div id="map" style={this.state.style} />
      </div>
    );
  }
}
