import L from 'leaflet';

export class ZoomToTicketControl extends L.Control {
  div?: HTMLDivElement;

  onAdd() {
    this.div = document.createElement('div');
    this.div.classList.add('custom-control', 'zoom-to-ticket-control');

    return this.div;
  }
}
