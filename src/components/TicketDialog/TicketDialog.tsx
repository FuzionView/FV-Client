import React from 'react';
import { DialogBase, Select, SelectOption } from '@components';
import { Button, Flex, Heading, IconButton, Table, Tooltip } from '@radix-ui/themes';
import { useTicketViewerStore } from '@store';
import { Report } from '@types';
import { getBboxFromReport } from '@utils';

const DOWNLOAD_FORMAT_OPTIONS: SelectOption[] = [
  { label: 'GeoJSON', value: 'application/json' },
  { label: 'Shapefile', value: 'SHAPEZIP' },
  { label: 'GeoPackage', value: 'application/geopackage+sqlite3' },
];

const BASE_DOWNLOAD_OPTIONS = {
  request: 'GetFeature',
  service: 'WFS',
  srsname: 'EPSG:4326',
  version: '1.1.0',
};

const getNumFeaturesByOwner = (report: Report | null) =>
  Object.values(report?.summary_stats ?? {}).reduce(
    (prev, utilityInfo) => {
      utilityInfo.owners.forEach((owner) => {
        prev[owner.name] ??= 0;
        prev[owner.name] += owner.datasets.reduce((total, d) => total + d.num_features, 0);
      });
      return prev;
    },
    {} as Record<string, number>,
  );

interface Props {
  report?: Report;
  ticketNumber?: string;
}

interface State {
  downloadFormat: SelectOption['value'];
}

class TicketDialogBase extends React.Component<Props, State> {
  state = {
    downloadFormat: DOWNLOAD_FORMAT_OPTIONS[0].value,
  };

  submitTicketForm() {
    const form = document.getElementById('#gsoc-form') as HTMLFormElement;
    form?.submit();
  }

  downloadData = (typename: string) => {
    if (!this.props.report) return;

    const { report, ticketNumber } = this.props;
    const rawBbox = getBboxFromReport(report);
    const bbox = [...rawBbox, 'EPSG:3857'].join(',');
    const options = {
      ...BASE_DOWNLOAD_OPTIONS,
      bbox,
      outputFormat: this.state.downloadFormat,
      typename,
    };
    const queryString = new URLSearchParams(options);

    window.open(`https://uumpt.sharedgeo.net/tickets/${ticketNumber}/wms?${queryString}`);
  };

  onDownloadFormatChange = (value: string) => {
    this.setState({
      downloadFormat: value,
    });
  };

  downloadPoints = () => this.downloadData('ms:features_points');

  downloadPolygons = () => this.downloadData('ms:features_polygons');

  downloadLines = () => this.downloadData('ms:features_lines');

  get trigger() {
    return (
      <IconButton
        size="4"
        variant="surface"
        color="gray"
        aria-label="Open Ticket Information Dialog"
      >
        <Tooltip content="Ticket Info" side="left" sideOffset={16}>
          <span className="material-symbols-outlined">info</span>
        </Tooltip>
      </IconButton>
    );
  }

  get datasetProviderTable() {
    if (!this.props.report) return null;

    const numFeaturesByOwner = getNumFeaturesByOwner(this.props.report);

    return (
      <Flex gap="1" direction="column">
        <Heading size="4">Dataset Providers</Heading>
        <Table.Root variant="surface">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Owner Name</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Number of Features</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {Object.entries(numFeaturesByOwner).map(([name, numFeatures]) => (
              <Table.Row key={name}>
                <Table.Cell>{name}</Table.Cell>
                <Table.Cell>{numFeatures}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Flex>
    );
  }

  get links() {
    return (
      <Flex direction={'column'} gap="1">
        <Heading size="4">Links</Heading>
        <Flex gap="1" wrap="wrap">
          <form
            target="_blank"
            action="https://www.searchandstatus.com/morecApp/servlet/SearchAndStatus"
            method="post"
            id="gsoc-form"
          >
            <input type="hidden" name="ticketNumber" value={String(this.props.ticketNumber)} />
            <input type="hidden" name="db" value="mn" />
            <input type="hidden" name="Search" value="Search" />
            <Button onClick={this.submitTicketForm} variant="soft">
              <span className="material-symbols-outlined">quick_reference_all</span>
              View GSOC Ticket
            </Button>
          </form>
          <a href="https://fuzionview.github.io/FV-Docs/">
            <Button variant="soft">
              <span className="material-symbols-outlined">help</span>
              Help
            </Button>
          </a>
        </Flex>
      </Flex>
    );
  }

  get ticketMetadata() {
    return (
      <Flex gap="1" direction="column">
        <Heading size="4">Ticket Information</Heading>
        <Table.Root variant="surface">
          <Table.Body>
            <Table.Row>
              <Table.RowHeaderCell>Ticket Number</Table.RowHeaderCell>
              <Table.RowHeaderCell>{this.props.ticketNumber}</Table.RowHeaderCell>
            </Table.Row>
            <Table.Row>
              <Table.RowHeaderCell>Ticket Type</Table.RowHeaderCell>
              <Table.RowHeaderCell>{this.props.report?.ticket_type}</Table.RowHeaderCell>
            </Table.Row>
          </Table.Body>
        </Table.Root>
      </Flex>
    );
  }

  get downloadButtons() {
    if (!this.props.report) return null;

    return (
      <Flex gap="1" direction="column">
        <Heading size="4">Downloads</Heading>
        <Flex gap="1" wrap="wrap">
          <Select
            options={DOWNLOAD_FORMAT_OPTIONS}
            defaultValue={DOWNLOAD_FORMAT_OPTIONS[0]}
            onChange={this.onDownloadFormatChange}
          />
          <Button onClick={this.downloadPoints} variant="soft">
            <span className="material-symbols-outlined">Download</span>
            Points
          </Button>
          <Button onClick={this.downloadPolygons} variant="soft">
            <span className="material-symbols-outlined">Download</span>
            Polygons
          </Button>
          <Button onClick={this.downloadLines} variant="soft">
            <span className="material-symbols-outlined">Download</span>
            Lines
          </Button>
        </Flex>
      </Flex>
    );
  }

  get content() {
    return (
      <Flex gap="3" direction="column">
        {this.ticketMetadata}
        {this.datasetProviderTable}
        {this.downloadButtons}
        {this.links}
      </Flex>
    );
  }

  render() {
    return (
      <DialogBase
        className={'ticket-dialog'}
        icon={<span className="material-symbols-outlined">info</span>}
        title={'Information'}
        trigger={this.trigger}
        content={this.content}
      />
    );
  }
}

export const TicketDialog = () => {
  const ticketNumber = useTicketViewerStore((state) => state.ticketNumber);
  const report = useTicketViewerStore((state) => state.report);

  return <TicketDialogBase ticketNumber={ticketNumber} report={report} />;
};
