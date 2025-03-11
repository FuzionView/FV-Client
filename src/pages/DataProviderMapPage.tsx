import { useMemo } from 'react';
import { AlertDialog, DataProviderMap, ToastContainer } from '@components';

import { DataProviderMenuBar } from '../components/DataProviderMenuBar/DataProviderMenuBar';
import { useDataProviderMapStore } from '../store/DataProviderMapStore';

import './DataProviderMapPage.scss';

export const DataProviderMapPage = () => {
  const basemaps = useDataProviderMapStore((state) => state.basemaps);
  const zoom = useDataProviderMapStore((state) => state.zoom);
  const alerts = useDataProviderMapStore((state) => state.alerts);

  const className = useMemo(() => {
    const currentBasemap = Object.values(basemaps).find((b) => b.visible);
    return [
      'data-provider-map-container',
      `basemap-${currentBasemap?.id ?? 'none'}`,
      `zoom-${zoom}`,
    ].join(' ');
  }, [basemaps, zoom]);

  return (
    <div className={className}>
      <DataProviderMenuBar />
      <DataProviderMap />
      <ToastContainer />
      {alerts.map((alert) => (
        <AlertDialog key={alert.id} {...alert} />
      ))}
    </div>
  );
};
