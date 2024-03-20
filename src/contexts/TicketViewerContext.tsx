import React from 'react';
import { BASEMAPS, LAYERS } from '@constants';
import {
  Alert,
  BasemapStack,
  FacilityOperator,
  LayerStack,
  Message,
  Report,
  TicketFeature,
} from '@types';
import { FeatureCollection, Polygon } from 'geojson';

export interface TicketViewerContextType {
  ticketNumber: number | null;
  layers: LayerStack;
  basemaps: BasemapStack;
  report: Report | null;
  facilityOperators: FacilityOperator[];
  features: (FeatureCollection | null)[] | null;
  ticketGeom: TicketFeature | null;
  bufferGeom: Polygon | null;
  messages: Message[];
  alerts: Alert[];
}

export const DEFAULT_CONTEXT_VALUE: TicketViewerContextType = {
  alerts: [],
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

export const TicketViewerContext = React.createContext(DEFAULT_CONTEXT_VALUE);
