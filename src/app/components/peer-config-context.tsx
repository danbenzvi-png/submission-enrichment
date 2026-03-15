import { createContext, useContext, useState, ReactNode, useCallback } from "react";

interface PeerConfigContextType {
  isPeerConfigured: boolean;
  isPeerFlowOpen: boolean;
  peerFlowStep: "criteria" | "group" | null;
  openPeerFlow: () => void;
  closePeerFlow: () => void;
  setPeerFlowStep: (step: "criteria" | "group" | null) => void;
  completePeerConfiguration: () => void;
  resetPeerConfiguration: () => void;
}

const PeerConfigContext = createContext<PeerConfigContextType | undefined>(undefined);

export function PeerConfigProvider({ children }: { children: ReactNode }) {
  const [isPeerConfigured, setIsPeerConfigured] = useState(false);
  const [isPeerFlowOpen, setIsPeerFlowOpen] = useState(false);
  const [peerFlowStep, setPeerFlowStep] = useState<"criteria" | "group" | null>(null);

  const openPeerFlow = useCallback(() => {
    setIsPeerFlowOpen(true);
    setPeerFlowStep("criteria");
  }, []);

  const closePeerFlow = useCallback(() => {
    setIsPeerFlowOpen(false);
    setPeerFlowStep(null);
  }, []);

  const completePeerConfiguration = useCallback(() => {
    setIsPeerConfigured(true);
    closePeerFlow();
  }, [closePeerFlow]);

  const resetPeerConfiguration = useCallback(() => {
    setIsPeerConfigured(false);
    closePeerFlow();
  }, [closePeerFlow]);

  return (
    <PeerConfigContext.Provider
      value={{
        isPeerConfigured,
        isPeerFlowOpen,
        peerFlowStep,
        openPeerFlow,
        closePeerFlow,
        setPeerFlowStep,
        completePeerConfiguration,
        resetPeerConfiguration,
      }}
    >
      {children}
    </PeerConfigContext.Provider>
  );
}

export function usePeerConfig() {
  const context = useContext(PeerConfigContext);
  if (!context) {
    throw new Error("usePeerConfig must be used within PeerConfigProvider");
  }
  return context;
}
