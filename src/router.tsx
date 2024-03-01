import { createBrowserRouter, redirect, RouteObject } from 'react-router-dom';
import { Admin, FacilityOperators, Landing, TicketViewer } from '@pages';

const routes: RouteObject[] = [
  {
    element: <Landing />,
    loader: () => {
      // Handles legacy format for specifying ticket and redirects to correct
      // route
      const queryParams = new URLSearchParams(window.location.search);
      const legacyTicketNumber = queryParams.get('ticketNumber');
      if (legacyTicketNumber) {
        return redirect(`/ticket/${legacyTicketNumber}`);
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
];

export const router = createBrowserRouter(routes);
