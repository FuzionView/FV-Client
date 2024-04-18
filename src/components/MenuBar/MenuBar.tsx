import { BasemapPopover, LayersDialog, TicketDialog } from '@components';
import { Card, Flex } from '@radix-ui/themes';
import { useTicketViewerStore } from '@store';

import './MenuBar.scss';

export const MenuBar = () => {
  const ticketNumber = useTicketViewerStore((state) => state.ticketNumber);

  return (
    <div className="menu-bar">
      <Card className="menu-bar-title" role="heading" aria-level={1}>
        <div className="title-label">Ticket #</div>
        <div className="title-number">{ticketNumber}</div>
      </Card>
      <div className="spacer" />
      <Flex gap="1" className="menu-bar-buttons" direction="column" role="navigation">
        <TicketDialog />
        <LayersDialog />
        <BasemapPopover />
      </Flex>
    </div>
  );
};
