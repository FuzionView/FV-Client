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
      <div className="menu-bar-title" role="heading" aria-level={1}>
        <div className="title-label">Ticket #</div>
        <div className="title-number">{ticketNumber}</div>
      </div>
      <div className="spacer" />
      <Flex gap="1" className="menu-bar-buttons" direction="column" role="navigation">
        <TicketDialog />
        <TicketViewerLayersDialog />
        <BasemapPopover basemaps={basemaps} toggleBasemap={toggleBasemap} />
      </Flex>
    </div>
  );
};
