import { Button, Dialog, Flex } from '@radix-ui/themes';
import React, { ReactNode } from 'react';

interface Props {
  className: string;
  content: ReactNode;
  icon?: ReactNode;
  title: ReactNode;
  trigger: ReactNode;
}

export class DialogBase extends React.Component<Props> {
  static defaultProps = {
    icon: null,
  };

  get className() {
    return this.props.className;
  }

  render() {
    const { content, icon, title, trigger } = this.props;
    return (
      <Dialog.Root>
        <Dialog.Trigger className={`${this.className} dialog trigger`}>{trigger}</Dialog.Trigger>
        <Dialog.Content className={`${this.className} dialog content`}>
          <Flex direction="column" gap="2" width="100%">
            <Dialog.Title as="h1" className={`${this.className} dialog title`}>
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
                <Button color="gray" variant="soft">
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
