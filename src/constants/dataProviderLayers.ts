import { LayerStack } from '@types';

export const DATA_PROVIDER_LAYERS: LayerStack = {
  tickets: {
    color: '#000000',
    id: 'tickets',
    name: 'Tickets',
    visible: false,
  },
  comm_cable_conduit: {
    color: '#d3722e',
    id: 'comm_cable_conduit',
    name: 'Communications, Cable, Conduit',
    visible: false,
  },
  electric: {
    color: '#ff0000',
    id: 'electric',
    name: 'Electric',
    visible: false,
  },
  oil_gas_steam: {
    color: '#f8ef00',
    id: 'oil_gas_steam',
    name: 'Oil, Gas, Steam',
    visible: false,
  },
  potable_water: {
    color: '#116cb3',
    id: 'potable_water',
    name: 'Potable Water',
    visible: false,
  },
  reclaimed_water: {
    color: '#96457d',
    id: 'reclaimed_water',
    name: 'Reclaimed Water',
    visible: false,
  },
  reference: {
    color: '#808080',
    id: 'reference',
    name: 'Reference',
    visible: false,
  },
  sewers_drains: {
    color: '#31913a',
    id: 'sewers_drains',
    name: 'Sewers, Drains',
    visible: false,
  },
  survey: {
    color: '#f3b0c4',
    id: 'survey',
    name: 'Survey',
    visible: false,
  },
};
