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
  tickets: Record<string, Ticket> | null;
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
    year: 'numeric',
  });

const requestPrefix = getProxyPrefix();

class BaseFacilityOperatorList extends React.Component<Props, State> {
  state: State = {
    ownerInfo: undefined,
  };

  componentDidMount() {
    this.fetchTicketsForOwner();
  }

  async fetchTicketsForOwner() {
    const { facilityOperatorId } = this.props;
    if (facilityOperatorId) {
      const response = await fetch(`${requestPrefix}/api/owners/${facilityOperatorId}/status`, {
        headers: {
          Accept: 'application/json',
        },
      });
      const ownerInfo = await response.json();
      this.setState({ ownerInfo });
    }
  }

  get ticketTable() {
    const { ownerInfo } = this.state;
    if (!ownerInfo) return null;

    return (
      <table>
        <thead>
          <tr>
            <th>Ticket Number</th>
            <th>Created</th>
            <th>Published</th>
            <th>Expires</th>
            <th>Ticket Type</th>
            <th>View in Map</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(ownerInfo.tickets ?? {}).map(([ticket_no, ticket]) => {
            const { created_at, publish_date, purge_date, ticket_type } = ticket;
            return (
              <tr key={ticket_no}>
                <td>{ticket_no}</td>
                <td>{makePrettyDate(created_at)}</td>
                <td>{makePrettyDate(publish_date)}</td>
                <td>{makePrettyDate(purge_date)}</td>
                <td>{ticket_type}</td>
                <td className="link-to-map">
                  <Link to={`../../ticket/${ticket_no}`}>
                    <i className="fg-map-share-alt" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  render() {
    return (
      <div className="facility-operators-page">
        {this.state.ownerInfo?.owner_name && <h1>{this.state.ownerInfo.owner_name}</h1>}
        <h2>Ticket Listing</h2>
        {this.ticketTable}
      </div>
    );
  }
}

export const FacilityOperators = () => {
  const { facilityOperatorId } = useParams();
  return <BaseFacilityOperatorList facilityOperatorId={Number(facilityOperatorId)} />;
};
