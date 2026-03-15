import { createBrowserRouter } from "react-router";
import { RootLayout } from "./layouts/root-layout";
import { StartingScreen } from "./pages/starting-screen";
import { EntityValidation } from "./pages/entity-validation";
import { EntityTree } from "./pages/entity-tree";
import { ModelOutput } from "./pages/model-output";
import { CaseInsightDetail } from "./pages/case-insight-detail";
import { NotFound } from "./pages/not-found";
import { PeerCriteria } from "./pages/peer-criteria";
import { PeerGroup } from "./pages/peer-group";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: StartingScreen },
      { path: "entity-validation", Component: EntityValidation },
      { path: "entity-tree", Component: EntityTree },
      { path: "model-output", Component: ModelOutput },
      { path: "case-insight/:checkId", Component: CaseInsightDetail },
      { path: "peer-criteria", Component: PeerCriteria },
      { path: "peer-group", Component: PeerGroup },
      { path: "*", Component: NotFound },
    ],
  },
]);