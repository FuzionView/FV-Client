export interface Layer {
  id: string;
  visible: boolean;
}

export type LayerStack = Layer[];

export type ReportLayerId = 'comm_cable_conduit' | 'electric' | 'reference' | 'sewers_drains';

export interface Owner {
  datasets: { name: string; num_features: number }[];
  name: string;
}

export interface ReportLayer {
  color: string;
  name: string;
  owners: Owner[];
}

export interface Report {
  map_bbox: string;
  summary_stats: Record<ReportLayerId, ReportLayer>;
  ticket_number: string;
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

export type BBox = [[number, number], [number, number]];
