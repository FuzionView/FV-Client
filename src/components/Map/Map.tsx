import React from 'react';
import { AppContext } from '@context';
import {
  BasemapID,
  BasemapStack,
  BBox,
  LayerId,
  LayerStack,
  MUMPFeature,
  Report,
  TicketFeature,
} from '@types';
import { FeatureCollection, Polygon } from 'geojson';
import L from 'leaflet';
import { debounce } from 'lodash';
import proj4 from 'proj4';

import {
  getBufferLayer,
  getFeatureLayers,
  getFeaturesByFeatureClass,
  getTicketLayer,
  MINNESOTA_BBOX,
} from './utils';

import './Map.scss';

interface Props {
  layers: LayerStack;
  basemaps: BasemapStack;
  report: Report | null;
  features: [FeatureCollection, FeatureCollection, FeatureCollection] | null;
  ticketGeom: TicketFeature | null;
  bufferGeom: Polygon | null;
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
  basemaps: Record<BasemapID, L.Layer> = {
    aerial: L.tileLayer.wms(`http://localhost:5173/api/maps/demo/wms?`, {
      crs: L.CRS.EPSG4326,
      format: 'image/png',
      layers: 'mncomp',
      transparent: true,
    }),
    osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }),
  };
  featureLayers: Partial<Record<LayerId, L.GeoJSON>> = {};
  ticketLayer: L.GeoJSON | null = null;
  bufferLayer: L.GeoJSON | null = null;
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
      L.control
        .scale({
          position: 'bottomright',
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
      // WMS version of ticket + ticket boundary, commenting out for the moment
      // to test vector version
      // this.updateWMSLayer();
    }

    if (prevProps.features !== this.props.features) {
      this.createFeatureLayers();
    }

    // if the layers change, update which feature layers are visible in the map
    if (prevProps.layers !== this.props.layers) {
      this.updateFeatureLayerVisibility();
    }

    if (prevProps.ticketGeom !== this.props.ticketGeom) {
      this.createTicketLayer();
    }

    if (prevProps.bufferGeom !== this.props.bufferGeom) {
      this.createBufferLayer();
    }

    if (prevProps.basemaps !== this.props.basemaps) {
      if (!this.map) return;

      // remove old basemap
      const prevBasemap = Object.values(prevProps.basemaps).find((b) => b.visible === true);
      if (prevBasemap) {
        this.map?.removeLayer(this.basemaps[prevBasemap.id]);
      }

      // add new basemap
      const nextBasemap = Object.values(prevProps.basemaps).find((b) => b.visible === true);
      if (nextBasemap) {
        this.basemaps[nextBasemap.id].addTo(this.map);
      }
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
        layers: 'tickets',
        transparent: true,
      },
    );

    this.map.addLayer(this.wms);
  }

  updateBasemap() {
    if (!this.map) return;

    // remove all basemaps from map
    Object.values(this.basemaps).forEach((basemapLayer) => {
      this.map?.removeLayer(basemapLayer);
    });

    // re-add visible basemap
    const nextBasemap = Object.values(this.props.basemaps).find((b) => b.visible);
    if (nextBasemap) {
      this.basemaps[nextBasemap.id].addTo(this.map);
    }
  }

  createFeatureLayers = () => {
    if (!this.props.features) return;

    this.forEachFeatureLayer((_, layer) => this.map?.removeLayer(layer));

    // features are fetched by geometry type, we're going to separate them
    // based on their feature class
    const featuresByFeatureClass = getFeaturesByFeatureClass([
      ...this.props.features[0].features,
      ...this.props.features[1].features,
      ...this.props.features[2].features,
    ] as MUMPFeature[]);

    // Build Leaflet layers for each feature class
    this.featureLayers = getFeatureLayers(featuresByFeatureClass);

    this.updateFeatureLayerVisibility();
  };

  createTicketLayer = () => {
    if (this.ticketLayer) {
      this.map?.removeLayer(this.ticketLayer);
    }

    if (!this.props.ticketGeom) return;

    const ticketLayer = getTicketLayer(this.props.ticketGeom);

    this.map?.addLayer(ticketLayer);
  };

  createBufferLayer = () => {
    if (this.bufferLayer) {
      this.map?.removeLayer(this.bufferLayer);
    }

    if (!this.props.bufferGeom) return;

    const bufferLayer = getBufferLayer(this.props.bufferGeom);

    this.map?.addLayer(bufferLayer);
  };

  forEachFeatureLayer = (callback: (layerId: LayerId, layer: L.GeoJSON) => void) =>
    Object.entries(this.featureLayers).forEach(([layerId, layer]) =>
      callback(layerId as LayerId, layer),
    );

  updateFeatureLayerVisibility = () => {
    this.forEachFeatureLayer((layerId, layer) => {
      const visible = this.props.layers[layerId].visible;
      if (visible) {
        layer.addTo(this.map!);
      } else {
        this.map?.removeLayer(layer);
      }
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
