import { AnimatePresence, motion } from "motion/react";
import { X, ArrowRight, ArrowLeft } from "lucide-react";
import { usePeerConfig } from "./peer-config-context";
import { Button } from "./ui/button";
import { PeerCriteria } from "../pages/peer-criteria";
import { PeerGroup } from "../pages/peer-group";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

export function PeerConfigModal() {
  const { isPeerFlowOpen, peerFlowStep, closePeerFlow, setPeerFlowStep, completePeerConfiguration } = usePeerConfig();

  const handleContinueToPeerGroup = () => {
    setPeerFlowStep("group");
  };

  const handleBackToCriteria = () => {
    setPeerFlowStep("criteria");
  };

  const handleComplete = () => {
    completePeerConfiguration();
  };

  const handleClose = () => {
    closePeerFlow();
  };

  return (
    <AnimatePresence>
      {isPeerFlowOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              zIndex: 50,
            }}
            onClick={handleClose}
          />

          {/* Modal Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: "min(90vw, 1200px)",
              backgroundColor: "var(--bg-secondary)",
              boxShadow: "var(--shadow-2xl)",
              zIndex: 51,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between shrink-0"
              style={{
                padding: "var(--spacing-2xl) var(--spacing-3xl)",
                borderBottom: "1px solid var(--border-primary)",
                backgroundColor: "var(--bg-primary)",
              }}
            >
              <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "var(--text-lg)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-primary)",
                    lineHeight: "var(--line-height-lg)",
                  }}
                >
                  {peerFlowStep === "criteria" ? "Configure Peer Criteria" : "Select Peer Group"}
                </span>
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "var(--text-sm)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-tertiary)",
                    lineHeight: "var(--line-height-sm)",
                  }}
                >
                  {peerFlowStep === "criteria"
                    ? "Step 1 of 2 — Define criteria for peer selection"
                    : "Step 2 of 2 — Review and confirm peer companies"}
                </span>
              </div>
              <button
                onClick={handleClose}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "32px",
                  height: "32px",
                  borderRadius: "var(--radius-darrow-md)",
                  backgroundColor: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--fg-quaternary)",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
                  e.currentTarget.style.color = "var(--fg-primary)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "var(--fg-quaternary)";
                }}
                aria-label="Close peer configuration"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <DndProvider backend={HTML5Backend}>
            <div
              className="flex-1 overflow-y-auto"
              style={{
                padding: "var(--spacing-3xl)",
              }}
            >
              <AnimatePresence mode="wait">
                {peerFlowStep === "criteria" && (
                  <motion.div
                    key="criteria"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PeerCriteria
                      embeddedMode={true}
                      onContinue={handleContinueToPeerGroup}
                    />
                  </motion.div>
                )}
                {peerFlowStep === "group" && (
                  <motion.div
                    key="group"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PeerGroup
                      embeddedMode={true}
                      onBack={handleBackToCriteria}
                      onComplete={handleComplete}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            </DndProvider>

            {/* Footer Actions */}
            <div
              className="flex items-center justify-between shrink-0"
              style={{
                padding: "var(--spacing-2xl) var(--spacing-3xl)",
                borderTop: "1px solid var(--border-primary)",
                backgroundColor: "var(--bg-primary)",
                gap: "var(--spacing-lg)",
              }}
            >
              {peerFlowStep === "criteria" && (
                <>
                  <Button
                    onClick={handleClose}
                    style={{
                      backgroundColor: "transparent",
                      border: "1px solid var(--border-secondary)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleContinueToPeerGroup}
                    style={{
                      backgroundColor: "var(--bg-brand-solid)",
                      color: "var(--text-white)",
                      gap: "var(--spacing-md)",
                    }}
                  >
                    Continue to Peer Group
                    <ArrowRight size={16} />
                  </Button>
                </>
              )}
              {peerFlowStep === "group" && (
                <>
                  <Button
                    onClick={handleBackToCriteria}
                    style={{
                      backgroundColor: "transparent",
                      border: "1px solid var(--border-secondary)",
                      color: "var(--text-secondary)",
                      gap: "var(--spacing-md)",
                    }}
                  >
                    <ArrowLeft size={16} />
                    Back to Criteria
                  </Button>
                  <Button
                    onClick={handleComplete}
                    style={{
                      backgroundColor: "var(--bg-brand-solid)",
                      color: "var(--text-white)",
                    }}
                  >
                    Complete Peer Analysis
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
