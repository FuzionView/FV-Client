import { BasemapPopover, TicketDialog, TicketViewerLayersDialog } from '@components';
import { Flex } from '@radix-ui/themes';
import { useTicketViewerStore } from '@store';

import './TicketViewerMenuBar.scss';

export const TicketViewerMenuBar = () => {
  const ticketNumber = useTicketViewerStore((state) => state.ticketNumber);
  const basemaps = useTicketViewerStore((state) => state.basemaps);
  const toggleBasemap = useTicketViewerStore((state) => state.toggleBasemap);

  return (
    <div className="menu-bar">
      <div aria-level={1} className="menu-bar-title" role="heading">
        <div className="title-label">Ticket #</div>
        <div className="title-number">{ticketNumber}</div>
      </div>
      <div className="spacer" />
      <Flex className="menu-bar-buttons" direction="column" gap="1" role="navigation">
        <TicketDialog />
        <TicketViewerLayersDialog />
        <BasemapPopover basemaps={basemaps} toggleBasemap={toggleBasemap} />
      </Flex>
    </div>
  );
};
