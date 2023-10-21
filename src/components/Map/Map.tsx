import React from 'react';
import Leaflet from 'leaflet';
import proj4 from 'proj4';
import { debounce } from 'lodash';

import './Map.scss';
import { AppContext } from '@context';
import { BBox, LayerStack, Report } from '@types';

interface Props {
  layers: LayerStack;
  report: Report | null;
}

interface State {
  style: {
    width: string;
    height: string;
  };
  // eslint-disable-next-line  -- TODO: type this
  features: any;
}

export class Map extends React.Component<Props, State> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  map: Leaflet.Map | null = null;
  state: State = {
    style: {
      // placeholder values that will get updated on render
      width: '500px',
      height: '500px',
    },
    features: {},
  };
  basemaps = {
    osm: Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }),
  };
  bbox: {
    epsg4326?: BBox;
    epsg3857?: BBox;
  } = {};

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
    // if the report changes, update the bounding box and fetch WFS features
    if (prevProps.report !== this.props.report) {
      this.updateBBox();
      this.fetchFeatures().then((resp) => console.log('features', resp));
    }

    // if the layers change, update which WMS layers are visible in the map
    if (prevProps.layers !== this.props.layers) {
      // this.updateLayers();
    }
  }

  updateBBox() {
    if (this.props.report === null) {
      this.bbox = {};
      return;
    }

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

    this.bbox.epsg3857 = [
      [coordinates[0], coordinates[1]],
      [coordinates[2], coordinates[3]],
    ];
    // use lat,lng order instead of x,y
    this.bbox.epsg4326 = [
      [bottomLeft[1], bottomLeft[0]],
      [topRight[1], topRight[0]],
    ];

    console.log(this.bbox);
    this.map?.fitBounds(this.bbox.epsg4326);
  }

  updateLayers() {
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

  async fetchFeatures() {
    if (!this.bbox.epsg3857) return;
    // TODO: Get lines, polygons
    // ms:features_points
    // ms:features_polygons
    // ms:features_lines
    // set bbox to just be the bounding box of the report + maybe a small buffer?
    const options = {
      srsname: 'EPSG:3857',
      outputFormat: 'application/json',
      service: 'WFS',
      version: '1.1.0',
      request: 'GetFeature',
      typename: 'ms:features_points',
      bbox: [...this.bbox.epsg3857, 'EPSG:3857'].join(','),
    };

    const response = await fetch(
      `https://uumpt.sharedgeo.net/maps/uumpt.map?${new URLSearchParams(options)}`,
    );
    return response;
  }

  render() {
    return (
      <div className="map-wrapper">
        <div id="map" style={this.state.style} />
      </div>
    );
  }
}
