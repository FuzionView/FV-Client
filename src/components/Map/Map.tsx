import React from 'react';
import { AppContext } from '@context';
import { BBox, LayerStack, Report } from '@types';
import { FeatureCollection } from 'geojson';
import L from 'leaflet';
import { debounce } from 'lodash';
import proj4 from 'proj4';

import 'proj4leaflet';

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

const MINNESOTA_BBOX: [[number, number], [number, number]] = [
  [43.49926865177651, -97.23965108111081],
  [49.384686592055914, -89.4903653503535],
];

// TODO: type feature better
const createFeaturePopup = (feature: { properties: Record<string, string> }) => `
  <dl>
    <dt>Dataset: </dt><dd>${feature.properties.dataset_name}</dd>
    <dt>Feature Class: </dt><dd>${feature.properties.feature_class_name}</dd>
    <dt>Material: </dt><dd>${feature.properties.material}</dd>
    <dt>Owner: </dt><dd>${feature.properties.owner_name}</dd>
    <dt>Status: (OCC) </dt><dd>${feature.properties.status}</dd>
    <dt>Ticket No: </dt><dd>${feature.properties.ticket_no}</dd>
    <dt>Updated At: </dt><dd>${feature.properties.updated_at}</dd>
  </dl>
`;

export class Map extends React.Component<Props, State> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  map: L.Map | null = null;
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
  features: FeatureCollection[] | null = null;

  // map layers
  basemaps = {
    osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }),
  };
  featureLayers: Record<string, L.GeoJSON | null> = {
    lines: null,
    points: null,
    polygons: null,
  };

  wms: L.TileLayer | null = null;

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

      this.map = L.map('map');
      this.map.fitBounds(MINNESOTA_BBOX);
      this.basemaps.osm.addTo(this.map);
    }

    window.addEventListener('resize', this.debouncedResize);
  }

  componentDidUpdate(prevProps: Props) {
    // if the report changes, it means the ticket has updated - update the
    // bounding box and fetch new features
    if (prevProps.report !== this.props.report) {
      this.updateBBox();
      this.fetchFeatures().then((features) => {
        this.features = features;

        this.getWMSLayer();
        this.createFeatureLayers();
      });
    }

    // if the layers change, update which feature layers are visible in the map
    if (prevProps.layers !== this.props.layers) {
      // TODO
    }
  }

  updateBBox() {
    if (this.props.report === null) {
      this.bbox = {};
      return;
    }

    const { map_bbox } = this.props.report;

    const coordinates = map_bbox.replace(/BBOX=/g, '').split('%2C').map(Number);

    const bottomLeft = proj4('EPSG:3857', 'EPSG:4326', [coordinates[0], coordinates[1]]);
    const topRight = proj4('EPSG:3857', 'EPSG:4326', [coordinates[2], coordinates[3]]);

    this.bbox.epsg3857 = [
      [coordinates[0], coordinates[1]],
      [coordinates[2], coordinates[3]],
    ];
    // Save lat/lng since Leaflet expects it for `fitBounds`. Also, use lat,lng
    // order instead of x,y
    this.bbox.epsg4326 = [
      [bottomLeft[1], bottomLeft[0]],
      [topRight[1], topRight[0]],
    ];

    this.map?.fitBounds(this.bbox.epsg4326);
  }

  getWMSLayer() {
    if (!this.map) return;
    if (this.wms) this.map.removeLayer(this.wms);

    this.wms = L.tileLayer.wms(
      `https://uumpt.sharedgeo.net/tickets/${this.context.ticketNumber}/wms?`,
      {
        crs: L.CRS.EPSG4326,
        format: 'image/png',
        layers: ['tickets', 'reference'].join(','),
        transparent: true,
      },
    );

    this.map.addLayer(this.wms);
  }

  async fetchFeatures(): Promise<FeatureCollection[] | null> {
    if (!this.bbox.epsg3857) return Promise.resolve(null);

    const BASE_OPTIONS = {
      bbox: [...this.bbox.epsg3857, 'EPSG:3857'].join(','),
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
        return fetch(`http://localhost:5173/api/maps/uumpt.map?${new URLSearchParams(options)}`);
      },
    );

    const responses = await Promise.all(requests);
    const featureCollections = await Promise.all(responses.map((resp) => resp.json()));

    return featureCollections as FeatureCollection[];
  }

  // Maybe this should grab all points, lines, polygons and then separate them by feature type
  // then create a layer for each one keyed on ID
  createFeatureLayers() {
    if (!this.features || !this.map) return;

    // remove old layers
    if (this.featureLayers.points) this.map.removeLayer(this.featureLayers.points);
    if (this.featureLayers.lines) this.map.removeLayer(this.featureLayers.lines);
    if (this.featureLayers.polygons) this.map.removeLayer(this.featureLayers.polygons);

    const DEFAULT_POINT_STYLE = {
      color: '#000',
      fillOpacity: 0.8,
      opacity: 1,
      radius: 8,
      weight: 1,
    };

    this.featureLayers.points = L.geoJSON(this.features[0] as any, {
      pointToLayer: function (feature, latlng) {
        const marker = L.circleMarker(latlng, {
          ...DEFAULT_POINT_STYLE,
          fillColor: feature.properties.color_hex || '#eeeeee',
        }).bindPopup(createFeaturePopup(feature));
        return marker;
      },
    }).addTo(this.map);
    this.featureLayers.polygons = L.geoJSON(this.features[1] as any).addTo(this.map);
    this.featureLayers.lines = L.geoJSON(this.features[2] as any, {
      onEachFeature: (feature, layer) => {
        layer.bindPopup(createFeaturePopup(feature));
      },
      style: (feature) => ({
        color: feature?.properties.color_hex || '#000',
      }),
    }).addTo(this.map);
  }

  render() {
    return (
      <div className="map-wrapper">
        <div id="map" style={this.state.style} />
      </div>
    );
  }
}
