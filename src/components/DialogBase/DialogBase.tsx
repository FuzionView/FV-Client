import React, { ReactNode } from 'react';
import { Button, Dialog, Flex } from '@radix-ui/themes';

interface Props {
  className: string;
  icon?: ReactNode;
  title: ReactNode;
  trigger: ReactNode;
  content: ReactNode;
}

export class DialogBase extends React.Component<Props> {
  static defaultProps = {
    icon: null,
  };

  get className() {
    return this.props.className;
  }

  render() {
    const { icon, trigger, title, content } = this.props;
    return (
      <Dialog.Root>
        <Dialog.Trigger className={`${this.className} dialog trigger`}>{trigger}</Dialog.Trigger>
        <Dialog.Content className={`${this.className} dialog content`}>
          <Flex direction={'column'} gap="2" width="100%">
            <Dialog.Title className={`${this.className} dialog title`} as="h1">
              <Flex align="center" gap="2">
                {icon}
                {title}
              </Flex>
            </Dialog.Title>
            <div className={`${this.className} dialog description-wrapper`}>
              <div className={`${this.className} dialog description`}>{content}</div>
            </div>
            <Flex justify="end">
              <Dialog.Close className={`${this.className} dialog close`}>
                <Button variant="soft" color="gray">
                  Close
                </Button>
              </Dialog.Close>
            </Flex>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    );
  }
}
