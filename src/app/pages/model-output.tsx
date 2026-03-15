import { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Check,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { PeerConfigModal } from "../components/peer-config-modal";
import { BottomLines } from "../components/model-output/bottom-lines";
import { FutureTab } from "../components/model-output/future-tab";
import { BackTab } from "../components/model-output/back-tab";
import { SubmissionDataTab } from "../components/model-output/submission-data-tab";
import { useEnableDraftActions } from "../components/draft-context";
import { useRegisterNavActions } from "../components/nav-slot-context";

/* ------------------------------------------------------------------ */
/*  Entity View Types                                                 */
/* ------------------------------------------------------------------ */

export type EntityId = "aggregated" | "parent-1" | "named-1" | "sub-1" | "sub-2" | "sub-4" | "sub-5" | "sub-6";

interface EntityOption {
  id: EntityId;
  name: string;
  description: string;
}

const ENTITY_OPTIONS: EntityOption[] = [
  { 
    id: "aggregated", 
    name: "Aggregated View",
    description: "Showing combined exposure findings across all parent and subsidiary entities in the corporate structure."
  },
  { 
    id: "parent-1", 
    name: "Acme Global Holdings Inc.",
    description: "Showing exposure data for Acme Global Holdings Inc. only."
  },
  { 
    id: "named-1", 
    name: "Acme Corporation Inc.",
    description: "Showing exposure data for Acme Corporation Inc. only."
  },
  { 
    id: "sub-1", 
    name: "Acme Manufacturing Co.",
    description: "Showing exposure data for Acme Manufacturing Co. only."
  },
  { 
    id: "sub-2", 
    name: "Acme Materials Inc.",
    description: "Showing exposure data for Acme Materials Inc. only."
  },
  { 
    id: "sub-4", 
    name: "Acme Logistics LLC",
    description: "Showing exposure data for Acme Logistics LLC only."
  },
  { 
    id: "sub-5", 
    name: "Acme Tech Solutions Inc.",
    description: "Showing exposure data for Acme Tech Solutions Inc. only."
  },
  { 
    id: "sub-6", 
    name: "Acme Retail Group",
    description: "Showing exposure data for Acme Retail Group only."
  },
];

/* ------------------------------------------------------------------ */
/*  Legal Domain Types                                                */
/* ------------------------------------------------------------------ */

export type LegalDomainId = "general" | "privacy" | "finance" | "consumer-protection";

interface LegalDomainOption {
  id: LegalDomainId;
  name: string;
  description: string;
}

const LEGAL_DOMAIN_OPTIONS: LegalDomainOption[] = [
  {
    id: "general",
    name: "All Legal Areas",
    description: "Showing findings across all legal domains"
  },
  {
    id: "privacy",
    name: "Privacy",
    description: "Privacy and data protection violations"
  },
  {
    id: "finance",
    name: "Finance",
    description: "Financial regulations and securities violations"
  },
  {
    id: "consumer-protection",
    name: "Consumer Protection",
    description: "Consumer rights and protection violations"
  },
];

/* ------------------------------------------------------------------ */
/*  Tab definitions                                                    */
/* ------------------------------------------------------------------ */

const TABS = [
  { id: "bottom-lines", label: "Executive Summary" },
  { id: "submission-data", label: "Submission Data" },
  { id: "back", label: "Legal History" },
  { id: "future", label: "Active Risk Signals" },
] as const;

type TabId = (typeof TABS)[number]["id"];

/* ------------------------------------------------------------------ */
/*  Skeleton Shimmer                                                   */
/* ------------------------------------------------------------------ */

function SkeletonBlock({ width, height }: { width?: string; height: string }) {
  return (
    <div
      className="skeleton-shimmer"
      style={{
        width: width || "100%",
        height,
        borderRadius: "var(--radius-darrow-md)",
      }}
    />
  );
}

function LoadingSkeleton() {
  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-xl)" }}>
      <SkeletonBlock height="200px" />
      <div className="grid grid-cols-3" style={{ gap: "var(--spacing-xl)" }}>
        <SkeletonBlock height="100px" />
        <SkeletonBlock height="100px" />
        <SkeletonBlock height="100px" />
      </div>
      <div className="grid grid-cols-2" style={{ gap: "var(--spacing-xl)" }}>
        <SkeletonBlock height="240px" />
        <SkeletonBlock height="240px" />
      </div>
      <SkeletonBlock height="300px" />
      <div className="grid grid-cols-2" style={{ gap: "var(--spacing-xl)" }}>
        <SkeletonBlock height="180px" />
        <SkeletonBlock height="180px" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Toast Notification                                                 */
/* ------------------------------------------------------------------ */

function Toast({ message, show, onDone }: { message: string; show: boolean; onDone: () => void }) {
  useEffect(() => {
    if (show) {
      const t = setTimeout(onDone, 3000);
      return () => clearTimeout(t);
    }
  }, [show, onDone]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="flex items-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2 }}
          style={{
            position: "fixed",
            bottom: "var(--spacing-4xl)",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "var(--spacing-md) var(--spacing-2xl)",
            backgroundColor: "var(--bg-brand-solid)",
            color: "var(--text-white)",
            borderRadius: "var(--radius-darrow-md)",
            boxShadow: "var(--shadow-lg)",
            zIndex: 100,
            gap: "var(--spacing-md)",
          }}
        >
          <Check size={14} style={{ color: "var(--text-white)" }} />
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-medium)",
              lineHeight: "var(--line-height-sm)",
            }}
          >
            {message}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Consolidated Filters Panel                                        */
/* ------------------------------------------------------------------ */

function ConsolidatedFilters({
  selectedEntity,
  onSelectEntity,
  selectedDomain,
  onSelectDomain,
}: {
  selectedEntity: EntityId;
  onSelectEntity: (id: EntityId) => void;
  selectedDomain: LegalDomainId;
  onSelectDomain: (id: LegalDomainId) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close panel when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }
  }, [isOpen]);

  const selectedDomainOption = LEGAL_DOMAIN_OPTIONS.find((opt) => opt.id === selectedDomain)!;
  const selectedEntityOption = ENTITY_OPTIONS.find((opt) => opt.id === selectedEntity)!;

  // Count active filters (not counting defaults)
  const activeFilterCount = 
    (selectedDomain !== "general" ? 1 : 0) + 
    (selectedEntity !== "aggregated" ? 1 : 0);

  return (
    <div style={{ position: "relative" }} ref={panelRef}>
      {/* Filter trigger button */}
      <button
        className="flex items-center"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: "var(--spacing-md) var(--spacing-xl)",
          backgroundColor: activeFilterCount > 0 ? "var(--bg-brand-primary)" : "var(--bg-primary)",
          border: `1px solid ${activeFilterCount > 0 ? "var(--border-brand)" : "var(--border-primary)"}`,
          borderRadius: "var(--radius-darrow-md)",
          cursor: "pointer",
          gap: "var(--spacing-md)",
          transition: `all var(--transition-fast)`,
          outline: "none",
          position: "relative",
        }}
        onMouseEnter={(e) => {
          if (activeFilterCount === 0) {
            e.currentTarget.style.borderColor = "var(--border-secondary)";
          }
        }}
        onMouseLeave={(e) => {
          if (activeFilterCount === 0) {
            e.currentTarget.style.borderColor = "var(--border-primary)";
          }
        }}
        onFocus={(e) => {
          e.currentTarget.style.boxShadow = "var(--focus-ring)";
        }}
        onBlur={(e) => {
          e.currentTarget.style.boxShadow = "none";
        }}
        aria-label="Open filters"
        aria-expanded={isOpen}
      >
        <SlidersHorizontal
          size={16}
          style={{
            color: activeFilterCount > 0 ? "var(--fg-brand-primary)" : "var(--fg-tertiary)",
          }}
        />
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-medium)",
            color: activeFilterCount > 0 ? "var(--text-brand-tertiary)" : "var(--text-secondary)",
            lineHeight: "var(--line-height-sm)",
          }}
        >
          Filters
        </span>
        {activeFilterCount > 0 && (
          <div
            style={{
              width: "18px",
              height: "18px",
              borderRadius: "var(--radius-full)",
              backgroundColor: "var(--bg-brand-solid)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-tiny)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-white)",
                lineHeight: "1",
              }}
            >
              {activeFilterCount}
            </span>
          </div>
        )}
      </button>

      {/* Filter panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="flex flex-col"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            style={{
              position: "absolute",
              top: "calc(100% + var(--spacing-md))",
              right: 0,
              width: "260px",
              backgroundColor: "var(--bg-primary)",
              border: "1px solid var(--border-primary)",
              borderRadius: "var(--radius-darrow-lg)",
              boxShadow: "var(--shadow-lg)",
              zIndex: 50,
              padding: "var(--spacing-xl)",
              gap: "var(--spacing-2xl)",
            }}
          >
            {/* Legal Domain Section */}
            <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
              <div className="flex items-center justify-between">
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-tertiary)",
                    textTransform: "uppercase",
                    letterSpacing: "var(--letter-spacing-wide)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                >
                  Legal Domain
                </span>
                {selectedDomain !== "general" && (
                  <button
                    onClick={() => onSelectDomain("general")}
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-brand-tertiary)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 0,
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
                {LEGAL_DOMAIN_OPTIONS.map((option) => {
                  const isSelected = option.id === selectedDomain;
                  return (
                    <button
                      key={option.id}
                      onClick={() => onSelectDomain(option.id)}
                      className="flex items-center"
                      style={{
                        padding: "var(--spacing-md) var(--spacing-lg)",
                        backgroundColor: isSelected
                          ? "var(--bg-brand-primary)"
                          : "transparent",
                        border: "none",
                        borderRadius: "var(--radius-darrow-sm)",
                        cursor: "pointer",
                        transition: `background-color var(--transition-fast)`,
                        textAlign: "left",
                        justifyContent: "space-between",
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                      onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                      onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-sm)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--text-primary)",
                          lineHeight: "var(--line-height-sm)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        {option.name}
                      </span>
                      {isSelected && (
                        <Check size={14} style={{ color: "var(--fg-brand-primary)" }} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Divider */}
            <div
              style={{
                width: "100%",
                height: "1px",
                backgroundColor: "var(--border-primary)",
              }}
            />

            {/* Company/Entity Section */}
            <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
              <div className="flex items-center justify-between">
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-tertiary)",
                    textTransform: "uppercase",
                    letterSpacing: "var(--letter-spacing-wide)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                >
                  Company
                </span>
                {selectedEntity !== "aggregated" && (
                  <button
                    onClick={() => onSelectEntity("aggregated")}
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-brand-tertiary)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 0,
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
              <div
                className="flex flex-col"
                style={{
                  gap: "var(--spacing-xs)",
                  maxHeight: "280px",
                  overflowY: "auto",
                }}
              >
                {ENTITY_OPTIONS.map((option) => {
                  const isSelected = option.id === selectedEntity;
                  return (
                    <button
                      key={option.id}
                      onClick={() => onSelectEntity(option.id)}
                      className="flex items-center"
                      style={{
                        padding: "var(--spacing-md) var(--spacing-lg)",
                        backgroundColor: isSelected
                          ? "var(--bg-brand-primary)"
                          : "transparent",
                        border: "none",
                        borderRadius: "var(--radius-darrow-sm)",
                        cursor: "pointer",
                        transition: `background-color var(--transition-fast)`,
                        textAlign: "left",
                        justifyContent: "space-between",
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-sm)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--text-primary)",
                          lineHeight: "var(--line-height-sm)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        {option.name}
                      </span>
                      {isSelected && (
                        <Check size={14} style={{ color: "var(--fg-brand-primary)" }} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Model Output Page                                             */
/* ------------------------------------------------------------------ */

export function ModelOutput() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>("bottom-lines");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<EntityId>("aggregated");
  const [selectedDomain, setSelectedDomain] = useState<LegalDomainId>("general");
  // Enable draft actions in the top-nav user dropdown
  useEnableDraftActions();

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(t);
  }, []);

  const handleExport = useCallback(() => {
    setToast("Report exported successfully");
  }, []);

  const handleShare = useCallback(() => {
    const mockUrl = "https://darrow.ai/submissions/acme-corp/analysis/abc123";
    try {
      const textarea = document.createElement("textarea");
      textarea.value = mockUrl;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setToast("Link copied to clipboard");
    } catch {
      setToast("Link copied to clipboard");
    }
  }, []);

  const handleClearToast = useCallback(() => setToast(null), []);

  // Register Share/Export handlers in the TopNav Underwriter dropdown
  useRegisterNavActions({ onShare: handleShare, onExport: handleExport });

  return (
    <div
      className="flex flex-col w-full"
      style={{
        minHeight: "calc(100vh - var(--size-nav-height))",
        background:
          "linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 40%, var(--bg-secondary-alt) 100%)",
      }}
    >
      {/* Tab bar + filters */}
      <div
        className="flex items-center justify-between w-full"
        style={{
          backgroundColor: "var(--bg-primary)",
          borderBottom: "1px solid var(--border-primary)",
          height: "48px",
          padding: "0 var(--spacing-4xl)",
          flexShrink: 0,
          gap: "var(--spacing-xl)",
        }}
      >
        {/* Left: back + tabs */}
        <div style={{ display: "flex", alignItems: "stretch", height: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", paddingRight: "var(--spacing-xl)", borderRight: "1px solid var(--border-primary)", marginRight: "var(--spacing-xl)" }}>
            <Button
              variant="secondary"
              size="icon"
              onClick={() => navigate("/entity-tree")}
              aria-label="Back to Entity Tree"
              style={{ flexShrink: 0 }}
            >
              <ArrowLeft size={16} style={{ color: "var(--text-secondary)" }} />
            </Button>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", height: "100%", gap: "var(--spacing-3xl)" }}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.color = "var(--text-tertiary)";
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.color = "var(--text-quaternary)";
                  }}
                  onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                  onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: isActive ? "var(--font-weight-medium)" : "var(--font-weight-normal)",
                    color: isActive ? "var(--text-secondary)" : "var(--text-quaternary)",
                    lineHeight: "var(--line-height-base)",
                    height: "100%",
                    padding: "0 var(--spacing-xxs)",
                    backgroundColor: "transparent",
                    border: "none",
                    borderBottom: isActive ? "2px solid var(--text-secondary)" : "2px solid transparent",
                    cursor: "pointer",
                    transition: `color var(--transition-fast), border-color var(--transition-fast)`,
                    whiteSpace: "nowrap",
                    outline: "none",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: filters */}
        {!loading && (
          <ConsolidatedFilters
            selectedEntity={selectedEntity}
            onSelectEntity={setSelectedEntity}
            selectedDomain={selectedDomain}
            onSelectDomain={setSelectedDomain}
          />
        )}
      </div>

      {/* Content area */}
      <div
        className="flex flex-col w-full"
        style={{
          padding: "var(--spacing-3xl) var(--spacing-4xl)",
          maxWidth: "1200px",
          margin: "0 auto",
          width: "100%",
        }}
      >
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <LoadingSkeleton />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === "bottom-lines" && <BottomLines domain={selectedDomain} />}
              {activeTab === "back" && <BackTab selectedDomain={selectedDomain} selectedEntity={selectedEntity} />}
              {activeTab === "future" && <FutureTab selectedDomain={selectedDomain} />}
              {activeTab === "submission-data" && <SubmissionDataTab />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Toast */}
      <Toast
        message={toast || ""}
        show={!!toast}
        onDone={handleClearToast}
      />

      {/* Peer Config Modal */}
      <PeerConfigModal />
    </div>
  );
}