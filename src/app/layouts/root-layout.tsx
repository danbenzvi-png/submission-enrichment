import { Outlet, useLocation } from "react-router";
import { TopNav } from "../components/top-nav";
import { DraftActionsProvider } from "../components/draft-context";
import { NavSlotProvider } from "../components/nav-slot-context";
import { TorchPanel, TorchToggle, TorchProvider } from "../components/torch-panel";

export function RootLayout() {
  const location = useLocation();
  const showTorch = location.pathname === "/model-output";

  return (
    <TorchProvider>
      <NavSlotProvider>
      <DraftActionsProvider>
        <div
          className="flex flex-col w-full"
          style={{
            height: "100vh",
            backgroundColor: "var(--bg-primary)",
            overflow: "hidden",
          }}
        >
          <TopNav />
          <div
            className="flex flex-1"
            style={{
              minHeight: 0,
              overflow: "hidden",
            }}
          >
            {/* Torch AI co-pilot sidebar — only on model output */}
            {showTorch && <TorchPanel />}

            {/* Main content area */}
            <div
              className="flex-1"
              style={{
                minWidth: 0,
                overflowY: "auto",
                overflowX: "hidden",
              }}
            >
              <Outlet />
            </div>
          </div>
        </div>

        {/* Floating toggle when panel is closed — only on model output */}
        {showTorch && <TorchToggle />}
      </DraftActionsProvider>
      </NavSlotProvider>
    </TorchProvider>
  );
}