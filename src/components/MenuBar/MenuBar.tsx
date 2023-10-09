import React from 'react';
import { LayersDialog, TicketDialog } from '@components';

import './MenuBar.scss';
import { AppContext } from '../../AppContext';

interface Props {
  onToggleLayer: (id: string) => void;
}

export class MenuBar extends React.Component<Props> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  render() {
    return (
      <div className="menu-bar">
        <div>Ticket #{this.context.ticketNumber}</div>
        <div className="spacer" />
        <TicketDialog />
        <LayersDialog onToggleLayer={this.props.onToggleLayer} />
      </div>
    );
  }
}
