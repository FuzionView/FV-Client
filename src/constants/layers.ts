import { LayerStack } from '@types';

export const LAYERS: LayerStack = {
  comm_cable_conduit: {
    color: '#d3722e',
    id: 'comm_cable_conduit',
    name: 'Communications, Cable, Conduit',
    visible: false,
    owners: [],
  },
  electric: {
    color: '#ff0000',
    id: 'electric',
    name: 'Electric',
    visible: false,
    owners: [],
  },
  reference: {
    color: '#808080',
    id: 'reference',
    name: 'Reference',
    visible: false,
    owners: [],
  },
  sewers_drains: {
    color: '#31913a',
    id: 'sewers_drains',
    name: 'Sewers, Drains',
    visible: false,
    owners: [],
  },
  survey: {
    color: '#f3b0c4',
    id: 'survey',
    name: 'Survey',
    visible: false,
    owners: [],
  },
  // still need ID and color info for these three
  oil_gas_steam: {
    id: 'oil_gas_steam',
    name: 'Oil, Gas, Steam',
    color: '#dddddd',
    visible: false,
    owners: [],
  },
  potable_water: {
    id: 'potable_water',
    name: 'Potable Water',
    color: '#dddddd',
    visible: false,
    owners: [],
  },
  reclaimed_water: {
    id: 'reclaimed_water',
    name: 'Reclaimed Water',
    color: '#dddddd',
    visible: false,
    owners: [],
  },
};
