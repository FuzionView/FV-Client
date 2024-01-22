import React from 'react';
import { Button, DialogBase, Select } from '@components';
import { AppContext } from '@context';
import { getBboxFromReport } from '@utils';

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

interface Props {}

interface State {
  downloadFormat: SelectOption['value'];
}

export class TicketDialog extends React.Component<Props, State> {
  static contextType = AppContext;
  declare context: React.ContextType<typeof AppContext>;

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
    console.log(value);
  };

  downloadPoints = () => this.downloadData('ms:features_points');
  downloadPolygons = () => this.downloadData('ms:features_polygons');
  downloadLines = () => this.downloadData('ms:features_lines');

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
