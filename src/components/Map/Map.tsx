import React from 'react';
import { useTicketViewerStore } from '@store';
import { featureCollection } from '@turf/helpers';
import {
  BasemapID,
  BasemapStack,
  LayerId,
  LayerStack,
  LeafletBBox,
  Message,
  MUMPFeature,
  Report,
  TicketFeature,
} from '@types';
import { getApiPrefix } from '@utils';
import { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import L from 'leaflet';
import { debounce } from 'lodash';
import proj4 from 'proj4';

import '../../packages/LeafletMeasure/src/leaflet.measure.js';

import {
  LocatorComponent,
  LocatorControl,
  ZoomToTicketComponent,
  ZoomToTicketControl,
} from './controls';
import {
  FEATURE_LAYER_STYLE,
  getBufferLayer,
  getFeaturesByFeatureClass,
  getTicketLayer,
  MINNESOTA_BBOX,
} from './utils';

import '../../packages/LeafletMeasure/src/leaflet.measure.css';
import './Map.scss';

interface Props {
  layers: LayerStack;
  basemaps: BasemapStack;
  report?: Report;
  features?: FeatureCollection[];
  ticketGeom?: TicketFeature;
  bufferGeom?: FeatureCollection<Polygon | MultiPolygon>;
  addMessage: (message: Omit<Message, 'id'>) => void;
}

interface State {
  style: {
    width: string;
    height: string;
  };
  bbox?: {
    epsg4326?: LeafletBBox;
    epsg3857?: LeafletBBox;
  };
}

/** If a user clicks within a popup and the target element is a link for a
 * nearby feature, get the feature ID associated with that feature */
const getNearbyFeatureId = (evt: MouseEvent) => {
  const { target } = evt;
  if (target instanceof HTMLElement && target.classList.contains('nearby-feature-button')) {
    return target.getAttribute('data-feature-id');
  }
  return null;
};

class MapBase extends React.Component<Props, State> {
  map: L.Map | null = null;

  state: State = {
    bbox: undefined,
    style: {
      // placeholder values that will get updated on render
      height: '500px',
      width: '500px',
    },
  };

  // map layers
  basemaps: Record<BasemapID, L.Layer> = {
    aerial: L.tileLayer.wms(`${getApiPrefix()}/maps/demo/wms/wms_proxy.map?`, {
      crs: L.CRS.EPSG4326,
      format: 'image/png',
      layers: 'mncomp',
      maxZoom: 25,
      tileSize: 1024,
      transparent: true,
    }),
    osm: L.tileLayer.wms(`https://maps.sharedgeo.org/datasets/basemaps/osm-default.map?`, {
      crs: L.CRS.EPSG4326,
      format: 'image/png',
      layers: 'default',
      maxZoom: 25,
      tileSize: 1024,
      transparent: true,
    }),
    // fallback for when the SharedGeo osm tiles are not loading
    // osm: tileLayerOffline('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    //   attribution:
    //     '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    //   maxZoom: 19,
    // }),
  };

  featureLayers: Record<LayerId, L.GeoJSON> = {
    comm_cable_conduit: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    electric: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    oil_gas_steam: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    potable_water: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    reclaimed_water: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    reference: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    sewers_drains: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
    survey: L.geoJSON(undefined, FEATURE_LAYER_STYLE),
  };

  ticketLayer: L.GeoJSON = L.geoJSON(undefined, FEATURE_LAYER_STYLE);

  bufferLayer: L.GeoJSON = L.geoJSON(undefined, FEATURE_LAYER_STYLE);

  /** Master layer control */
  layerControl = L.layerGroup();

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

      this.addMapControls();
      this.updateBBox();
      this.rebuildLayerGroup();
      this.enableNearbyFeatures();
    }

    window.addEventListener('resize', this.debouncedResize);
  }

  /** Enables clicking on a nearby feature link in a feature popup.  */
  enableNearbyFeatures = () => {
    if (!this.map) return;

    this.map.on('popupopen', (e) => {
      // @ts-expect-error _contentNode does exist
      const node = e.popup._contentNode;
      node.addEventListener('click', (evt: MouseEvent) => {
        const featureId = getNearbyFeatureId(evt);
        if (featureId) this.openPopupForNearbyFeature(Number(featureId));
      });
      node.addEventListener('mouseover', (evt: MouseEvent) => {
        const featureId = getNearbyFeatureId(evt);
        if (featureId) this.hoverNearbyFeature(Number(featureId));
      });
      node.addEventListener('mouseout', (evt: MouseEvent) => {
        const featureId = getNearbyFeatureId(evt);
        if (featureId) this.blurNearbyFeature(Number(featureId));
      });
    });
  };

  addMapControls() {
    if (!this.map) return;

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

    new LocatorControl({ position: 'bottomleft' }).addTo(this.map);

    new ZoomToTicketControl({ position: 'bottomleft' }).addTo(this.map);

    // @ts-expect-error .measure exists
    L.control.measure({ position: 'bottomleft' }).addTo(this.map);
  }

  componentDidUpdate(prevProps: Props) {
    // if the report changes, it means the ticket has updated - update the
    // bounding box and fetch new features
    if (prevProps.report !== this.props.report) {
      this.updateBBox();
    }

    if (prevProps.features !== this.props.features) {
      this.createFeatureLayers();
    }

    if (prevProps.layers !== this.props.layers) {
      this.rebuildLayerGroup();
    }

    if (prevProps.ticketGeom !== this.props.ticketGeom) {
      this.createTicketLayer();
    }

    if (prevProps.bufferGeom !== this.props.bufferGeom) {
      this.createBufferLayer();
    }

    if (prevProps.basemaps !== this.props.basemaps) {
      this.rebuildLayerGroup();
    }
  }

  updateBBox() {
    if (!this.props.report) {
      this.setState({ bbox: undefined });
      this.map?.fitBounds(MINNESOTA_BBOX);
      return;
    }

    const { map_bbox } = this.props.report;

    const coordinates = map_bbox.replace(/BBOX=/g, '').split('%2C').map(Number);

    const bottomLeft = proj4('EPSG:3857', 'EPSG:4326', [coordinates[0], coordinates[1]]);
    const topRight = proj4('EPSG:3857', 'EPSG:4326', [coordinates[2], coordinates[3]]);

    const epsg3857 = [
      [coordinates[0], coordinates[1]],
      [coordinates[2], coordinates[3]],
    ] as LeafletBBox;

    // Save lat/lng since Leaflet expects it for `fitBounds`. Also, use lat,lng
    // order instead of x,y
    const epsg4326 = [
      [bottomLeft[1], bottomLeft[0]],
      [topRight[1], topRight[0]],
    ] as LeafletBBox;

    this.setState({
      bbox: {
        epsg3857,
        epsg4326,
      },
    });

    this.map?.fitBounds(epsg4326);
  }

  updateBasemap() {
    if (!this.map) return;

    this.rebuildLayerGroup();
  }

  createFeatureLayers = () => {
    if (!this.props.features) return;

    // clear data from layer
    this.forEachFeatureLayer((_, layer) => layer.clearLayers());

    // features are fetched by geometry type, we're going to separate them
    // based on their feature class
    const featuresByFeatureClass = getFeaturesByFeatureClass([
      ...(this.props.features[0]?.features ?? []),
      ...(this.props.features[1]?.features ?? []),
      ...(this.props.features[2]?.features ?? []),
    ] as MUMPFeature[]);

    // Add data to their respective layers
    Object.entries(featuresByFeatureClass).forEach(([layerId, features]) => {
      const fc = featureCollection(features) as FeatureCollection;
      this.featureLayers[layerId as LayerId].addData(fc);
    });

    this.rebuildLayerGroup();
  };

  createTicketLayer = () => {
    if (!this.props.ticketGeom) return;

    this.ticketLayer = getTicketLayer(this.props.ticketGeom);

    this.rebuildLayerGroup();
  };

  createBufferLayer = () => {
    if (!this.props.bufferGeom) return;

    this.bufferLayer = getBufferLayer(this.props.bufferGeom);

    this.rebuildLayerGroup();
  };

  forEachFeatureLayer = (callback: (layerId: LayerId, layer: L.GeoJSON) => void) =>
    Object.entries(this.featureLayers).forEach(([layerId, layer]) => {
      if (layer) {
        callback(layerId as LayerId, layer);
      }
    });

  /** Rebuilds the layer group that manages layer ordering and visibility */
  rebuildLayerGroup = () => {
    if (!this.map) return;

    this.map.removeLayer(this.layerControl);

    // get visible basemap
    const newBasemap = Object.values(this.props.basemaps).find((b) => b.visible);
    const basemap = newBasemap ? this.basemaps[newBasemap.id] : L.geoJson();

    // get visible feature layers
    const featureLayers: L.GeoJSON[] = [];
    this.forEachFeatureLayer((layerId, layer) => {
      const visible = this.props.layers[layerId].visible;
      if (visible) {
        featureLayers.push(layer);
      }
    });

    const orderedLayers = [basemap, this.bufferLayer, this.ticketLayer, ...featureLayers];

    // Add all layers to layer group
    this.layerControl = L.layerGroup(orderedLayers);
    this.layerControl.addTo(this.map);

    // enforce layer ordering (since LayerGroup doesn't respect order)
    // @ts-expect-error bringToFront does exist on Layer
    orderedLayers.forEach((l) => l.bringToFront());
  };

  getLayerWithFeatureId = (id: string | number) => {
    const featureId = Number(id);
    let matchingLayer: L.Layer;

    Object.values(this.featureLayers).forEach((layerGroup) => {
      layerGroup.eachLayer((layer) => {
        // @ts-expect-error _mumpID will be defined on layer add
        if (Number(layer._mumpID) === featureId) {
          matchingLayer = layer;
        }
      });
    });

    // @ts-expect-error this will be defined above
    if (!matchingLayer) {
      console.error('Could not find feature layer.');
      return;
    }

    return matchingLayer;
  };

  /** only used when user clicks "nearby feature" id within an existing popup */
  openPopupForNearbyFeature = (featureId: number) => {
    const layer = this.getLayerWithFeatureId(featureId);
    layer?.fireEvent('click');
  };

  hoverNearbyFeature = (featureId: number) => {
    const layer = this.getLayerWithFeatureId(featureId);
    // @ts-expect-error bringToFront exists
    layer?.bringToFront();
  };

  blurNearbyFeature = (featureId: number) => {
    const layer = this.getLayerWithFeatureId(featureId);
    // @ts-expect-error bringToFront exists
    layer?.bringToBack();
  };

  render() {
    return (
      <>
        <div className="map-wrapper">
          <div id="map" style={this.state.style} role="main" />
        </div>
        <LocatorComponent map={this.map} addMessage={this.props.addMessage} />
        <ZoomToTicketComponent
          map={this.map}
          addMessage={this.props.addMessage}
          bbox={this.state.bbox?.epsg4326}
        />
      </>
    );
  }
}

export const Map = () => {
  const layers = useTicketViewerStore((state) => state.layers);
  const basemaps = useTicketViewerStore((state) => state.basemaps);
  const report = useTicketViewerStore((state) => state.report);
  const features = useTicketViewerStore((state) => state.features);
  const ticketGeom = useTicketViewerStore((state) => state.ticketGeom);
  const bufferGeom = useTicketViewerStore((state) => state.bufferGeom);
  const addMessage = useTicketViewerStore((state) => state.addMessage);

  return (
    <MapBase
      layers={layers}
      basemaps={basemaps}
      report={report}
      features={features}
      ticketGeom={ticketGeom}
      bufferGeom={bufferGeom}
      addMessage={addMessage}
    />
  );
};
