import React from 'react';
import { Button } from '@components';
import * as A from '@radix-ui/react-alert-dialog';
import { Alert } from '@types';

import './AlertDialog.scss';

interface State {
  open: boolean;
}

export class AlertDialog extends React.Component<Alert> {
  static Props: Alert;

  state: State = {
    open: true,
  };

  close = () => {
    this.setState({
      open: false,
    });
  };

  render() {
    if (!this.state.open) return null;

    return (
      <A.Root open>
        <A.Portal>
          <A.Overlay className="alert-dialog-overlay" />
          <A.Content className="alert-dialog-content">
            <A.Title>{this.props.title}</A.Title>
            <A.Description>{this.props.description}</A.Description>
            <div className="action-buttons">
              <A.Action asChild>
                <Button onClick={this.close}>Confirm</Button>
              </A.Action>
            </div>
          </A.Content>
        </A.Portal>
      </A.Root>
    );
  }
}
