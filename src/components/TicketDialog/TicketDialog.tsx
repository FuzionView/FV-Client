import { MenuBase } from '@components';
import React from 'react';

import './TicketDialog.scss';

interface Props {}

export class TicketDialog extends React.Component<Props> {
  get trigger() {
    return <span className="material-symbols-outlined">info</span>;
  }
  get content() {
    return (
      <div className="description">
        <a href="#">Link to Original Ticket</a>
      </div>
    );
  }
  get title() {
    return (
      <>
        <span className="material-symbols-outlined">info</span>
        Ticket Info
      </>
    );
  }
  render() {
    return (
      <MenuBase
        className={'ticket-dialog'}
        title={this.title}
        trigger={this.trigger}
        content={this.content}
      />
    );
  }
}
