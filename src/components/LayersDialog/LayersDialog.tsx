import React from 'react';
import { DialogBase } from '@components';
import { AppContext } from '@context';
import { BasemapID, LayerId, Owner, ReportLayer } from '@types';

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
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  get trigger() {
    return <i className="fg-layer-stack" />;
  }
  get featureLayers() {
    return (
      <div className="layer-list">
        {Object.values(this.context.layers).map((layer) => {
          const { visible, color, name, id, owners } = layer;

          // calculate number of features for all owners and datasets
          const numFeatures = getNumFeaturesForLayer(layer);
          const disabled = numFeatures === 0;
          const onClick = () => {
            if (!disabled) {
              this.props.onToggleLayer(id);
            }
          };

          return (
            <div
              key={id}
              onClick={onClick}
              data-visible={visible}
              data-disabled={disabled}
              className="list-item"
            >
              <div className="layer-name">
                <i className="fg-circle" style={{ color }} />
                {name}
                <span className="pill">{numFeatures || 'no data'}</span>
              </div>
              {!!owners.length &&
                owners?.map((owner) => (
                  <div className="owner-name" key={owner.name}>
                    {owner.name}
                  </div>
                ))}
            </div>
          );
        })}
      </div>
    );
  }
  get basemaps() {
    return (
      <div className="basemap-list">
        {Object.values(this.context.basemaps).map((basemap) => {
          const { id, name, visible } = basemap;
          const onClick = () => this.props.onToggleBasemap(id);
          return (
            <div
              key={id}
              data-visible={visible}
              data-disabled={false}
              className="list-item"
              onClick={onClick}
            >
              <div className="basemap-name">
                <i className="fg-layer-landcover" />
                {name}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  get content() {
    return (
      <>
        <div className="layer-group">Feature Layers</div>
        {this.featureLayers}
        <div className="layer-group">Basemaps</div>
        {this.basemaps}
      </>
    );
  }
  get title() {
    return (
      <>
        <i className="fg-layer-stack" />
        Layers
      </>
    );
  }
  render() {
    return (
      <DialogBase
        className={'layers-dialog'}
        title={this.title}
        trigger={this.trigger}
        content={this.content}
      />
    );
  }
}
