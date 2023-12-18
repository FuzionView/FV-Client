import L from 'leaflet';

interface LocatorOptions {
  onLocateError: () => void;
}

export class LocatorControl extends L.Control {
  map?: L.Map;
  locatorOptions?: LocatorOptions;
  icon?: HTMLElement;
  div?: HTMLDivElement;

  constructor(leafletOptions?: L.ControlOptions, locatorOptions?: LocatorOptions) {
    super(leafletOptions);
    this.locatorOptions = locatorOptions;
  }

  onClick() {
    this.icon?.classList.add('spin');
    this.map?.locate({ maxZoom: 18, setView: true });
  }
  onLocationFound() {
    this.icon?.classList.remove('spin');
  }
  onLocationError() {
    this.icon?.classList.remove('spin');
    this.locatorOptions?.onLocateError();
  }
  onAdd(map: L.Map) {
    this.map = map;
    this.map.on('locationfound', this.onLocationFound.bind(this));
    this.map.on('locationerror', this.onLocationError.bind(this));

    this.div = document.createElement('div');
    this.div.classList.add('locator-control');
    this.icon = document.createElement('i');
    this.icon.classList.add('fg-location-on');
    this.div.appendChild(this.icon);
    this.div.onclick = this.onClick.bind(this);

    return this.div;
  }
}
