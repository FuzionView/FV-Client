import { BASEMAPS, LAYERS } from '@constants';
import {
  Alert,
  BasemapID,
  BasemapStack,
  LayerId,
  LayerStack,
  Message,
  MUMPFeature,
  Report,
  TicketFeature,
} from '@types';
import { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import { uniqueId } from 'lodash';
import { create } from 'zustand';
import { combine } from 'zustand/middleware';

export interface InitialState {
  alerts: Alert[];
  basemaps: BasemapStack;
  features?: FeatureCollection[];
  layers: LayerStack;
  messages: Message[];
  report?: Report;
  selectedFeature?: MUMPFeature;
  showAccuracyBuffer: boolean;
  ticketBufferGeom?: FeatureCollection<Polygon | MultiPolygon>;
  ticketGeom?: TicketFeature;
  ticketNumber?: string;
  zoom?: number;
}

const INITIAL_STATE: InitialState = {
  alerts: [],
  basemaps: { ...BASEMAPS },
  features: undefined,
  layers: { ...LAYERS },
  messages: [],
  report: undefined,
  selectedFeature: undefined,
  showAccuracyBuffer: true,
  ticketBufferGeom: undefined,
  ticketGeom: undefined,
  ticketNumber: undefined,
  zoom: undefined,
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
    clearAll: () => {
      set(INITIAL_STATE);
    },
    removeSelectedFeature: () => {
      set(() => ({
        selectedFeature: undefined,
      }));
    },
    setBasemaps: (basemaps: InitialState['basemaps']) => set(() => ({ basemaps })),
    setFeatures: (features: InitialState['features']) => set(() => ({ features })),
    setLayers: (layers: InitialState['layers']) => set(() => ({ layers })),
    setReport: (report: Report) => set(() => ({ report })),
    setSelectedFeature: (selectedFeature: MUMPFeature) => {
      set(() => ({
        selectedFeature,
      }));
    },
    setTicketBufferGeom: (ticketBufferGeom: InitialState['ticketBufferGeom']) =>
      set(() => ({ ticketBufferGeom })),
    setTicketGeom: (ticketGeom: InitialState['ticketGeom']) => set(() => ({ ticketGeom })),
    setTicketNumber: (ticketNumber: InitialState['ticketNumber']) => set(() => ({ ticketNumber })),
    setZoom: (zoom: InitialState['zoom']) => set(() => ({ zoom })),
    toggleAccuracyBuffer: () => {
      set((state) => ({
        ...state,
        showAccuracyBuffer: !state.showAccuracyBuffer,
      }));
    },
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
  })),
);

export type TicketViewerStore = typeof useTicketViewerStore;
