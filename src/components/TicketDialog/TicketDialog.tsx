import React from 'react';
import { Button, DialogBase } from '@components';
import { AppContext } from '@context';

import './TicketDialog.scss';

interface Props {}

export class TicketDialog extends React.Component<Props> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

  submitTicketForm() {
    (document.getElementById('#gsoc-form') as HTMLFormElement)?.submit();
  }
  get trigger() {
    return <span className="material-symbols-outlined">info</span>;
  }
  get facilityOperatorTable() {
    return (
      <div className="fo-table">
        <table>
          <caption>Facility Operators Notified</caption>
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
        id="gsoc-form"
      >
        <input type="hidden" name="ticketNumber" value={String(this.context.ticketNumber)} />
        <input type="hidden" name="db" value="mn" />
        <input type="hidden" name="Search" value="Search" />
        <Button iconName="quick_reference_all" onClick={this.submitTicketForm}>
          View GSOC Ticket
        </Button>
      </form>
    );
  }
  // TEMP: placeholder until endpoint exists
  get ticketMetadata() {
    return (
      <table className={'ticket-metadata'}>
        <caption>Ticket Information</caption>
        <tbody>
          <tr>
            <td>Ticket Number</td>
            <td>{this.context.ticketNumber}</td>
          </tr>
          <tr>
            <td>Original Call Date</td>
            <td>12/15/23 11:18 am</td>
          </tr>
          <tr>
            <td>Work to Begin Date</td>
            <td>12/19/23 11:30 am</td>
          </tr>
          <tr>
            <td>Expiration Date</td>
            <td>01/02/24 11:30 am</td>
          </tr>
          <tr>
            <td>Type</td>
            <td>Call</td>
          </tr>
        </tbody>
      </table>
    );
  }
  get content() {
    return (
      <div className="flex-container">
        {this.gsocTicketForm}
        {this.ticketMetadata}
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
      <DialogBase
        className={'ticket-dialog'}
        title={this.title}
        trigger={this.trigger}
        content={this.content}
      />
    );
  }
}
