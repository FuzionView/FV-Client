import React from 'react';
import { DialogBase } from '@components';
import { Badge, Box, Card, Flex, Heading, IconButton, Tooltip } from '@radix-ui/themes';
import { LayerId, Owner, ReportLayer } from '@types';

import { TicketViewerContext } from '../../contexts/TicketViewerContext';

import './LayersDialog.scss';

interface Props {
  onToggleLayer: (id: LayerId) => void;
}

const getNumFeaturesForOwner = (owner: Owner) =>
  owner.datasets.reduce((prev, curr) => prev + curr.num_features, 0);

const getNumFeaturesForLayer = (layer: ReportLayer) =>
  layer.owners?.reduce((total, owner) => total + getNumFeaturesForOwner(owner), 0) ?? 0;

export class LayersDialog extends React.Component<Props> {
  static contextType = TicketViewerContext;

  declare context: React.ContextType<typeof TicketViewerContext>;

  get trigger() {
    return (
      <IconButton size="4" variant="surface" color="gray" aria-label="Open Layers Dialog">
        <Tooltip content="Layers" side="left" sideOffset={16}>
          <i className="fg-layer-stack" />
        </Tooltip>
      </IconButton>
    );
  }

  get featureLayers() {
    return (
      <Flex direction="column" gap="1">
        {Object.values(this.context.layers).map((layer) => {
          const { visible, color, name, id } = layer;

          // calculate number of features for all owners and datasets
          const numFeatures = getNumFeaturesForLayer(layer);
          const disabled = numFeatures === 0;
          const onClick = () => {
            if (!disabled) {
              this.props.onToggleLayer(id);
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
        })}
      </Flex>
    );
  }

  get content() {
    return (
      <Flex gap="2" direction="column">
        <Heading size="4">Features</Heading>
        {this.featureLayers}
      </Flex>
    );
  }

  render() {
    return (
      <DialogBase
        className={'layers-dialog'}
        icon={<i className="fg-layer-stack" />}
        title={'Layers'}
        trigger={this.trigger}
        content={this.content}
      />
    );
  }
}
