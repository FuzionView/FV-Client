import { BasemapPopover, DataProviderLayersDialog } from '@components';
import { Flex } from '@radix-ui/themes';

import { useDataProviderMapStore } from '../../store/DataProviderMapStore';
import './DataProviderMenuBar.scss';

export const DataProviderMenuBar = () => {
  const basemaps = useDataProviderMapStore((state) => state.basemaps);
  const toggleBasemap = useDataProviderMapStore((state) => state.toggleBasemap);

  return (
    <div className="menu-bar">
      <div aria-level={1} className="menu-bar-title" role="heading">
        Data Provider
      </div>
      <div className="spacer" />
      <Flex className="menu-bar-buttons" direction="column" gap="1" role="navigation">
        <DataProviderLayersDialog />
        <BasemapPopover basemaps={basemaps} toggleBasemap={toggleBasemap} />
      </Flex>
    </div>
  );
};
