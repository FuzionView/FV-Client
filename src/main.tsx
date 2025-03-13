import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { Theme } from '@radix-ui/themes';
import { router } from '@router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import '@styles/main.scss';
import '@radix-ui/themes/styles.css';

const queryClient = new QueryClient();

const originalError = console.error;
console.error = (message, ...args) => {
  // Suppress warning about useLayoutEffect, which gets triggered when we render
  // popups for leaflet via `renderToString` (which require strings, rather than
  // react nodes)
  if (message && message.includes('useLayoutEffect does nothing on the server')) {
    return;
  }

  originalError(message, ...args);
};

ReactDOM.createRoot(document.getElementById('root') as Element).render(
  <QueryClientProvider client={queryClient}>
    <Theme className="app-theme">
      <RouterProvider router={router} />
    </Theme>
  </QueryClientProvider>,
);
