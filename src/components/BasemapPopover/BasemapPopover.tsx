import { Box, Flex, IconButton, Popover, RadioCards, Text, Tooltip } from '@radix-ui/themes';
import { Basemap, BasemapID, BasemapStack } from '@types';
import { useMemo } from 'react';

interface BasemapButtonProps {
  basemap: Basemap;
  toggleBasemap: (id: BasemapID) => void;
}

const BasemapButton = ({ basemap, toggleBasemap }: BasemapButtonProps) => {
  const { id, name } = basemap;
  const onClick = () => toggleBasemap(id);
  return (
    <RadioCards.Item key={id} onClick={onClick} style={{}} value={id}>
      <i className="fg-layer-landcover" />
      {name}
    </RadioCards.Item>
  );
};

interface Props {
  basemaps: BasemapStack;
  toggleBasemap: (id: BasemapID) => void;
}

export const BasemapPopover = ({ basemaps, toggleBasemap }: Props) => {
  const currentBasemap = useMemo(
    () => Object.values(basemaps).find((b) => !!b.visible)?.id,
    [basemaps],
  );

  return (
    <Popover.Root>
      <Popover.Trigger className="basemap-popover trigger">
        <IconButton aria-label="Change Basemap" color="gray" size="4" variant="surface">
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
          <RadioCards.Root gap="2" style={{ justifyContent: 'start' }} value={currentBasemap}>
            {Object.values(basemaps).map((basemap) => (
              <BasemapButton basemap={basemap} key={basemap.id} toggleBasemap={toggleBasemap} />
            ))}
          </RadioCards.Root>
        </Flex>
      </Popover.Content>
    </Popover.Root>
  );
};
