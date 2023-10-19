import { MenuBase } from '@components';
import React from 'react';

import './LayersDialog.scss';
import { AppContext } from '@context';
import { Owner, ReportLayer, ReportLayerId } from '@types';

interface Props {
  onToggleLayer: (id: string) => void;
}

const getNumFeaturesForOwner = (owner: Owner) => {
  return owner.datasets.reduce((prev, curr) => {
    return prev + curr.num_features;
  }, 0);
};

const getNumFeaturesForLayer = (layer: ReportLayer) =>
  layer.owners.reduce((total, owner) => {
    return total + getNumFeaturesForOwner(owner);
  }, 0);

export class LayersDialog extends React.Component<Props> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  get trigger() {
    return <i className="fg-layer-stack" />;
  }
  get content() {
    return (
      <div className="description">
        <ul>
          {this.context.layers.map(({ id, visible }) => {
            const layerDetails = this.context.report?.summary_stats[id as ReportLayerId];
            if (layerDetails) {
              // calculate number of features for all owners and datasets
              const numFeatures = getNumFeaturesForLayer(layerDetails);

              return (
                <li key={id} onClick={() => this.props.onToggleLayer(id)} data-visible={visible}>
                  <div className="report-type-header">
                    <i className="fg-circle" style={{ color: layerDetails.color }} />
                    {layerDetails.name}
                    <span className="pill">{numFeatures}</span>
                  </div>
                  <ul>
                    {layerDetails.owners.map((owner) => (
                      <li>
                        <div className="owner-type-header">
                          <span className="spacer"></span>
                          {owner.name}
                          <span className="pill">{getNumFeaturesForOwner(owner)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            }
          })}
        </ul>
      </div>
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
      <MenuBase
        className={'layers-dialog'}
        title={this.title}
        trigger={this.trigger}
        content={this.content}
      />
    );
  }
}
