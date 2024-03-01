import React from 'react';
import DataGrid from 'react-data-grid';
import { getProxyPrefix } from '@utils';
import { Feature, MultiPolygon } from 'geojson';

import '@styles/admin.scss';
import 'react-data-grid/lib/styles.css';

interface TicketProperties {
  dataset_count: number;
  dataset_success_count: number;
  feature_count: number;
  publish_date: string;
  purge_date: string;
  ticket_no: string;
  ticket_type: string;
  ticket_type_color: string;
  ticket_type_desc: string;
}
type TicketFeature = Feature<MultiPolygon, TicketProperties>;
interface TicketGeoJSON {
  features: TicketFeature[];
}

interface Props {}

interface State {
  tickets: TicketGeoJSON | undefined;
}

const COLUMNS = [
  { key: 'ticket_no', name: 'Ticket Number' },
  { key: 'ticket_type', name: 'Ticket Type' },
  { key: 'dataset_count', name: 'dataset_count' },
  { key: 'dataset_success_count', name: 'dataset_success_count' },
  { key: 'feature_count', name: 'feature_count' },
  { key: 'publish_date', name: 'publish_date' },
  { key: 'purge_date', name: 'purge_date' },
  { key: 'ticket_type_color', name: 'ticket_type_color' },
  { key: 'ticket_type_desc', name: 'ticket_type_desc' },
];

const requestPrefix = getProxyPrefix();

class Admin extends React.Component<Props, State> {
  state: State = {
    tickets: undefined,
  };

  componentDidMount() {
    this.fetchTickets();
  }

  async fetchTickets() {
    const response = await fetch(`${requestPrefix}/tickets.json`);
    const tickets = await response.json();
    this.setState({ tickets });
  }

  get rows() {
    return this.state.tickets?.features.map((f) => f.properties) ?? [];
  }

  render() {
    return (
      <div className="admin-page">
        <DataGrid columns={COLUMNS} rows={this.rows} />
      </div>
    );
  }
}

export { Admin };
