import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { Globe } from "lucide-react";
import {
  GuidewireLogo,
  SalesforceLogo,
  GoogleDriveLogo,
  FederatoLogo,
  SixfoldLogo,
} from "./connector-logos";

export interface Connector {
  id: string;
  name: string;
  description: string;
  icon: ReactNode;
  category: string;
  status: "connected" | "disconnected" | "connecting";
  isCustom?: boolean;
}

const INITIAL_CONNECTORS: Connector[] = [
  {
    id: "guidewire",
    name: "Guidewire",
    description:
      "Sync enriched submission data and risk assessments directly into your Guidewire ClaimCenter or PolicyCenter workspace.",
    icon: <GuidewireLogo size={22} />,
    category: "Insurance Platform",
    status: "disconnected",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description:
      "Push enriched company profiles and litigation summaries to Salesforce CRM objects for pipeline tracking.",
    icon: <SalesforceLogo size={22} />,
    category: "CRM",
    status: "disconnected",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    description:
      "Export PDF and CSV reports directly to a shared Google Drive folder for team access and archival.",
    icon: <GoogleDriveLogo size={22} />,
    category: "Cloud Storage",
    status: "disconnected",
  },
  {
    id: "federato",
    name: "Federato",
    description:
      "Feed risk intelligence into Federato's RiskOps platform for real-time portfolio optimization and appetite matching.",
    icon: <FederatoLogo size={22} />,
    category: "RiskOps",
    status: "disconnected",
  },
  {
    id: "sixfold",
    name: "Sixfold",
    description:
      "Integrate with Sixfold's AI underwriting platform to enrich risk scoring models with Darrow litigation data.",
    icon: <SixfoldLogo size={22} />,
    category: "AI Underwriting",
    status: "disconnected",
  },
];

interface ConnectorsContextType {
  connectors: Connector[];
  connect: (id: string) => void;
  disconnect: (id: string) => void;
  addCustomConnector: (data: {
    name: string;
    description: string;
    category: string;
    webhookUrl: string;
  }) => void;
  removeConnector: (id: string) => void;
}

const ConnectorsContext = createContext<ConnectorsContextType | null>(null);

export function ConnectorsProvider({ children }: { children: ReactNode }) {
  const [connectors, setConnectors] = useState<Connector[]>(INITIAL_CONNECTORS);

  const connect = useCallback((id: string) => {
    setConnectors((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: "connecting" as const } : c
      )
    );
    setTimeout(() => {
      setConnectors((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status: "connected" as const } : c
        )
      );
    }, 1800);
  }, []);

  const disconnect = useCallback((id: string) => {
    setConnectors((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: "disconnected" as const } : c
      )
    );
  }, []);

  const addCustomConnector = useCallback(
    (data: {
      name: string;
      description: string;
      category: string;
      webhookUrl: string;
    }) => {
      const newConnector: Connector = {
        id: `custom-${Date.now()}`,
        name: data.name,
        description:
          data.description || `Custom integration with ${data.name}.`,
        icon: <Globe size={20} style={{ color: "var(--fg-tertiary)" }} />,
        category: data.category || "Custom",
        status: "disconnected",
        isCustom: true,
      };
      setConnectors((prev) => [...prev, newConnector]);
    },
    []
  );

  const removeConnector = useCallback((id: string) => {
    setConnectors((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return (
    <ConnectorsContext.Provider
      value={{ connectors, connect, disconnect, addCustomConnector, removeConnector }}
    >
      {children}
    </ConnectorsContext.Provider>
  );
}

export function useConnectors() {
  const ctx = useContext(ConnectorsContext);
  if (!ctx) {
    throw new Error("useConnectors must be used inside <ConnectorsProvider />");
  }
  return ctx;
}
