import { BASEMAPS, LAYERS } from '@constants';
import {
  Alert,
  BasemapID,
  BasemapStack,
  LayerId,
  LayerStack,
  Message,
  Report,
  TicketFeature,
} from '@types';
import { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import { uniqueId } from 'lodash';
import { create } from 'zustand';
import { combine } from 'zustand/middleware';

export interface InitialState {
  layers: LayerStack;
  basemaps: BasemapStack;
  bufferGeom?: FeatureCollection<Polygon | MultiPolygon>;
  messages: Message[];
  alerts: Alert[];
  ticketNumber?: string;
  report?: Report;
  ticketGeom?: TicketFeature;
  features?: FeatureCollection[];
}

const INITIAL_STATE: InitialState = {
  alerts: [],
  basemaps: { ...BASEMAPS },
  bufferGeom: undefined,
  features: undefined,
  layers: { ...LAYERS },
  messages: [],
  report: undefined,
  ticketGeom: undefined,
  ticketNumber: undefined,
};

export const useTicketViewerStore = create(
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
    setBasemaps: (basemaps: InitialState['basemaps']) => set(() => ({ basemaps })),
    setBufferGeom: (bufferGeom: InitialState['bufferGeom']) => set(() => ({ bufferGeom })),
    setFeatures: (features: InitialState['features']) => set(() => ({ features })),
    setLayers: (layers: InitialState['layers']) => set(() => ({ layers })),
    setReport: (report: Report) => set(() => ({ report })),
    setTicketGeom: (ticketGeom: InitialState['ticketGeom']) => set(() => ({ ticketGeom })),
    setTicketNumber: (ticketNumber: InitialState['ticketNumber']) => set(() => ({ ticketNumber })),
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
    toggleLayer: (id: LayerId) =>
      set((state) => ({
        layers: {
          ...state.layers,
          [id]: {
            ...state.layers[id],
            visible: !state.layers[id].visible,
          },
        },
      })),
    clearAll: () => {
      set(INITIAL_STATE);
    },
  })),
);

export type TicketViewerStore = typeof useTicketViewerStore;
