export interface Layer {
  id: string;
  visible: boolean;
}

export type LayerStack = Layer[];

export type ReportLayerId = 'comm_cable_conduit' | 'electric' | 'reference' | 'sewers_drains';

export interface ReportLayer {
  color: string;
  name: string;
  owners: {
    datasets: { name: string; num_features: number }[];
    name: string;
  }[];
}

export interface Report {
  map_bbox: string;
  summary_stats: Record<ReportLayerId, ReportLayer>;
  ticket_number: string;
}
