import { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from 'geojson';

export interface Layer {
  id: LayerId;
  visible: boolean;
  color: string;
  name: string;
  owners: Owner[];
}
// TODO: verify that all of these match API
// TODO: This is a configurable list by the system admin,
//       it can't be assumed to be static.
export type LayerId =
  | 'comm_cable_conduit'
  | 'electric'
  | 'oil_gas_steam'
  | 'potable_water'
  | 'reclaimed_water'
  | 'reference'
  | 'sewers_drains'
  | 'survey';

export type LayerStack = Record<LayerId, Layer>;

export interface Owner {
  datasets: { name: string; num_features: number }[];
  name: string;
}

export type ReportLayer = Pick<Layer, 'color' | 'owners' | 'name'>;

export interface Report {
  map_bbox: string;
  summary_stats: Record<LayerId, ReportLayer>;
  ticket_number: string;
  ticket_type: string;
  ticket_type_color: string;
  ticket_type_desc: string;
  ticket_url: string;
}

export interface ReportError {
  error: 'invalid_ticket';
  status: 'error';
}

export interface FacilityOperator {
  district: string;
  company_name: string;
  marking_concerns: string;
  damage: string;
  customer_service: string;
  utility_types: string;
  status: string;
}

export type BBox = [number, number, number, number];
export type LeafletBBox = [[number, number], [number, number]];

export interface MUMPFeatureProperties {
  accuracy_class: string;
  color_hex: string;
  color_mapserv: string;
  dataset_name: string;
  depth: string;
  description: string;
  feature_class_code: string;
  feature_class_name: string;
  feature_class: string;
  id: string;
  owner_name: string;
  size: string;
  status: string;
  ticket_no: string;
  updated_at: string;
}

export type MUMPFeature = Feature<Geometry, MUMPFeatureProperties>;

export type FeaturesByFeatureClass = Record<string, MUMPFeature[]>;

export type TicketFeature = FeatureCollection<
  Polygon,
  {
    id: string;
    ticket_no: string;
    buffered_geom: string;
    publish_date: string;
    purge_date: string;
    is_latest: string;
    created_at: string;
  }
>;

export type BasemapID = 'osm' | 'aerial';
export interface Basemap {
  id: BasemapID;
  name: string;
  visible: boolean;
}
export type BasemapStack = Record<BasemapID, Basemap>;

export interface Message {
  id: string;
  className?: string;
  intent?: 'info' | 'error' | 'warning' | 'loading';
  title: string;
  content: React.ReactNode | string;
}

export interface Alert {
  id: string;
  title: string;
  description: string;
}

/** Dataset Owner Response Types */
interface Dataset {
  attempt: number;
  elapsed_time: number;
  feature_count: number;
  name: string;
  status: string;
}

interface DatasetProviderTicket {
  created_at: string;
  datasets: Record<string, Dataset>;
  feature_count: number;
  publish_date: string;
  purge_date: string;
  ticket_type: string;
}

export interface DatasetProvider {
  owner_id: string;
  owner_name: string;
  tickets: Record<string, DatasetProviderTicket> | null;
}

/** Admin interface types */
interface TicketProperties {
  dataset_count: number;
  dataset_success_count: number;
  feature_count: number;
  publish_date: string;
  purge_date: string;
  ticket_no: string;
  ticket_type: string;
  ticket_type_color: string;
  ticket_type_desc: string;
}

type AllTicketsFeature = Feature<MultiPolygon, TicketProperties>;

export interface AllTicketsGeoJSON {
  features: AllTicketsFeature[];
}
