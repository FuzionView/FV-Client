import { Box, Card, Flex, Heading, IconButton, Tooltip } from '@radix-ui/themes';
import { Layer } from '@types';

import { useDataProviderMapStore } from '../../store/DataProviderMapStore';
import { DialogBase } from '../DialogBase/DialogBase';

import './DataProviderLayersDialog.scss';

interface LayerButtonProps {
  toggleLayer: (id: string) => void;
  layer: Layer;
}

/** The button to toggle a single layer */
const LayerButton: React.FC<LayerButtonProps> = ({ layer, toggleLayer }) => {
  const { visible, color, name, id } = layer;

  const handleClick = () => {
    toggleLayer(id);
  };

  return (
    <Card key={id} onClick={handleClick} data-visible={visible} className="list-item">
      <Flex gap="1" direction="column">
        <Flex gap="2">
          <i className="fg-circle" style={{ color }} />
          {name}
          <Box flexGrow="1" />
        </Flex>
      </Flex>
    </Card>
  );
};

export const DataProviderLayersDialog = () => {
  const toggleLayer = useDataProviderMapStore((state) => state.toggleLayer);
  const layers = useDataProviderMapStore((state) => state.layers);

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
        </Flex>
      }
    />
  );
};
