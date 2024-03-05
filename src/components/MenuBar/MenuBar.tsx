import React from 'react';
import { LayersDialog, TicketDialog } from '@components';
import { BasemapID, LayerId } from '@types';

import { TicketViewerContext } from '../../contexts/TicketViewerContext';

import './MenuBar.scss';

interface Props {
  onToggleLayer: (id: LayerId) => void;
  onToggleBasemap: (id: BasemapID) => void;
}

export class MenuBar extends React.Component<Props> {
  static contextType = TicketViewerContext;

  declare context: React.ContextType<typeof TicketViewerContext>;

  render() {
    return (
      <div className="menu-bar">
        <div className="menu-bar-title">
          <div className="title-label">Ticket #</div>
          <div className="title-number">{this.context.ticketNumber}</div>
        </div>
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
