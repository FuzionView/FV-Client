import L from 'leaflet';

export class LocatorControl extends L.Control {
  div?: HTMLDivElement;

  onAdd() {
    this.div = document.createElement('div');
    this.div.classList.add('custom-control', 'locator-control');

    return this.div;
  }
}
