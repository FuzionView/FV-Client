import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Table } from '@radix-ui/themes';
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
      <Table.Root variant="surface">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell>Ticket Number</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Created</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Published</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Expires</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Ticket Type</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>View in Map</Table.ColumnHeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {Object.entries(ownerInfo.tickets ?? {}).map(([ticket_no, ticket]) => {
            const { created_at, publish_date, purge_date, ticket_type } = ticket;
            return (
              <Table.Row key={ticket_no}>
                <Table.Cell>{ticket_no}</Table.Cell>
                <Table.Cell>{makePrettyDate(created_at)}</Table.Cell>
                <Table.Cell>{makePrettyDate(publish_date)}</Table.Cell>
                <Table.Cell>{makePrettyDate(purge_date)}</Table.Cell>
                <Table.Cell>{ticket_type}</Table.Cell>
                <Table.Cell className="link-to-map">
                  <Link to={`../../ticket/${ticket_no}`}>
                    <i className="fg-map-share-alt" />
                  </Link>
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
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
