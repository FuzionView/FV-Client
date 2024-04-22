import { AllTicketsGeoJSON, DatasetProvider, Report, ReportError, TicketFeature } from '@types';
import { getWMSbbox } from '@utils';
import { FeatureCollection } from 'geojson';

import { getBboxFromReport } from '../utils/getBboxFromReport';
import { getProxyPrefix } from '../utils/getProxyPrefix';

const requestPrefix = getProxyPrefix();

const BASE_WMS_OPTIONS = {
  outputFormat: 'application/json',
  request: 'GetFeature',
  service: 'WFS',
  srsname: 'EPSG:4326',
  version: '1.1.0',
};

/** Fetches report for a single ticket */
export const fetchReport = async (ticketNumber: string): Promise<Report | ReportError> => {
  const endpoint = `${requestPrefix}/api/tickets/${ticketNumber}/report.json`;

  return fetch(endpoint).then((response) => response.json());
};

/** Fetches the ticket boundary polygon */
export const fetchTicketGeom = async (report: Report): Promise<TicketFeature> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WMS_OPTIONS,
    bbox,
    typename: 'ms:tickets-real',
  };
  const queryString = new URLSearchParams(options);
  const endpoint = `${requestPrefix}/api/tickets/${report.ticket_number}/wms?${queryString}`;

  return fetch(endpoint).then((response) => response.json());
};

export const fetchPoints = async (report: Report): Promise<FeatureCollection> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WMS_OPTIONS,
    bbox,
    typename: 'ms:features_points',
  };

  const queryString = new URLSearchParams(options);
  const endpoint = `${requestPrefix}/api/tickets/${report.ticket_number}/wms?${queryString}`;

  return fetch(endpoint).then((response) => response.json());
};

export const fetchPolygons = async (report: Report): Promise<FeatureCollection> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WMS_OPTIONS,
    bbox,
    typename: 'ms:features_polygons',
  };

  const queryString = new URLSearchParams(options);
  const endpoint = `${requestPrefix}/api/tickets/${report.ticket_number}/wms?${queryString}`;

  return fetch(endpoint).then((response) => response.json());
};

export const fetchLines = async (report: Report): Promise<FeatureCollection> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WMS_OPTIONS,
    bbox,
    typename: 'ms:features_lines',
  };

  const queryString = new URLSearchParams(options);
  const endpoint = `${requestPrefix}/api/tickets/${report.ticket_number}/wms?${queryString}`;

  return fetch(endpoint).then((response) => response.json());
};

export const fetchDataProviderTickets = async (providerId: string): Promise<DatasetProvider> => {
  const endpoint = `${requestPrefix}/api/owners/${providerId}/status`;
  return fetch(endpoint, {
    headers: {
      Accept: 'application/json',
    },
  }).then((response) => response.json());
};

export const fetchAllTickets = async (): Promise<AllTicketsGeoJSON> => {
  const endpoint = `${requestPrefix}/tickets.json`;
  return fetch(endpoint).then((response) => response.json());
};
