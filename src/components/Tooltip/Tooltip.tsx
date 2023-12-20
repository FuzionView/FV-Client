import React from 'react';
import * as T from '@radix-ui/react-tooltip';

import './Tooltip.scss';

interface Props {
  children: JSX.Element;
  contents: string | JSX.Element;
  side?: T.TooltipContentProps['side'];
}

interface State {}

export class Tooltip extends React.Component<Props, State> {
  render() {
    return (
      <T.Provider>
        <T.Root>
          <T.Trigger className="tooltip-trigger">{this.props.children}</T.Trigger>
          <T.Portal>
            <T.Content className="tooltip-contents-wrapper" side={this.props.side} sideOffset={4}>
              <T.Arrow className="tooltip-arrow" />
              <div className="tooltip-contents">{this.props.contents}</div>
            </T.Content>
          </T.Portal>
        </T.Root>
      </T.Provider>
    );
  }
}
