import { BBox } from '@types';

export const getWMSbbox = (bbox: BBox): string => [...bbox, 'EPSG:3857'].join(',');
