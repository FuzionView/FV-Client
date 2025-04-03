import axios from 'axios';
import { FeatureCollection } from 'geojson';
import L from 'leaflet';

const showGetFeatureInfo = (
  map: L.Map,
  err: string | null,
  latlng: L.LatLng,
  data?: FeatureCollection,
) => {
  // do nothing if there's an error
  if (err) {
    console.log(err);
    return;
  }

  // Grab the ticket number from the first feature
  const ticketNumber = data?.features?.[0]?.properties?.ticket_no ?? 'No data';

  const content = `
    <div>
      <h3>Ticket Number</h3>
      <a href="/ticket/${ticketNumber}">${ticketNumber}</a>
    </div>
  `;

  // Open a popup with the ticket number
  L.popup({ maxWidth: 800 }).setLatLng(latlng).setContent(content).openOn(map);
};

// @ts-expect-error - we're extending the TileLayer class
L.TileLayer.BetterWMS = L.TileLayer.WMS.extend({
  getFeatureInfo: function (evt: L.LeafletMouseEvent) {
    // Make an AJAX request to the server and hope for the best
    const url = this.getFeatureInfoUrl(evt.latlng);

    axios(url)
      .then(({ data }) => {
        showGetFeatureInfo(this._map, null, evt.latlng, data);
      })
      .catch((err) => {
        showGetFeatureInfo(this._map, err, evt.latlng);
      });
  },

  getFeatureInfoUrl: function (latlng: L.LatLng) {
    // Construct a GetFeatureInfo request URL given a point
    const point = this._map.latLngToContainerPoint(latlng, this._map.getZoom()),
      size = this._map.getSize(),
      params = {
        bbox: this._map.getBounds().toBBoxString(),
        format: this.wmsParams.format,
        height: size.y,
        info_format: 'application/json',
        layers: this.wmsParams.layers,
        query_layers: this.wmsParams.layers,
        request: 'GetFeatureInfo',
        service: 'WMS',
        srs: 'EPSG:4326',
        styles: this.wmsParams.styles,
        transparent: this.wmsParams.transparent,
        version: this.wmsParams.version,
        width: size.x,
        x: point.x,
        y: point.y,
      };

    return this._url + L.Util.getParamString(params, this._url, true);
  },

  onAdd: function (map: L.Map) {
    // Triggered when the layer is added to a map.
    //   Register a click listener, then do all the upstream WMS things
    L.TileLayer.WMS.prototype.onAdd.call(this, map);
    map.on('click', this.getFeatureInfo, this);
  },

  onRemove: function (map: L.Map) {
    // Triggered when the layer is removed from a map.
    //   Unregister a click listener, then do all the upstream WMS things
    L.TileLayer.WMS.prototype.onRemove.call(this, map);
    map.off('click', this.getFeatureInfo, this);
  },
});

// @ts-expect-error - we're extending the TileLayer class
L.tileLayer.betterWms = function (url: string, options: L.TileLayer.WMSOptions) {
  // @ts-expect-error - we're extending the TileLayer class
  return new L.TileLayer.BetterWMS(url, options);
};
