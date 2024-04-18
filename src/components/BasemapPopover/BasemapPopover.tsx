import { useMemo } from 'react';
import { Box, Flex, IconButton, Popover, RadioCards, Text, Tooltip } from '@radix-ui/themes';
import { useTicketViewerStore } from '@store';
import { Basemap, BasemapID } from '@types';

interface BasemapButtonProps {
  basemap: Basemap;
  toggleBasemap: (id: BasemapID) => void;
}

const BasemapButton = ({ basemap, toggleBasemap }: BasemapButtonProps) => {
  const { id, name } = basemap;
  const onClick = () => toggleBasemap(id);
  return (
    <RadioCards.Item key={id} value={id} onClick={onClick} style={{}}>
      <i className="fg-layer-landcover" />
      {name}
    </RadioCards.Item>
  );
};

export const BasemapPopover = () => {
  const basemaps = useTicketViewerStore((state) => state.basemaps);
  const toggleBasemap = useTicketViewerStore((state) => state.toggleBasemap);
  const currentBasemap = useMemo(
    () => Object.values(basemaps).find((b) => !!b.visible)?.id,
    [basemaps],
  );

  return (
    <Popover.Root>
      <Popover.Trigger className="basemap-popover trigger">
        <IconButton size="4" variant="surface" color="gray" aria-label="Change Basemap">
          <Tooltip content="Basemaps" side="left" sideOffset={16}>
            <i className="fg-layer-landcover" />
          </Tooltip>
        </IconButton>
      </Popover.Trigger>
      <Popover.Content className="basemap-popover content">
        <Flex direction="column" gap="1">
          <Box>
            <Text weight="bold">Basemaps</Text>
          </Box>
          <RadioCards.Root value={currentBasemap} style={{ justifyContent: 'start' }} gap="2">
            {Object.values(basemaps).map((basemap) => (
              <BasemapButton key={basemap.id} basemap={basemap} toggleBasemap={toggleBasemap} />
            ))}
          </RadioCards.Root>
        </Flex>
      </Popover.Content>
    </Popover.Root>
  );
};
