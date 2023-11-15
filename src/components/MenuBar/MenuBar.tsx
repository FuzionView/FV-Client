import React from 'react';
import { LayersDialog, TicketDialog } from '@components';
import { AppContext } from '@context';

import './MenuBar.scss';
import { BasemapID, LayerId } from '@types';

interface Props {
  onToggleLayer: (id: LayerId) => void;
  onToggleBasemap: (id: BasemapID) => void;
}

export class MenuBar extends React.Component<Props> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  render() {
    return (
      <div className="menu-bar">
        <div className="menu-bar-title">Ticket #{this.context.ticketNumber}</div>
        <div className="spacer" />
        <div className="menu-bar-buttons">
          <TicketDialog />
          <LayersDialog
            onToggleLayer={this.props.onToggleLayer}
            onToggleBasemap={this.props.onToggleBasemap}
          />
        </div>
      </div>
    );
  }
}
