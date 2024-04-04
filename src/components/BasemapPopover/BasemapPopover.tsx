import React from 'react';
import { Box, Flex, IconButton, Popover, RadioCards, Text, Tooltip } from '@radix-ui/themes';
import { BasemapID } from '@types';

import { TicketViewerContext } from '../../contexts/TicketViewerContext';

interface Props {
  onToggleBasemap: (id: BasemapID) => void;
}

export class BasemapPopover extends React.Component<Props> {
  static contextType = TicketViewerContext;

  declare context: React.ContextType<typeof TicketViewerContext>;

  render() {
    const currentBasemap = Object.values(this.context.basemaps).find((b) => !!b.visible)?.id;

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
              {Object.values(this.context.basemaps).map((basemap) => {
                const { id, name } = basemap;
                const onClick = () => this.props.onToggleBasemap(id);
                return (
                  <RadioCards.Item key={id} value={id} onClick={onClick} style={{}}>
                    <i className="fg-layer-landcover" />
                    {name}
                  </RadioCards.Item>
                );
              })}
            </RadioCards.Root>
          </Flex>
        </Popover.Content>
      </Popover.Root>
    );
  }
}
