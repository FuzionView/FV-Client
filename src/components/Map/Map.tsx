import React from 'react';
import { useTicketViewerStore } from '@store';
import {
  BasemapStack,
  LayerStack,
  LeafletBBox,
  Message,
  MUMPFeature,
  Report,
  TicketFeature,
} from '@types';
import { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import L from 'leaflet';
import { debounce } from 'lodash';
import proj4 from 'proj4';

import '../../packages/LeafletMeasure/src/leaflet.measure.js';

import { LocatorComponent, ZoomToTicketComponent } from './controls';
import { LAYERS, MASTER_LAYER } from './layers.js';
import {
  addMapControls,
  createDigLayer,
  createFeatureBufferLayer,
  createFeatureLayers,
  createTicketBufferLayer,
  createTicketLayer,
  forEachFeatureLayer,
  getBboxOptsFromReport,
  getNearbyFeatureId,
  hoverNearbyFeature,
  MINNESOTA_BBOX,
  openPopupForNearbyFeature,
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

      MASTER_LAYER.addTo(this.map);

      addMapControls(this.map);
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
        if (featureId) openPopupForNearbyFeature(Number(featureId));
      });
      node.addEventListener('mouseover', (evt: MouseEvent) => {
        const featureId = getNearbyFeatureId(evt);
        if (featureId) hoverNearbyFeature(Number(featureId));
      });
      node.addEventListener('mouseout', (evt: MouseEvent) => {
        const featureId = getNearbyFeatureId(evt);
        if (featureId) this.reorderLayers();
      });
    });
  };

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
      createFeatureLayers(this.props.features);
      createDigLayer(this.props.features);
    }

    if (ticketGeomChanged) {
      createTicketLayer(this.props.ticketGeom);
    }

    if (ticketBufferGeomChanged) {
      createTicketBufferLayer(this.props.ticketBufferGeom);
    }

    if (selectedFeatureChanged) {
      createFeatureBufferLayer(this.props.selectedFeature);
      this.reorderLayers();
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

    const { epsg3857, epsg4326 } = getBboxOptsFromReport(this.props.report);

    if (epsg3857 && epsg4326) {
      this.setState({
        bbox: {
          epsg3857,
          epsg4326,
        },
      });

      this.map?.fitBounds(epsg4326);
    }
  }

  /** Get all map layers in the order they should be displayed  */
  getOrderedLayers = () => {
    // get visible basemap
    const newBasemap = Object.values(this.props.basemaps).find((b) => b.visible);
    const basemap = newBasemap ? LAYERS.basemaps[newBasemap.id] : L.geoJson();

    // get visible feature layers
    const featureLayers: L.GeoJSON[] = [];
    forEachFeatureLayer((layerId, layer) => {
      const visible = this.props.layers[layerId].visible;
      if (visible) {
        featureLayers.push(layer);
      }
    });

    const digLayer = this.props.digLayerVisible ? LAYERS.digLayer : L.geoJson();

    return [
      basemap,
      LAYERS.ticketBufferLayer,
      LAYERS.ticketLayer,
      digLayer,
      LAYERS.featureBufferLayer,
      ...featureLayers,
    ];
  };

  /** Visually reorders layers according to `this.getOrderedLayers` without rebuilding the layer group */
  reorderLayers = () => {
    const orderedLayers = this.getOrderedLayers();

    orderedLayers.forEach((l) => l.bringToFront());
  };

  /** Rebuilds the layer group that manages layer ordering then reorders layers */
  rebuildLayerGroup = () => {
    MASTER_LAYER.clearLayers();

    const orderedLayers = this.getOrderedLayers();
    orderedLayers.forEach((layer) => MASTER_LAYER.addLayer(layer));

    // enforce layer ordering (since LayerGroup doesn't respect order)
    orderedLayers.forEach((l) => l.bringToFront());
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
