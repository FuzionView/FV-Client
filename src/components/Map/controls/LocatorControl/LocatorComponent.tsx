import React from 'react';
import { createPortal } from 'react-dom';
import { IconButton, Tooltip } from '@radix-ui/themes';
import { Message } from '@types';
import L from 'leaflet';

interface Props {
  map: L.Map | null;
  addMessage: (message: Omit<Message, 'id'>) => void;
}

interface State {
  locationInProgress: boolean;
}

export class LocatorComponent extends React.Component<Props, State> {
  state = {
    locationInProgress: false,
  };

  componentDidUpdate() {
    if (this.props.map) {
      this.props.map.on('locationfound', this.onLocationFound);
      this.props.map.on('locationerror', this.onLocationError);
    }
  }

  onClick = () => {
    this.setState({ locationInProgress: true });
    this.props.map?.locate({ maxZoom: 18, setView: true });
  };

  onLocationError = () => {
    this.setState({ locationInProgress: false });
    this.props.addMessage({
      content: 'We could not find your location.',
      intent: 'error',
      title: 'Location Error',
    });
  };

  onLocationFound = () => {
    this.setState({ locationInProgress: false });
  };

  renderContent() {
    const iconClass = ['fg-location-on', this.state.locationInProgress ? 'spin' : ''].join(' ');
    return (
      <Tooltip content={'Zoom to current location'} side={'right'}>
        <IconButton variant="surface" color="gray" aria-label="Zoom to my location button">
          <i className={iconClass} onClick={this.onClick} />
        </IconButton>
      </Tooltip>
    );
  }

  // render control via portal into component controlled by leaflet (see LocatorControl)
  render() {
    const locatorControl = document.querySelector('.locator-control');
    return locatorControl ? createPortal(this.renderContent(), locatorControl) : null;
  }
}
