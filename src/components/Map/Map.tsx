import React from 'react';
import Leaflet from 'leaflet';
import proj4 from 'proj4';
import { debounce } from 'lodash';

import './Map.scss';
import { AppContext } from '@context';
import { LayerStack, Report } from '@types';

interface Props {
  layers: LayerStack;
  report: Report | null;
}

interface State {
  style: {
    width: string;
    height: string;
  };
}

export class Map extends React.Component<Props, State> {
  map: Leaflet.Map | null = null;
  state: State = {
    style: {
      width: '500px',
      height: '500px',
    },
  };
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  basemaps = {
    osm: Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }),
  };

  wms: L.TileLayer | null = null;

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

  debouncedResize = debounce(this.handleWindowResize, 500);

  componentWillUnmount(): void {
    window.removeEventListener('resize', this.handleWindowResize);
  }

  componentDidMount() {
    if (!this.map) {
      this.handleWindowResize();

      this.map = Leaflet.map('map');
      this.map.setView([48.7861613, -122.4536192], 13);
      this.basemaps.osm.addTo(this.map);
    }

    window.addEventListener('resize', this.debouncedResize);
  }

  componentDidUpdate(prevProps: Props) {
    // if the report changes, update the bounding box
    if (prevProps.report !== this.props.report && this.props.report !== null) {
      const { map_bbox } = this.props.report;

      const coordinates = map_bbox.replace(/BBOX=/g, '').split('%2C').map(Number);

      const bottomLeft = proj4('EPSG:3857', 'EPSG:4326', [coordinates[0], coordinates[1]]) as [
        number,
        number,
      ];
      const topRight = proj4('EPSG:3857', 'EPSG:4326', [coordinates[2], coordinates[3]]) as [
        number,
        number,
      ];

      this.map?.fitBounds([
        // use lat,lng order instead of x,y
        [bottomLeft[1], bottomLeft[0]],
        [topRight[1], topRight[0]],
      ]);
    }
    // if the layers change, update which layers are visible in the map
    if (prevProps.layers !== this.props.layers) {
      if (!this.map) return;
      if (this.wms) this.map.removeLayer(this.wms);

      const layers = this.props.layers
        .map(({ id, visible }) => {
          if (visible) {
            return id;
          }
          return false;
        })
        .filter(Boolean);

      this.wms = Leaflet.tileLayer.wms(
        `https://uumpt.sharedgeo.net/tickets/${this.context.ticketNumber}/wms?`,
        {
          layers: ['tickets', ...layers].join(','),
          crs: Leaflet.CRS.EPSG4326,
          transparent: true,
          format: 'image/png',
        },
      );

      this.map.addLayer(this.wms);
    }
  }

  render() {
    return (
      <div className="map-wrapper">
        <div id="map" style={this.state.style} />
      </div>
    );
  }
}
