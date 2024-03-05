import * as React from 'react';
import * as T from '@radix-ui/react-toast';
import { Message } from '@types';

import './Toast.scss';

interface Props {
  messages: Message[];
}

export class Toast extends React.Component<Props> {
  renderMessage = (message: Message) => {
    const { className = '', title, content, intent, id } = message;
    return (
      <T.Root
        key={id}
        className={`${className} toast root`}
        data-intent={intent ?? 'info'}
        duration={20000}
      >
        <div className={`${className} toast top-row`}>
          <T.Title className={`${className} toast title`}>
            <span className="material-symbols-outlined">info</span>
            {title}
          </T.Title>
          <T.Close className={`${className} toast close`}>
            <span className="material-symbols-outlined">close</span>
          </T.Close>
        </div>
        <T.Description className={`${className} toast description`}>{content}</T.Description>
      </T.Root>
    );
  };

  render() {
    return (
      <T.Provider swipeDirection="right">
        {this.props.messages.map(this.renderMessage)}
        <T.Viewport className={`toast viewport`} />
      </T.Provider>
    );
  }
}
