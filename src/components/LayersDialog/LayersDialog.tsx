import React from 'react';
import { MenuBase } from '@components';
import { DEFAULT_LAYERS } from '@constants';
import { AppContext } from '@context';
import { Owner, ReportLayer, ReportLayerId } from '@types';

import './LayersDialog.scss';

interface Props {
  onToggleLayer: (id: string) => void;
}

const getNumFeaturesForOwner = (owner: Owner) =>
  owner.datasets.reduce((prev, curr) => prev + curr.num_features, 0);

const getNumFeaturesForLayer = (layer: ReportLayer) =>
  layer.owners?.reduce((total, owner) => total + getNumFeaturesForOwner(owner), 0) ?? 0;

export class LayersDialog extends React.Component<Props> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  get unusedLayers() {
    const unusedLayers: Record<string, any> = {
      ...DEFAULT_LAYERS,
    };
    this.context.layers.forEach((l) => {
      delete unusedLayers[l.id as string];
    });
    return Object.values(unusedLayers);
  }

  get trigger() {
    return <i className="fg-layer-stack" />;
  }
  get content() {
    return (
      <div className="description">
        <ul>
          {this.context.layers.map(({ id, visible }) => {
            const layerDetails = this.context.report?.summary_stats[id as ReportLayerId];
            if (!layerDetails) return null;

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
                  {layerDetails.owners?.map((owner) => (
                    <li key={owner.name}>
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
          })}
          {this.unusedLayers.map((l) => (
            <li key={l.id} data-visible={false}>
              <div className="report-type-header">
                <i className="fg-circle" style={{ color: l.color ?? '#DDDDDD' }} />
                {l.name}
                <span className="pill">0</span>
              </div>
            </li>
          ))}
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
