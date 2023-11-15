import React from 'react';
import { BasemapStack, FacilityOperator, LayerStack, Report, TicketFeature } from '@types';
import { FeatureCollection, Polygon } from 'geojson';
import { BASEMAPS, LAYERS } from '@constants';

export interface AppContextType {
  ticketNumber: number | null;
  layers: LayerStack;
  basemaps: BasemapStack;
  report: Report | null;
  facilityOperators: FacilityOperator[];
  features: [FeatureCollection, FeatureCollection, FeatureCollection] | null;
  ticketGeom: TicketFeature | null;
  bufferGeom: Polygon | null;
}

export const DEFAULT_CONTEXT_VALUE: AppContextType = {
  facilityOperators: [],
  // TODO: this should default to DEFAULT_LAYERS
  layers: { ...LAYERS },
  basemaps: { ...BASEMAPS },
  report: null,
  ticketNumber: null,
  features: null,
  ticketGeom: null,
  bufferGeom: null,
};

export const AppContext = React.createContext(DEFAULT_CONTEXT_VALUE);
