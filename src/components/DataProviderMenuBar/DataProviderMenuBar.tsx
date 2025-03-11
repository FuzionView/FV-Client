import { BasemapPopover, LayersDialog, TicketDialog } from '@components';
import { Flex } from '@radix-ui/themes';

import { useDataProviderMapStore } from '../../store/DataProviderMapStore';

import './DataProviderMenuBar.scss';

export const DataProviderMenuBar = () => {
  const basemaps = useDataProviderMapStore((state) => state.basemaps);
  const toggleBasemap = useDataProviderMapStore((state) => state.toggleBasemap);

  return (
    <div className="menu-bar">
      <div className="menu-bar-title" role="heading" aria-level={1}>
        Data Provider
      </div>
      <div className="spacer" />
      <Flex gap="1" className="menu-bar-buttons" direction="column" role="navigation">
        <TicketDialog />
        <LayersDialog />
        <BasemapPopover basemaps={basemaps} toggleBasemap={toggleBasemap} />
      </Flex>
    </div>
  );
};
