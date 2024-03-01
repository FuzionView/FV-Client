import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProxyPrefix } from '@utils';

import '@styles/main.scss';
import '@styles/facilityOperators.scss';

interface Dataset {
  attempt: number;
  elapsed_time: number;
  feature_count: number;
  name: string;
  status: string;
}

interface Ticket {
  created_at: string;
  datasets: Record<string, Dataset>;
  feature_count: number;
  publish_date: string;
  purge_date: string;
  ticket_type: string;
}

interface OwnerInfo {
  owner_id: string;
  owner_name: string;
  tickets: Record<string, Ticket>;
}

interface Props {
  facilityOperatorId: number;
}

interface State {
  ownerInfo: OwnerInfo | undefined;
}

const makePrettyDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-us', {
    day: 'numeric',
    month: 'short',
    weekday: 'long',
    year: 'numeric',
  });

const requestPrefix = getProxyPrefix();

class BaseFacilityOperatorList extends React.Component<Props, State> {
  state: State = {
    ownerInfo: undefined,
  };

  componentDidMount() {
    const { facilityOperatorId } = this.props;
    if (facilityOperatorId) {
      fetch(`${requestPrefix}/api/owners/1/status`, {
        headers: {
          Accept: 'application/json',
        },
      }).then((results) => {
        results.json().then((ownerInfo) => {
          this.setState({ ownerInfo });
        });
      });
    }
  }

  get ticketList() {
    const { ownerInfo } = this.state;
    if (!ownerInfo) return null;
    return Object.entries(ownerInfo.tickets).map(([ticket_no, ticket]) => {
      const { created_at, publish_date, purge_date, ticket_type } = ticket;
      return (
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
          <div className="ticket-properties">
            <div className="property-key">Ticket Type</div>
            <div className="property-value">{ticket_type}</div>
          </div>
          <div className="viewer-link">
            <Link to={`../../ticket/${ticket_no}`}>See in Viewer</Link>
          </div>
        </div>
      );
    });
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

export const FacilityOperators = () => {
  const { facilityOperatorId } = useParams();
  return <BaseFacilityOperatorList facilityOperatorId={Number(facilityOperatorId)} />;
};
