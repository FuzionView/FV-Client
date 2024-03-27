import React from 'react';
import { createPortal } from 'react-dom';
import { IconButton, Tooltip } from '@radix-ui/themes';
import { LeafletBBox, Message } from '@types';
import L from 'leaflet';

interface Props {
  map: L.Map | null;
  addMessage: (message: Omit<Message, 'id'>) => void;
  bbox?: LeafletBBox;
}

interface State {}

export class ZoomToTicketComponent extends React.Component<Props, State> {
  state = {};

  onClick = () => {
    if (this.props.map && this.props.bbox) {
      this.props.map?.fitBounds(this.props.bbox);
    }
  };

  renderContent() {
    const iconClass = ['fg-search-feature'].join(' ');
    return (
      <Tooltip content={'Zoom to ticket boundary'} side={'right'}>
        <IconButton variant="surface" color="gray" aria-label="Zoom to ticket boundary button">
          <i className={iconClass} onClick={this.onClick} />
        </IconButton>
      </Tooltip>
    );
  }

  // render control via portal into component controlled by leaflet
  render() {
    const zoomToTicketControl = document.querySelector('.zoom-to-ticket-control');
    return zoomToTicketControl ? createPortal(this.renderContent(), zoomToTicketControl) : null;
  }
}
