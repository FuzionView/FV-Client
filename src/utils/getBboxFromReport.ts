import { Report } from '@types';

export const getBboxFromReport = (report: Report): [number, number, number, number] =>
  report.map_bbox.replace(/BBOX=/g, '').split('%2C').map(Number) as [
    number,
    number,
    number,
    number,
  ];
