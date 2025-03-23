import { AlertDialog as A, Button, Flex } from '@radix-ui/themes';
import { Alert } from '@types';
import React from 'react';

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
          <Flex gap="3" justify="end" mt="4">
            <A.Action>
              <Button onClick={this.close} variant="solid">
                Confirm
              </Button>
            </A.Action>
          </Flex>
        </A.Content>
      </A.Root>
    );
  }
}
