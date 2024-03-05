import React from 'react';
import { Button, DialogBase, Select } from '@components';
import { Report } from '@types';
import { getBboxFromReport } from '@utils';

import { TicketViewerContext } from '../../contexts/TicketViewerContext';
import { SelectOption } from '../Select/Select';

import './TicketDialog.scss';

const DOWNLOAD_FORMAT_OPTIONS: SelectOption[] = [
  { label: 'GeoJSON', value: 'application/json' },
  { label: 'Shapefile', value: 'SHAPEZIP' },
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

interface Props {}

interface State {
  downloadFormat: SelectOption['value'];
}

export class TicketDialog extends React.Component<Props, State> {
  static contextType = TicketViewerContext;

  declare context: React.ContextType<typeof TicketViewerContext>;

  state = {
    downloadFormat: DOWNLOAD_FORMAT_OPTIONS[0].value,
  };

  submitTicketForm() {
    const form = document.getElementById('#gsoc-form') as HTMLFormElement;
    form?.submit();
  }

  downloadData = (typename: string) => {
    if (!this.context.report) return;

    const { report, ticketNumber } = this.context;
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
    return <span className="material-symbols-outlined">info</span>;
  }

  get facilityOperatorTable() {
    const numFeaturesByOwner = getNumFeaturesByOwner(this.context.report);

    return (
      <div className="fo-table">
        <table>
          <caption>Dataset Owners</caption>
          <thead>
            <tr>
              <th>Owner Name</th>
              <th>Number of Features</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(numFeaturesByOwner).map(([name, numFeatures]) => (
              <tr key={name}>
                <td>{name}</td>
                <td>{numFeatures}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  get gsocTicketForm() {
    return (
      <div>
        <div className="section-title">Links</div>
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
      </div>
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

  get downloadButtons() {
    if (!this.context.report) return null;

    return (
      <div>
        <div className="section-title">Downloads</div>
        <div className="download-buttons">
          <Select
            options={DOWNLOAD_FORMAT_OPTIONS}
            defaultValue={DOWNLOAD_FORMAT_OPTIONS[0]}
            onChange={this.onDownloadFormatChange}
          />
          <Button iconName="Download" onClick={this.downloadPoints}>
            Download Points
          </Button>
          <Button iconName="Download" onClick={this.downloadPolygons}>
            Download Polygons
          </Button>
          <Button iconName="Download" onClick={this.downloadLines}>
            Download Lines
          </Button>
        </div>
      </div>
    );
  }

  get content() {
    return (
      <div className="flex-container">
        {this.gsocTicketForm}
        {this.ticketMetadata}
        {this.facilityOperatorTable}
        {this.downloadButtons}
      </div>
    );
  }

  render() {
    return (
      <DialogBase
        className={'ticket-dialog'}
        icon={<span className="material-symbols-outlined">info</span>}
        title={'Ticket Info'}
        trigger={this.trigger}
        content={this.content}
      />
    );
  }
}
