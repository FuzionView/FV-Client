import { Link, useParams } from 'react-router-dom';
import { Box, Table } from '@radix-ui/themes';

import { useFetchDataProviderTickets } from '../api/hooks';

import './DataProviderTicketList.scss';

const makePrettyDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-us', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const DataProviderTicketList = () => {
  const { dataProviderId } = useParams();
  const { data } = useFetchDataProviderTickets(dataProviderId);

  return (
    <Box className="data-providers-page" p="4">
      {data?.owner_name && <h1>{data.owner_name}</h1>}
      <h2>Ticket Listing</h2>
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
          {Object.entries(data?.tickets ?? {}).map(([ticket_no, ticket]) => {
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
    </Box>
  );
};
