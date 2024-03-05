import React, { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';

import './DialogBase.scss';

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
        <Dialog.Portal>
          <Dialog.Overlay className={`${this.className} dialog overlay`} />
          <Dialog.Content className={`${this.className} dialog content`}>
            <div className={`${this.className} dialog title`}>
              {icon}
              {title}
            </div>
            <div className={`${this.className} dialog description-wrapper`}>
              <div className={`${this.className} dialog description`}>{content}</div>
            </div>
            <Dialog.Close className={`${this.className} dialog close-button`}>
              <span className="material-symbols-outlined">close</span>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }
}
