import React from 'react';
import { FacilityOperator, LayerStack, Report } from '@types';

export interface AppContextType {
  ticketNumber: number | null;
  layers: LayerStack;
  report: Report | null;
  facilityOperators: FacilityOperator[];
}

export const DEFAULT_CONTEXT_VALUE: AppContextType = {
  ticketNumber: null,
  layers: [],
  report: null,
  facilityOperators: [],
};

export const AppContext = React.createContext(DEFAULT_CONTEXT_VALUE);
