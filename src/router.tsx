import { createBrowserRouter, redirectDocument, RouteObject } from 'react-router-dom';
import { Admin, DataProviders, Landing, NotFound, TicketViewer } from '@pages';

export const getBaseName = (): string => {
  const { hostname, pathname, port } = window.location;

  const isSharedGeoPublic = new RegExp(/uumpt\.sharedgeo\.net/g).test(hostname);
  const isSharedGeoDocker = port === '4443';

  let base = '/';
  if (isSharedGeoPublic || isSharedGeoDocker) {
    base = '/dist';
  }

  // router debug info
  console.log(`
    --Router Debug--
    hostname: ${hostname}
    pathname: ${pathname}
    port: ${port}
    Basename for Router: ${base}
    ----------------
  `);

  return base;
};

const routes: RouteObject[] = [
  {
    element: <Landing />,
    loader: () => {
      // Handles legacy format for specifying ticket and redirects to correct
      // route
      const queryParams = new URLSearchParams(window.location.search);
      const legacyTicketNumber = queryParams.get('ticketNumber');
      if (legacyTicketNumber) {
        return redirectDocument(`${getBaseName()}/ticket/${legacyTicketNumber}`);
      }
      return null;
    },
    path: '/',
  },
  {
    element: <TicketViewer />,
    path: '/ticket/:ticketNumber',
  },
  {
    element: <DataProviders />,
    path: '/data-provider/:dataProviderId',
  },
  {
    element: <Admin />,
    path: '/admin',
  },
  {
    element: <NotFound />,
    path: '*',
  },
];

export const router = createBrowserRouter(routes, { basename: getBaseName() });
