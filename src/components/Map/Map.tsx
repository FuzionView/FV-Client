import React from 'react';
import { AppContext } from '@context';
import { BBox, FeaturesByFeatureClass, LayerStack, MUMPFeature, Report } from '@types';
import { FeatureCollection } from 'geojson';
import L from 'leaflet';
import { debounce } from 'lodash';
import proj4 from 'proj4';

import { getFeatureLayers, getFeaturesByFeatureClass, MINNESOTA_BBOX } from './utils';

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

  // map layers
  basemaps = {
    osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }),
  };
  features: Promise<FeaturesByFeatureClass | null> = Promise.resolve(null);
  featureLayers: Record<string, L.GeoJSON> = {};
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

      this.map = L.map('map', {
        zoomControl: false,
      });
      L.control
        .zoom({
          position: 'bottomleft',
        })
        .addTo(this.map);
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
      this.features = this.fetchFeatures();
      this.updateWMSLayer();
    }

    // if the layers change, update which feature layers are visible in the map
    if (prevProps.layers !== this.props.layers) {
      this.updateFeatureLayerVisibility();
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

  updateWMSLayer() {
    if (!this.map) return;
    if (this.wms) this.map.removeLayer(this.wms);

    this.wms = L.tileLayer.wms(
      `https://uumpt.sharedgeo.net/tickets/${this.context.ticketNumber}/wms?`,
      {
        crs: L.CRS.EPSG4326,
        format: 'image/png',
        layers: ['tickets'].join(','),
        transparent: true,
      },
    );

    this.map.addLayer(this.wms);
  }

  /** TODO */
  async fetchTicketGeom() {
    if (!this.bbox.epsg3857) return Promise.resolve(null);

    const options = {
      bbox: [...this.bbox.epsg3857, 'EPSG:3857'].join(','),
      outputFormat: 'application/json',
      request: 'GetFeature',
      service: 'WFS',
      srsname: 'EPSG:4326',
      version: '1.1.0',
      typename: 'ms:tickets-real',
    };

    const request = fetch(
      `http://localhost:5173/api/maps/uumpt.map?${new URLSearchParams(options)}`,
    );
  }

  async fetchFeatures(): Promise<FeaturesByFeatureClass | null> {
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
    const featureCollections = (await Promise.all(responses.map((resp) => resp.json()))) as [
      FeatureCollection,
      FeatureCollection,
      FeatureCollection,
    ];

    // features are fetched by geometry type, we're going to separate them
    // based on their feature class
    const featuresByFeatureClass = getFeaturesByFeatureClass([
      ...featureCollections[0].features,
      ...featureCollections[1].features,
      ...featureCollections[2].features,
    ] as MUMPFeature[]);

    // Build Leaflet layers for each feature class
    this.featureLayers = getFeatureLayers(featuresByFeatureClass);

    return featuresByFeatureClass;
  }

  forEachFeatureLayer = (callback: (layerId: string, layer: L.GeoJSON) => void) =>
    Object.entries(this.featureLayers).forEach(([layerId, layer]) => callback(layerId, layer));

  updateFeatureLayerVisibility = () => {
    this.forEachFeatureLayer((_, layer) => this.map?.removeLayer(layer));

    // on first load make sure features are done fetching before trying to add /
    // remove layers
    this.features.then((features) => {
      if (!features || !this.map) return;

      // add only layers that are visible
      this.forEachFeatureLayer((layerId, layer) => {
        const visible = this.props.layers.find((l) => l.id === layerId)?.visible;
        if (visible) {
          layer.addTo(this.map!);
        }
      });
    });
  };

  render() {
    return (
      <div className="map-wrapper">
        <div id="map" style={this.state.style} />
      </div>
    );
  }
}
