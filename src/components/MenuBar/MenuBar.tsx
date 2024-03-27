import React from 'react';
import { BasemapPopover, LayersDialog, TicketDialog } from '@components';
import { Card, Flex } from '@radix-ui/themes';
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
        <Card className="menu-bar-title" role="heading" aria-level={1}>
          <div className="title-label">Ticket #</div>
          <div className="title-number">{this.context.ticketNumber}</div>
        </Card>
        <div className="spacer" />
        <Flex gap="1" className="menu-bar-buttons" direction="column" role="navigation">
          <TicketDialog />
          <LayersDialog onToggleLayer={this.props.onToggleLayer} />
          <BasemapPopover onToggleBasemap={this.props.onToggleBasemap} />
        </Flex>
      </div>
    );
  }
}
