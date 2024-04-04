import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { Theme } from '@radix-ui/themes';
import { router } from '@router';

import '@styles/main.scss';
import '@radix-ui/themes/styles.css';

ReactDOM.createRoot(document.getElementById('root') as Element).render(
  <Theme className="app-theme">
    <RouterProvider router={router} />
  </Theme>,
);
