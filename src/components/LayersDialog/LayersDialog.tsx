import React from 'react';
import { DialogBase } from '@components';
import { Badge, Box, Card, Flex, Heading, IconButton } from '@radix-ui/themes';
import { BasemapID, LayerId, Owner, ReportLayer } from '@types';

import { TicketViewerContext } from '../../contexts/TicketViewerContext';

import './LayersDialog.scss';

interface Props {
  onToggleLayer: (id: LayerId) => void;
  onToggleBasemap: (id: BasemapID) => void;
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
      <IconButton size="4" variant="surface" color="gray">
        <i className="fg-layer-stack" />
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
                  <Box grow="1" />
                  <Badge color="gray">{numFeatures || 'no data'}</Badge>
                </Flex>
              </Flex>
            </Card>
          );
        })}
      </Flex>
    );
  }

  get basemaps() {
    return (
      <Flex gap="1" direction="column">
        {Object.values(this.context.basemaps).map((basemap) => {
          const { id, name, visible } = basemap;
          const onClick = () => this.props.onToggleBasemap(id);
          return (
            <Card
              key={id}
              data-visible={visible}
              data-disabled={false}
              className="list-item"
              onClick={onClick}
            >
              <Flex gap="1">
                <i className="fg-layer-landcover" />
                {name}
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
        <Heading size="4">Basemaps</Heading>
        {this.basemaps}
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
