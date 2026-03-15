import { RouterProvider } from "react-router";
import { router } from "./routes";
import { ConnectorsProvider } from "./components/connectors-context";
import { PeerConfigProvider } from "./components/peer-config-context";

export default function App() {
  return (
    <ConnectorsProvider>
      <PeerConfigProvider>
        <RouterProvider router={router} />
      </PeerConfigProvider>
    </ConnectorsProvider>
  );
}