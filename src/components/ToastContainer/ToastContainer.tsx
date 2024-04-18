import * as React from 'react';
import * as T from '@radix-ui/react-toast';
import { useTicketViewerStore } from '@store';
import { Message } from '@types';

import './Toast.scss';

interface ToastProps extends Message {
  className?: string;
}
const Toast: React.FC<ToastProps> = ({ className = '', title, content, intent, id }) => (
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

export const ToastContainer = () => {
  const messages = useTicketViewerStore((state) => state.messages);

  return (
    <T.Provider swipeDirection="right">
      {messages.map((message) => (
        <Toast {...message} key={message.id} />
      ))}
      <T.Viewport className={`toast viewport`} />
    </T.Provider>
  );
};
