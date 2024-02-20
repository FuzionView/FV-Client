import React from 'react';
import { Link, useParams } from 'react-router-dom';

import './FacilityOperatorList.scss';

interface TicketInfo {
  owner_id: string;
  ticket_id: string;
  publish_date: string;
  purge_date: string;
  created_at: string;
  ticket_no: string;
}

interface Props {
  facilityOperatorId: number;
}
interface State {
  ticketList: TicketInfo[];
}

const makePrettyDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-us', {
    day: 'numeric',
    month: 'short',
    weekday: 'long',
    year: 'numeric',
  });

class BaseFacilityOperatorList extends React.Component<Props, State> {
  state = {
    ticketList: [] as TicketInfo[],
  };
  componentDidMount() {
    const { facilityOperatorId } = this.props;
    if (facilityOperatorId) {
      fetch(`http://localhost:3000/owners/${facilityOperatorId}`).then((results) => {
        results.json().then((res) => {
          this.setState({ ticketList: res });
        });
      });
    }
  }
  get ticketList() {
    return this.state.ticketList.map(({ ticket_no, publish_date, purge_date, created_at }) => (
      <div className="ticket" key={ticket_no}>
        <div className="ticket-properties">
          <div className="property-key">Ticket #</div>
          <div className="property-value">{ticket_no}</div>
        </div>
        <div className="ticket-properties">
          <div className="property-key">Created</div>
          <div className="property-value">{makePrettyDate(created_at)}</div>
        </div>
        <div className="ticket-properties">
          <div className="property-key">Published</div>
          <div className="property-value">{makePrettyDate(publish_date)}</div>
        </div>
        <div className="ticket-properties">
          <div className="property-key">Purge Date</div>
          <div className="property-value">{makePrettyDate(purge_date)}</div>
        </div>
        <div className="spacer" />
        <div className="viewer-link">
          <Link to={`../../tickets/${ticket_no}`}>See in Viewer</Link>
        </div>
      </div>
    ));
  }
  render() {
    return (
      <div className="facility-operator-list">
        <div className="app-title">Ticket Listing</div>
        <div className="tickets-list">{this.ticketList}</div>
      </div>
    );
  }
}

export const FacilityOperatorList = () => {
  const { facilityOperatorId } = useParams();
  return <BaseFacilityOperatorList facilityOperatorId={Number(facilityOperatorId)} />;
};
