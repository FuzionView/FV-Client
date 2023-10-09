import React from 'react';
import { LayerStack, Report } from '@types';

export interface AppContextType {
  ticketNumber: number | null;
  layers: LayerStack;
  report: Report | null;
}

const LAYERS = [
  { name: 'Electric', id: 'electric', visible: true, color: '#e7001b' },
  {
    name: 'Gas, Oil, and Propane',
    id: 'gasOilPropane',
    visible: true,
    color: '#e8bb17',
  },
  {
    name: 'Phone and Cable',
    id: 'phoneCable',
    visible: true,
    color: '#ef6d21',
  },
  { name: 'Water', id: 'water', visible: true, color: '#1d8bba' },
  { name: 'Sewer', id: 'sewer', visible: true, color: '#228b35' },
];

export const DEFAULT_CONTEXT_VALUE: AppContextType = {
  ticketNumber: null,
  layers: [...LAYERS],
  report: null,
};

export const AppContext = React.createContext(DEFAULT_CONTEXT_VALUE);
