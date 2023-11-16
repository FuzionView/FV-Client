import React from 'react';
import { BASEMAPS, LAYERS } from '@constants';
import { BasemapStack, FacilityOperator, LayerStack, Message, Report, TicketFeature } from '@types';
import { FeatureCollection, Polygon } from 'geojson';

export interface AppContextType {
  ticketNumber: number | null;
  layers: LayerStack;
  basemaps: BasemapStack;
  report: Report | null;
  facilityOperators: FacilityOperator[];
  features: [FeatureCollection, FeatureCollection, FeatureCollection] | null;
  ticketGeom: TicketFeature | null;
  bufferGeom: Polygon | null;
  messages: Message[];
}

export const DEFAULT_CONTEXT_VALUE: AppContextType = {
  basemaps: { ...BASEMAPS },
  bufferGeom: null,
  facilityOperators: [],
  features: null,
  layers: { ...LAYERS },
  messages: [],
  report: null,
  ticketGeom: null,
  ticketNumber: null,
};

export const AppContext = React.createContext(DEFAULT_CONTEXT_VALUE);
