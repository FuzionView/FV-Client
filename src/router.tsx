import {
  Admin,
  DataProviderMapPage,
  DataProviderTicketList,
  Landing,
  NotFound,
  TicketViewer,
} from '@pages';
import { createBrowserRouter, redirectDocument, RouteObject } from 'react-router-dom';

import { BASE_PATH } from './config';

const routes: RouteObject[] = [
  {
    element: <Landing />,
    loader: () => {
      // Handles legacy format for specifying ticket and redirects to correct
      // route
      const queryParams = new URLSearchParams(window.location.search);
      const legacyTicketNumber = queryParams.get('ticketNumber');
      if (legacyTicketNumber) {
        return redirectDocument(`${BASE_PATH}ticket/${legacyTicketNumber}`);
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
    element: <DataProviderTicketList />,
    path: '/ticket-list/:dataProviderId',
  },
  {
    element: <DataProviderMapPage />,
    path: '/data-provider-map/:dataProviderId',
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

export const router = createBrowserRouter(routes, { basename: BASE_PATH });
