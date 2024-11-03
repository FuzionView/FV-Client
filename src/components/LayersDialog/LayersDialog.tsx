import React from 'react';
import { DialogBase } from '@components';
import { Badge, Box, Card, Flex, Heading, IconButton, Text, Tooltip } from '@radix-ui/themes';
import { useTicketViewerStore } from '@store';
import { Layer, LayerId, Owner, ReportLayer } from '@types';
import { noop } from 'lodash';

import './LayersDialog.scss';

const getNumFeaturesForOwner = (owner: Owner) =>
  owner.datasets.reduce((prev, curr) => prev + curr.num_features, 0);

const getNumFeaturesForLayer = (layer: ReportLayer) =>
  layer.owners?.reduce((total, owner) => total + getNumFeaturesForOwner(owner), 0) ?? 0;

interface LayerButtonProps {
  toggleLayer: (id: LayerId) => void;
  layer: Layer;
}

/** The button to toggle a single layer */
const LayerButton: React.FC<LayerButtonProps> = ({ layer, toggleLayer }) => {
  const { visible, color, name, id } = layer;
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
      key={id}
      onClick={onClick}
      data-visible={visible}
      data-disabled={disabled}
      className="list-item"
    >
      <Flex gap="1" direction="column">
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

interface DigLayerButtonProps {
  onClick: () => void;
  active: boolean;
  disabled?: boolean;
}

const DigLayerButton: React.FC<DigLayerButtonProps> = ({ onClick, active, disabled }) => (
  <Card
    onClick={disabled ? noop : onClick}
    data-visible={!disabled && active}
    className="list-item"
  >
    <Flex gap="1" direction="column">
      <Flex gap="2">
        <div className="dig-layer-icon"></div>
        No-Dig Zones
      </Flex>
      <Box>
        <Text size="1">An estimate of areas that are unsafe to dig</Text>
      </Box>
    </Flex>
  </Card>
);

export const LayersDialog = () => {
  const toggleLayer = useTicketViewerStore((state) => state.toggleLayer);
  const toggleDigLayer = useTicketViewerStore((state) => state.toggleDigLayer);
  const digLayerVisible = useTicketViewerStore((state) => state.digLayerVisible);
  const layers = useTicketViewerStore((state) => state.layers);
  const features = useTicketViewerStore((state) => state.features);

  // Dig zones shouild be disabled if there are no features
  const mapHasFeatures = features?.some((fc) => fc.features.length > 0);

  return (
    <DialogBase
      className="layers-dialog"
      icon={<i className="fg-layer-stack" />}
      title="Layers"
      trigger={
        <IconButton size="4" variant="surface" color="gray" aria-label="Open Layers Dialog">
          <Tooltip content="Layers" side="left" sideOffset={16}>
            <i className="fg-layer-stack" />
          </Tooltip>
        </IconButton>
      }
      content={
        <Flex gap="2" direction="column">
          <Heading size="4">Features</Heading>
          <Flex direction="column" gap="1">
            {Object.values(layers).map((layer) => (
              <LayerButton key={layer.id} layer={layer} toggleLayer={toggleLayer} />
            ))}
          </Flex>
          <Heading size="4">Other Layers</Heading>
          <Flex direction="column" gap="1">
            <DigLayerButton
              active={digLayerVisible}
              onClick={toggleDigLayer}
              disabled={!mapHasFeatures}
            />
          </Flex>
        </Flex>
      }
    />
  );
};
