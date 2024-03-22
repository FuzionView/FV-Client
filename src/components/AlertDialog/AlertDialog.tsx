import React from 'react';
import { AlertDialog as A, Button, Flex } from '@radix-ui/themes';
import { Alert } from '@types';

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
        <A.Content className="alert-dialog-content">
          <A.Title>{this.props.title}</A.Title>
          <A.Description>{this.props.description}</A.Description>
          <Flex gap="3" mt="4" justify="end">
            <A.Action>
              <Button variant="solid" onClick={this.close}>
                Confirm
              </Button>
            </A.Action>
          </Flex>
        </A.Content>
      </A.Root>
    );
  }
}
