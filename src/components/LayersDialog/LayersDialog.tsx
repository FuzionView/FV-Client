import React from 'react';
import { DialogBase } from '@components';
import { AppContext } from '@context';
import { Owner, ReportLayer, LayerId, BasemapID } from '@types';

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
      <ul>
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
            <li key={id} onClick={onClick} data-visible={visible} data-disabled={disabled}>
              <div className="layer-name">
                <i className="fg-circle" style={{ color }} />
                {name}
                <span className="pill">{numFeatures}</span>
              </div>
              {!!owners.length && (
                <ul>
                  {owners?.map((owner) => (
                    <li key={owner.name}>
                      <div className="owner-name">
                        <span className="spacer"></span>
                        {owner.name} ({getNumFeaturesForOwner(owner)})
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    );
  }
  get basemaps() {
    return (
      <ul>
        {Object.values(this.context.basemaps).map((basemap) => {
          const { id, name, visible } = basemap;
          const onClick = () => this.props.onToggleBasemap(id);
          return (
            <li
              key={id}
              data-visible={visible}
              data-disabled={false}
              className="basemap-name"
              onClick={onClick}
            >
              {name}
            </li>
          );
        })}
      </ul>
    );
  }
  get content() {
    return (
      <>
        <h3>Feature Layers</h3>
        {this.featureLayers}
        <h3>Basemaps</h3>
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
