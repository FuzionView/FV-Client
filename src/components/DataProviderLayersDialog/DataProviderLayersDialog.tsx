import { Box, Card, Flex, Heading, IconButton, Tooltip } from '@radix-ui/themes';
import { Layer } from '@types';

import { useDataProviderMapStore } from '../../store/DataProviderMapStore';
import { DialogBase } from '../DialogBase/DialogBase';
import './DataProviderLayersDialog.scss';

interface LayerButtonProps {
  layer: Layer;
  toggleLayer: (id: string) => void;
}

/** The button to toggle a single layer */
const LayerButton: React.FC<LayerButtonProps> = ({ layer, toggleLayer }) => {
  const { color, id, name, visible } = layer;

  const handleClick = () => {
    toggleLayer(id);
  };

  return (
    <Card className="list-item" data-visible={visible} key={id} onClick={handleClick}>
      <Flex direction="column" gap="1">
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
