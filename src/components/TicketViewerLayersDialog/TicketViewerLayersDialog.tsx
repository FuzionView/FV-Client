import { DialogBase } from '@components';
import { Badge, Box, Card, Flex, Heading, IconButton, Tooltip } from '@radix-ui/themes';
import { useTicketViewerStore } from '@store';
import { Layer, Owner, ReportLayer } from '@types';
import React from 'react';

import './TicketViewerLayersDialog.scss';

const getNumFeaturesForOwner = (owner: Owner) =>
  owner.datasets.reduce((prev, curr) => prev + curr.num_features, 0);

const getNumFeaturesForLayer = (layer: ReportLayer) =>
  layer.owners?.reduce((total, owner) => total + getNumFeaturesForOwner(owner), 0) ?? 0;

interface LayerButtonProps {
  layer: Layer;
  toggleLayer: (id: string) => void;
}

/** The button to toggle a single layer */
const LayerButton: React.FC<LayerButtonProps> = ({ layer, toggleLayer }) => {
  const { color, id, name, visible } = layer;
  // calculate number of features for all owners and datasets
  const numFeatures = getNumFeaturesForLayer(layer);
  const disabled = numFeatures === 0;
  const onClick = () => {
    if (!disabled) {
      toggleLayer(id);
    }
  };

  return (
    <Card
      className="list-item"
      data-disabled={disabled}
      data-visible={visible}
      key={id}
      onClick={onClick}
    >
      <Flex direction="column" gap="1">
        <Flex gap="2">
          <i className="fg-circle" style={{ color }} />
          {name}
          <Box flexGrow="1" />
          <Badge color="gray">{numFeatures || 'no data'}</Badge>
        </Flex>
      </Flex>
    </Card>
  );
};

export const TicketViewerLayersDialog = () => {
  const toggleLayer = useTicketViewerStore((state) => state.toggleLayer);
  const layers = useTicketViewerStore((state) => state.layers);

  return (
    <DialogBase
      className="layers-dialog"
      content={
        <Flex direction="column" gap="2">
          <Heading size="4">Features</Heading>
          <Flex direction="column" gap="1">
            {Object.values(layers).map((layer) => (
              <LayerButton key={layer.id} layer={layer} toggleLayer={toggleLayer} />
            ))}
          </Flex>
        </Flex>
      }
      icon={<i className="fg-layer-stack" />}
      title="Layers"
      trigger={
        <IconButton aria-label="Open Layers Dialog" color="gray" size="4" variant="surface">
          <Tooltip content="Layers" side="left" sideOffset={16}>
            <i className="fg-layer-stack" />
          </Tooltip>
        </IconButton>
      }
    />
  );
};
