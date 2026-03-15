import { createBrowserRouter, RouterProvider } from 'react-router';
import routes from './app/routes';
import { ConnectorsProvider } from './app/components/connectors-context';
import { PeerConfigProvider } from './app/components/peer-config-context';

const router = createBrowserRouter(routes);

export default function App() {
  return (
    <ConnectorsProvider>
      <PeerConfigProvider>
        <RouterProvider router={router} />
      </PeerConfigProvider>
    </ConnectorsProvider>
  );
}
