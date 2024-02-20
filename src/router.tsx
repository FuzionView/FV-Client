import React from 'react';
import { createBrowserRouter, RouteObject } from 'react-router-dom';
import { FacilityOperatorList } from '@components';

import App from './App';

const routes: RouteObject[] = [
  {
    children: [
      {
        path: '/tickets/:ticketNumber',
      },
    ],
    element: <App />,
    path: '/',
  },
  {
    children: [{ element: <FacilityOperatorList />, path: ':facilityOperatorId' }],
    path: '/facility-operator',
  },
];

export const router = createBrowserRouter(routes);
