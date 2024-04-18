import { useMemo } from 'react';
import DataGrid from 'react-data-grid';

import { useFetchAllTickets } from '../api/hooks';

import './Admin.scss';
import 'react-data-grid/lib/styles.css';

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

export const Admin = () => {
  const { data } = useFetchAllTickets();
  const rows = useMemo(() => data?.features.map((f) => f.properties) ?? [], [data]);

  return (
    <div className="admin-page">
      <DataGrid columns={COLUMNS} rows={rows} />
    </div>
  );
};
