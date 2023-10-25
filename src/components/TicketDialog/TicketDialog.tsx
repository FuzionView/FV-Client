import React from 'react';
import { MenuBase } from '@components';
import { AppContext } from '@context';

import './TicketDialog.scss';

interface Props {}

export class TicketDialog extends React.Component<Props> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  get trigger() {
    return <span className="material-symbols-outlined">info</span>;
  }
  get facilityOperatorTable() {
    return (
      <div className="fo-table">
        <h3>Facility Operators Notified</h3>
        <table>
          <thead>
            <tr>
              <th>District</th>
              <th>Company Name</th>
              <th>Marking Concerns</th>
              <th>Damage</th>
              <th>Customer Service</th>
              <th>Utility Types</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {this.context.facilityOperators.map((fo) => (
              <tr key={`${fo.district}_${fo.company_name}`}>
                <td>{fo.district}</td>
                <td>{fo.company_name}</td>
                <td>{fo.marking_concerns}</td>
                <td>{fo.damage}</td>
                <td>{fo.customer_service}</td>
                <td>{fo.utility_types}</td>
                <td>{fo.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  get gsocTicketForm() {
    return (
      <form
        target="_blank"
        action="https://www.searchandstatus.com/morecApp/servlet/SearchAndStatus"
        method="post"
      >
        <input type="hidden" name="ticketNumber" value={String(this.context.ticketNumber)} />
        <input type="hidden" name="db" value="mn" />
        <input type="hidden" name="Search" value="Search" />
        <h3 className="get-ticket-button">
          <span className="material-symbols-outlined">quick_reference_all</span>
          <input type="submit" value="View GSOC Ticket" />
        </h3>
      </form>
    );
  }
  get content() {
    return (
      <div className="description">
        {this.gsocTicketForm}
        {this.facilityOperatorTable}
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
