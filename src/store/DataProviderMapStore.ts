import { BASEMAPS } from '@constants';
import { Alert, BasemapID, BasemapStack, LayerStack, Message } from '@types';
import { uniqueId } from 'lodash';
import { create } from 'zustand';
import { combine } from 'zustand/middleware';

import { DATA_PROVIDER_LAYERS } from '../constants/dataProviderLayers';

export interface InitialState {
  alerts: Alert[];
  basemaps: BasemapStack;
  layers: LayerStack;
  messages: Message[];
  zoom?: number;
}

const INITIAL_STATE: InitialState = {
  alerts: [],
  basemaps: { ...BASEMAPS },
  layers: { ...DATA_PROVIDER_LAYERS },
  messages: [],
  zoom: undefined,
};

export const useDataProviderMapStore = create(
  combine(INITIAL_STATE, (set) => ({
    addAlert: (newAlert: Omit<Alert, 'id'>) =>
      set((state) => {
        const alertWithId = {
          ...newAlert,
          id: uniqueId(),
        };
        const alerts = [...state.alerts, alertWithId];
        return { alerts };
      }),
    addMessage: (newMessage: Omit<Message, 'id'>) =>
      set((state) => {
        const messageWithId = {
          ...newMessage,
          id: uniqueId(),
        };
        const messages = [...state.messages, messageWithId];
        return { messages };
      }),
    clearAll: () => {
      set(INITIAL_STATE);
    },
    setBasemaps: (basemaps: InitialState['basemaps']) => set(() => ({ basemaps })),
    setLayers: (layers: InitialState['layers']) => set(() => ({ layers })),
    setZoom: (zoom: InitialState['zoom']) => set(() => ({ zoom })),
    toggleBasemap: (id: BasemapID) =>
      set((state) => {
        const basemaps = {
          ...state.basemaps,
        };
        Object.keys(basemaps).forEach((basemapID) => {
          basemaps[basemapID as BasemapID].visible = false;
        });
        basemaps[id as BasemapID].visible = true;
        return { basemaps };
      }),
    toggleLayer: (id: string) =>
      set((state) => ({
        layers: {
          ...state.layers,
          [id]: {
            ...state.layers[id],
            visible: !state.layers[id].visible,
          },
        },
      })),
  })),
);

export type DataProviderMapStore = typeof useDataProviderMapStore;
