import React from 'react';
import Leaflet from 'leaflet';

import './Map.scss';

import gravityMains from '../../assets/dummy_data/gravity_mains.json';
import manholes from '../../assets/dummy_data/manholes.json';

const DEFAULT_LINES_STYLE = {
  color: '#ff7800',
  weight: 5,
  opacity: 0.65,
};

interface Props {}

interface State {
  width: string;
  height: string;
}

export class Map<Props> extends React.Component<Props> {
  map: Leaflet.Map | null = null;
  layers: Record<string, L.GeoJSON | null> = {
    manholes: null,
    gravityMains: null,
  };
  state = {
    width: '500px',
    height: '500px',
  };

  handleWindowResize = () => {
    this.setState(
      {
        width: document.body.clientWidth,
        height: document.body.clientHeight - 50,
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

      this.layers.manholes = Leaflet.geoJSON(
        manholes as GeoJSON.GeoJsonObject,
        {
          pointToLayer: function (_, latlng) {
            return Leaflet.circleMarker(latlng, {
              radius: 4,
              fillColor: '#ff7800',
              color: '#000',
              weight: 1,
              opacity: 1,
              fillOpacity: 1,
            });
          },
        },
      ).addTo(this.map);

      this.layers.gravityMains = Leaflet.geoJSON(
        gravityMains as GeoJSON.GeoJsonObject,
        { style: DEFAULT_LINES_STYLE },
      ).addTo(this.map);
    }

    window.addEventListener('resize', this.handleWindowResize);
  }

  render() {
    return (
      <div
        id="map"
        style={{
          width: this.state.width,
          height: this.state.height,
        }}
      />
    );
  }
}
