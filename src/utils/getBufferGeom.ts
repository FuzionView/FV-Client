import { Polygon } from 'geojson';
// @ts-expect-error - no types for this project
import { reproject } from 'reproject';
import wkx from 'wkx';

/** Takes a WKB string and converts it into a GeoJSON (EPSG:4326) */
export const getBufferGeom = (bufferWKB: string) => {
  const bufferBuffer = Buffer.from(bufferWKB, 'hex'); // a Buffer that holds a buffer :P
  const bufferGeom = wkx.Geometry.parse(bufferBuffer).toGeoJSON() as Polygon;
  return reproject(bufferGeom, 'EPSG:3857', 'EPSG:4326');
};
