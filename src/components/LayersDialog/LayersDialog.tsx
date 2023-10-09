import { MenuBase } from '@components';
import React from 'react';

import './LayersDialog.scss';
import { AppContext } from '../../AppContext';
import { ReportLayerId } from '@types';

interface Props {
  onToggleLayer: (id: string) => void;
}

export class LayersDialog extends React.Component<Props> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  get trigger() {
    return <i className="fg-layer-stack" />;
  }
  get content() {
    return (
      <div className="description">
        <ul className="layer-stack">
          {this.context.layers.map(({ id, visible }) => {
            const details = this.context.report?.summary_stats[id as ReportLayerId];
            if (details) {
              return (
                <li key={id} onClick={() => this.props.onToggleLayer(id)} data-visible={visible}>
                  <i className="fg-circle" style={{ color: details.color }} />
                  {details.name}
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
