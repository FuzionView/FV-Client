import { useQuery } from '@tanstack/react-query';
import { AllTicketsGeoJSON, DatasetProvider, Report, TicketFeature } from '@types';
import { FeatureCollection } from 'geojson';

import {
  fetchAllTickets,
  fetchDataProviderTickets,
  fetchLines,
  fetchPoints,
  fetchPolygons,
  fetchReport,
  fetchTicketGeom,
} from './requests';

export const useFetchReport = (ticketNumber?: string) =>
  useQuery<Report>({
    enabled: !!ticketNumber,
    queryFn: () => fetchReport(ticketNumber as string),
    queryKey: ['report', ticketNumber],
  });

export const useFetchTicketGeom = (ticketNumber?: string, report?: Report | undefined) =>
  useQuery<TicketFeature>({
    enabled: !!ticketNumber && !!report,
    queryFn: () => fetchTicketGeom(report as Report),
    queryKey: ['ticket-geom', ticketNumber],
  });

export const useFetchFeatures = (ticketNumber?: string, report?: Report) =>
  useQuery<FeatureCollection[]>({
    enabled: !!ticketNumber && !!report,
    queryFn: () =>
      Promise.all([
        fetchPoints(report as Report),
        fetchPolygons(report as Report),
        fetchLines(report as Report),
      ]),
    queryKey: ['fetch-features', ticketNumber],
  });

export const useFetchDataProviderTickets = (providerId?: string) =>
  useQuery<DatasetProvider>({
    enabled: !!providerId,
    queryFn: () => fetchDataProviderTickets(providerId as string),
    queryKey: ['fetch-dataset-provider-tickets', providerId],
  });

export const useFetchAllTickets = () =>
  useQuery<AllTicketsGeoJSON>({
    queryFn: () => fetchAllTickets(),
    queryKey: ['fetch-all-tickets'],
  });
