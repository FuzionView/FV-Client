import { Report, TicketFeature } from '@types';
import { getWMSbbox, RequestCache } from '@utils';
import { FeatureCollection } from 'geojson';

import { getBboxFromReport } from './getBboxFromReport';
import { getProxyPrefix } from './getProxyPrefix';

const requestPrefix = getProxyPrefix();

const BASE_WMS_OPTIONS = {
  outputFormat: 'application/json',
  request: 'GetFeature',
  service: 'WFS',
  srsname: 'EPSG:4326',
  version: '1.1.0',
};

/** Fetches report for a single ticket */
export const fetchReport = async (
  ticketNumber: number,
  requestCache: RequestCache,
): Promise<Report | null> => {
  const endpoint = `${requestPrefix}/tickets/${ticketNumber}/report.json`;

  return requestCache.getData(endpoint);
};

/** Fetches the ticket boundary polygon */
export const fetchTicketGeom = async (
  report: Report,
  requestCache: RequestCache,
): Promise<TicketFeature | null> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WMS_OPTIONS,
    bbox,
    typename: 'ms:tickets-real',
  };
  const queryString = new URLSearchParams(options);
  const endpoint = `${requestPrefix}/tickets/${report.ticket_number}/wms?${queryString}`;

  return requestCache.getData(endpoint);
};

export const fetchPoints = async (
  report: Report,
  requestCache: RequestCache,
): Promise<FeatureCollection | null> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WMS_OPTIONS,
    bbox,
    typename: 'ms:features_points',
  };

  const queryString = new URLSearchParams(options);
  const endpoint = `${requestPrefix}/tickets/${report.ticket_number}/wms?${queryString}`;

  return requestCache.getData(endpoint);
};

export const fetchPolygons = async (
  report: Report,
  requestCache: RequestCache,
): Promise<FeatureCollection | null> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WMS_OPTIONS,
    bbox,
    typename: 'ms:features_polygons',
  };

  const queryString = new URLSearchParams(options);
  const endpoint = `${requestPrefix}/tickets/${report.ticket_number}/wms?${queryString}`;

  return requestCache.getData(endpoint);
};

export const fetchLines = async (
  report: Report,
  requestCache: RequestCache,
): Promise<FeatureCollection | null> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WMS_OPTIONS,
    bbox,
    typename: 'ms:features_lines',
  };

  const queryString = new URLSearchParams(options);
  const endpoint = `${requestPrefix}/tickets/${report.ticket_number}/wms?${queryString}`;

  return requestCache.getData(endpoint);
};
