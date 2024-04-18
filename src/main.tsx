import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { Theme } from '@radix-ui/themes';
import { router } from '@router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import '@styles/main.scss';
import '@radix-ui/themes/styles.css';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root') as Element).render(
  <QueryClientProvider client={queryClient}>
    <Theme className="app-theme">
      <RouterProvider router={router} />
    </Theme>
  </QueryClientProvider>,
);
