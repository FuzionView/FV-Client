import React from 'react';
import { AppContext } from '@context';
import { BBox, LayerStack, Report } from '@types';
import { FeatureCollection } from 'geojson';
import Leaflet from 'leaflet';
import { debounce } from 'lodash';
import proj4 from 'proj4';

import './Map.scss';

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
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  map: Leaflet.Map | null = null;
  state: State = {
    style: {
      // placeholder values that will get updated on render
      height: '500px',
      width: '500px',
    },
  };
  bbox: {
    epsg4326?: BBox;
    epsg3857?: BBox;
  } = {};
  features: FeatureCollection | null = null;

  // map layers
  basemaps = {
    osm: Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }),
  };
  featureLayers: Record<string, Leaflet.GeoJSON | null> = {
    lines: null,
    points: null,
    polygons: null,
  };

  // wms: L.TileLayer | null = null;

  handleWindowResize = () => {
    const mapWrapper = document.querySelector('.map-wrapper');

    this.setState(
      {
        style: {
          height: `${mapWrapper?.clientHeight}px`,
          width: `${mapWrapper?.clientWidth}px`,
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
      this.fetchFeatures().then((features) => {
        this.features = features;
        console.log('features', features);
        this.createFeatureLayers();
      });
    }

    // if the layers change, update which feature layers are visible in the map
    if (prevProps.layers !== this.props.layers) {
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

  /** @deprecated - old WMS function */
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
        crs: Leaflet.CRS.EPSG4326,
        format: 'image/png',
        layers: ['tickets', ...layers].join(','),
        transparent: true,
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
    const options = {
      bbox: [...this.bbox.epsg3857, 'EPSG:3857'].join(','),
      outputFormat: 'application/json',
      request: 'GetFeature',
      service: 'WFS',
      srsname: 'EPSG:3857',
      typename: 'ms:features_points',
      version: '1.1.0',
    };

    // TODO: get all types
    const response = await fetch(
      `http://localhost:5173/api/maps/uumpt.map?${new URLSearchParams(options)}`,
    );
    const json = await response.json();
    return json;
  }

  createFeatureLayers() {
    if (!this.features || !this.map) return;

    const geojsonMarkerOptions = {
      color: '#000',
      fillColor: '#ff7800',
      fillOpacity: 0.8,
      opacity: 1,
      radius: 8,
      weight: 1,
    };

    // TODO: go through all types
    this.featureLayers.points = Leaflet.geoJSON(this.features, {
      pointToLayer: function (_, latlng) {
        return Leaflet.circleMarker(latlng, geojsonMarkerOptions);
      },
    });
    this.featureLayers.points.addTo(this.map);
  }

  render() {
    return (
      <div className="map-wrapper">
        <div id="map" style={this.state.style} />
      </div>
    );
  }
}
