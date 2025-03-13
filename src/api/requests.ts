import { AllTicketsGeoJSON, DatasetProvider, Report, ReportError, TicketFeature } from '@types';
import { getWMSbbox } from '@utils';
import axios from 'axios';
import { FeatureCollection } from 'geojson';
import { LatLngExpression } from 'leaflet';

import { getApiPrefix } from '../utils/getApiPrefix';
import { getBboxFromReport } from '../utils/getBboxFromReport';

const requestPrefix = getApiPrefix();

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

  return axios(endpoint).then(({ data }) => data);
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
  const endpoint = `${requestPrefix}/api/tickets/${report.ticket_number}/wms`;

  return axios(endpoint, {
    params: options,
  }).then(({ data }) => data);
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

  return axios(endpoint, { params: options }).then(({ data }) => data);
};

export const fetchPolygons = async (report: Report): Promise<FeatureCollection> => {
  const rawBbox = getBboxFromReport(report);
  const bbox = getWMSbbox(rawBbox);

  const options = {
    ...BASE_WMS_OPTIONS,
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
    ...BASE_WMS_OPTIONS,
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

export const fetchDataProviderFeatureAtPoint = async (
  dataProviderId: string,
  latLng: LatLngExpression,
  map: L.Map,
) => {
  const point = map.latLngToLayerPoint(latLng);
  const size = map.getSize();
  const bbox = map.getBounds().toBBoxString();

  const endpoint = `${requestPrefix}/api/owners/${dataProviderId}/wms`;
  const options = {
    service: 'WMS',
    version: '1.1.1',
    request: 'GetFeatureInfo',
    layers: 'tickets',
    styles: '',
    srs: 'EPSG:4326',
    bbox,
    width: size.x,
    height: size.y,
    query_layers: 'tickets',
    x: point.x,
    y: point.y,
    info_format: 'application/json',
  };
  return axios(endpoint, {
    params: options,
  }).then(({ data }) => data);
};
