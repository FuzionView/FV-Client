import { createHashRouter, redirectDocument, RouteObject } from 'react-router-dom';
import { Admin, FacilityOperators, Landing, NotFound, TicketViewer } from '@pages';

export const getBaseName = (): string => {
  const { hostname, pathname } = window.location;
  const isGithub = new RegExp(/fuzionview\.github\.io/g).test(hostname);
  const isSharedGeo = new RegExp(/uumpt\.sharedgeo\.net/g).test(hostname);
  const isLocal = new RegExp(/localhost/g).test(hostname);

  let base = '/';
  if (isSharedGeo) {
    base = '/dist/';
  }
  if (isGithub) {
    const match = pathname.match(/FV-client-demo\/versions\/v.*\//g);
    if (match && match[0]) {
      base = `/${match[0]}`;
    }
  }

  // router debug info
  console.log(`
    --Router Debug--
    Github: ${isGithub}
    SharedGeo: ${isSharedGeo}
    Localhost: ${isLocal}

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
        return redirectDocument(`${getBaseName()}#/ticket/${legacyTicketNumber}`);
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
    element: <FacilityOperators />,
    path: '/facility-operator/:facilityOperatorId',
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

export const router = createHashRouter(routes);
