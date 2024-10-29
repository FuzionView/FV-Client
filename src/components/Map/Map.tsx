import React from 'react';
import { useTicketViewerStore } from '@store';
import { buffer, featureCollection, union } from '@turf/turf';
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
import { FeatureCollection, GeoJsonObject, MultiPolygon, Polygon } from 'geojson';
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
  DIG_LAYER_STYLE,
  FEATURE_BUFFER_LAYER_STYLE,
  FEATURE_LAYER_STYLE,
  getFeaturesByFeatureClass,
  getTicketBufferLayer,
  getTicketLayer,
  MINNESOTA_BBOX,
} from './utils';

import '../../packages/LeafletMeasure/src/leaflet.measure.css';
import './Map.scss';

interface Props {
  addMessage: (message: Omit<Message, 'id'>) => void;
  basemaps: BasemapStack;
  features?: FeatureCollection[];
  layers: LayerStack;
  report?: Report;
  ticketBufferGeom?: FeatureCollection<Polygon | MultiPolygon>;
  ticketGeom?: TicketFeature;
  setZoom: (zoom: number) => void;
  digLayerVisible: boolean;
  selectedFeature?: MUMPFeature;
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

  digLayer = L.geoJSON(undefined, DIG_LAYER_STYLE);

  ticketLayer: L.GeoJSON = L.geoJSON(undefined, FEATURE_LAYER_STYLE);

  ticketBufferLayer: L.GeoJSON = L.geoJSON(undefined, FEATURE_LAYER_STYLE);

  featureBufferLayer: L.GeoJSON = L.geoJSON(undefined, FEATURE_BUFFER_LAYER_STYLE);

  // Empty until ticket number loads
  // wmsFeatureLayer: L.TileLayer = L.tileLayer('');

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
    window.removeEventListener('resize', this.debouncedResize);
  }

  componentDidMount() {
    if (!this.map) {
      this.handleWindowResize();

      this.map = L.map('map', {
        zoomControl: false,
      });

      this.map.on('zoomend', () => {
        const zoom = this.map?.getZoom();
        if (zoom) {
          this.props.setZoom(zoom);
        }
      });

      this.addMapControls();
      this.updateBBox();
      this.rebuildLayerGroup();
      this.enableNearbyFeatures();
    }

    window.addEventListener('resize', this.debouncedResize);
  }

  /** Enables clicking on a "nearby feature" link in a feature popup.  */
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
        if (featureId) this.reorderLayers();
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
    const reportChanged = prevProps.report !== this.props.report;
    const featuresChanged = prevProps.features !== this.props.features;
    const layersChanged = prevProps.layers !== this.props.layers;
    const ticketGeomChanged = prevProps.ticketGeom !== this.props.ticketGeom;
    const ticketBufferGeomChanged = prevProps.ticketBufferGeom !== this.props.ticketBufferGeom;
    const basemapsChanged = prevProps.basemaps !== this.props.basemaps;
    const digLayerVisibleChanged = prevProps.digLayerVisible !== this.props.digLayerVisible;
    const selectedFeatureChanged = prevProps.selectedFeature !== this.props.selectedFeature;

    // if the report changes, it means the ticket has updated - update the
    // bounding box and fetch new features
    if (reportChanged) {
      this.updateBBox();
    }

    if (featuresChanged) {
      this.createFeatureLayers();
      this.createDigLayer();
    }

    if (ticketGeomChanged) {
      this.createTicketLayer();
    }

    if (ticketBufferGeomChanged) {
      this.createTicketBufferLayer();
    }

    if (selectedFeatureChanged) {
      this.createFeatureBufferLayer();
    }

    if (
      reportChanged ||
      featuresChanged ||
      layersChanged ||
      ticketGeomChanged ||
      ticketBufferGeomChanged ||
      basemapsChanged ||
      digLayerVisibleChanged
    ) {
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

  createFeatureLayers = () => {
    if (!this.props.features) return;

    // clear data from layer
    this.forEachFeatureLayer((_, layer) => layer.clearLayers());

    const allFeatures = [
      ...(this.props.features[0]?.features ?? []),
      ...(this.props.features[1]?.features ?? []),
      ...(this.props.features[2]?.features ?? []),
    ] as MUMPFeature[];

    // features are fetched by geometry type, we're going to separate them
    // based on their feature class
    const featuresByFeatureClass = getFeaturesByFeatureClass(allFeatures);

    // Add data to their respective layers
    Object.entries(featuresByFeatureClass).forEach(([layerId, features]) => {
      const fc = featureCollection(features) as FeatureCollection;
      this.featureLayers[layerId as LayerId].addData(fc);
    });
  };

  // Creates a layer that indicates to customers where they can (technically,
  // where they can't) dig safely
  createDigLayer = () => {
    if (!this.props.features) return;

    this.digLayer.clearLayers();

    const allFeatures = [
      ...(this.props.features[0]?.features ?? []),
      ...(this.props.features[1]?.features ?? []),
      ...(this.props.features[2]?.features ?? []),
    ] as MUMPFeature[];

    const bufferedFeatures = allFeatures.map((feature) =>
      // TODO: this is arbitrary currently. It should be a combination of
      // feature width and accuracy
      buffer(feature, 2, { units: 'feet' }),
    );

    // assemble all buffered features into a feature collection
    const fc = featureCollection(bufferedFeatures);

    // combine all features into a single multipolygon
    const combined = union(fc);

    this.digLayer.addData(combined as GeoJsonObject);
  };

  /** The geometry of the submitted ticket */
  createTicketLayer = () => {
    if (!this.props.ticketGeom) return;

    this.ticketLayer = getTicketLayer(this.props.ticketGeom);
  };

  /** Currently a 100-foot buffer around the ticket's boundary */
  createTicketBufferLayer = () => {
    if (!this.props.ticketBufferGeom) return;

    this.ticketBufferLayer = getTicketBufferLayer(this.props.ticketBufferGeom);
  };

  /** A layer that appears when the user clicks on the feature. Contains
   * features that represent the width and the accuracy of the feature. */
  createFeatureBufferLayer = () => {
    if (!this.props.selectedFeature) {
      this.featureBufferLayer.clearLayers();
      return;
    }

    // TODO: features will have a "size" attribute, that will be in meters, that
    // will indicate the width of the feature. E.g. a sewer line 3 feet wide.
    // Eventually we'll use this data to populate this layer. For now we're
    // going to make it up.
    const widthBuffer = buffer(this.props.selectedFeature, 2, { units: 'feet' });

    // TODO: features will have an "accuracy" attribute, that will be in meters,
    // indicating the accuracy of the location data. Eventually we'll use this
    // data to populate this layer. For now we're going to make it up.
    const accuracyBuffer = buffer(widthBuffer, 2, { units: 'feet' });

    // Set some property values so we can style this feature in the map
    widthBuffer.properties = {
      ...widthBuffer.properties,
      bufferType: 'width',
    };
    accuracyBuffer.properties = {
      ...accuracyBuffer.properties,
      bufferType: 'width',
    };

    this.featureBufferLayer.addData(widthBuffer);
    this.featureBufferLayer.addData(accuracyBuffer);

    this.reorderLayers();
  };

  // rebuildWMSFeatureLayer = () => {
  //   const ticketNumber = this.props.report?.ticket_number;
  //   if (!ticketNumber) return;

  //   this.map?.removeLayer(this.wmsFeatureLayer);

  //   const wmsOptions: L.WMSOptions = {
  //     format: 'image/png',
  //     layers: 'features',
  //     transparent: true,
  //     version: '1.1.1',
  //   };

  //   this.wmsFeatureLayer = L.tileLayer.wms(
  //     `${getApiPrefix()}/api/tickets/${ticketNumber}/wms`,
  //     wmsOptions,
  //   );
  // };

  forEachFeatureLayer = (callback: (layerId: LayerId, layer: L.GeoJSON) => void) =>
    Object.entries(this.featureLayers).forEach(([layerId, layer]) => {
      if (layer) {
        callback(layerId as LayerId, layer);
      }
    });

  /** Get all map layers in the order they should be displayed  */
  getOrderedLayers = () => {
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

    const digLayer = this.props.digLayerVisible ? this.digLayer : L.geoJson();

    return [
      basemap,
      this.ticketBufferLayer,
      this.ticketLayer,
      digLayer,
      this.featureBufferLayer,
      ...featureLayers,
    ];
  };

  /** Visually reorders layers according to `this.getOrderedLayers` without rebuilding the layer group */
  reorderLayers = () => {
    const orderedLayers = this.getOrderedLayers();

    // @ts-expect-error bringToFront does exist on Layer
    orderedLayers.forEach((l) => l.bringToFront());
  };

  /** Rebuilds the layer group that manages layer ordering then reorders layers */
  rebuildLayerGroup = () => {
    if (!this.map) return;

    this.map.removeLayer(this.layerControl);

    const orderedLayers = this.getOrderedLayers();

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
  const selectedFeature = useTicketViewerStore((state) => state.selectedFeature);
  const basemaps = useTicketViewerStore((state) => state.basemaps);
  const report = useTicketViewerStore((state) => state.report);
  const features = useTicketViewerStore((state) => state.features);
  const ticketGeom = useTicketViewerStore((state) => state.ticketGeom);
  const digLayerVisible = useTicketViewerStore((state) => state.digLayerVisible);
  const ticketBufferGeom = useTicketViewerStore((state) => state.ticketBufferGeom);
  const addMessage = useTicketViewerStore((state) => state.addMessage);
  const setZoom = useTicketViewerStore((state) => state.setZoom);

  return (
    <MapBase
      addMessage={addMessage}
      setZoom={setZoom}
      basemaps={basemaps}
      features={features}
      layers={layers}
      report={report}
      ticketBufferGeom={ticketBufferGeom}
      ticketGeom={ticketGeom}
      digLayerVisible={digLayerVisible}
      selectedFeature={selectedFeature}
    />
  );
};
