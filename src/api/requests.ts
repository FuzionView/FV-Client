import { MINNESOTA_BBOX } from '@constants';
import { AllTicketsGeoJSON, DatasetProvider, Report, ReportError, TicketFeature } from '@types';
import { getWMSbbox } from '@utils';
import axios from 'axios';
import { FeatureCollection } from 'geojson';
import { LatLng } from 'leaflet';

import { getApiPrefix } from '../utils/getApiPrefix';
import { getBboxFromReport } from '../utils/getBboxFromReport';

const requestPrefix = getApiPrefix();

const BASE_WFS_OPTIONS = {
  outputFormat: 'application/json',
  request: 'GetFeature',
  service: 'WFS',
  srsname: 'EPSG:4326',
  version: '1.1.0',
};

/** Fetches report for a single ticket */
export const fetchReport = async (ticketNumber: string): Promise<Report | ReportError> => {
  const endpoint = `${requestPrefix}/api/tickets/${ticketNumber}/report.json`;

  return axios(endpoint).then(({ data }) => data);
};

/** Fetches the ticket boundary polygon */
export const fetchTicketGeom = async (report: Report): Promise<TicketFeature> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WFS_OPTIONS,
    bbox,
    typename: 'ms:tickets-real',
  };
  const endpoint = `${requestPrefix}/api/tickets/${report.ticket_number}/wms`;

  return axios(endpoint, {
    params: options,
  }).then(({ data }) => data);
};

export const fetchPoints = async (report: Report): Promise<FeatureCollection> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WFS_OPTIONS,
    bbox,
    typename: 'ms:features_points',
  };

  const queryString = new URLSearchParams(options);
  const endpoint = `${requestPrefix}/api/tickets/${report.ticket_number}/wms?${queryString}`;

  return axios(endpoint, { params: options }).then(({ data }) => data);
};

export const fetchPolygons = async (report: Report): Promise<FeatureCollection> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WFS_OPTIONS,
    bbox,
    typename: 'ms:features_polygons',
  };

  const endpoint = `${requestPrefix}/api/tickets/${report.ticket_number}/wms`;

  return axios(endpoint, { params: options }).then(({ data }) => data);
};

export const fetchLines = async (report: Report): Promise<FeatureCollection> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WFS_OPTIONS,
    bbox,
    typename: 'ms:features_lines',
  };

  const endpoint = `${requestPrefix}/api/tickets/${report.ticket_number}/wms`;

  return axios(endpoint, { params: options }).then(({ data }) => data);
};

export const fetchDataProviderTickets = async (providerId: string): Promise<DatasetProvider> => {
  const endpoint = `${requestPrefix}/api/owners/${providerId}/status`;
  return axios(endpoint, {
    headers: {
      Accept: 'application/json',
    },
  }).then(({ data }) => data);
};

export const fetchAllTickets = async (): Promise<AllTicketsGeoJSON> => {
  const endpoint = `${requestPrefix}/tickets.json`;
  return fetch(endpoint).then((response) => response.json());
};

/** NOT USED - Fetches vector features for a given data provider */
export const fetchDataProviderTicketFeatures = async (
  providerId: string,
): Promise<FeatureCollection> => {
  const endpoint = `${requestPrefix}/api/owners/${providerId}/wms`;
  return axios(endpoint, {
    params: {
      ...BASE_WFS_OPTIONS,
      bbox: MINNESOTA_BBOX,
      srs: 'EPSG:4326',
      typename: 'tickets-real',
    },
  }).then(({ data }) => data);
};

export const fetchDataProviderFeatureAtPoint = async (dataProviderId: string, latLng: LatLng) => {
  const endpoint = `${requestPrefix}/api/owners/${dataProviderId}/wms`;
  const options = {
    cql_filter: `INTERSECTS(geom, POINT(${latLng.lng}, ${latLng.lat}))`,
    info_format: 'application/json',
    request: 'GetFeature',
    service: 'WFS',
    srsName: 'EPSG:4326',
    typeName: 'tickets-real',
    version: '1.0.0',
  };
  return axios(endpoint, {
    params: options,
  });
};
