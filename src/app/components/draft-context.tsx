import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Check, FilePlus, X } from "lucide-react";
import { Button } from "./ui/button";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type DraftState = "idle" | "saving" | "saved";

interface DraftContextValue {
  /** Whether draft actions are available (pages 3-6 set this) */
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  /** Save draft state machine */
  draftSaveState: DraftState;
  saveDraft: () => void;
  /** Toast */
  draftToast: string | null;
  clearToast: () => void;
  /** New submission modal */
  showNewModal: boolean;
  openNewModal: () => void;
  closeNewModal: () => void;
  confirmNew: () => void;
}

const DraftContext = createContext<DraftContextValue | null>(null);

/* ------------------------------------------------------------------ */
/*  Provider                                                           */
/* ------------------------------------------------------------------ */

export function DraftActionsProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [enabled, setEnabled] = useState(false);
  const [draftSaveState, setDraftSaveState] = useState<DraftState>("idle");
  const [draftToast, setDraftToast] = useState<string | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveDraft = useCallback(() => {
    if (!enabled) return;
    if (draftSaveState === "saving" || draftSaveState === "saved") return;
    setDraftSaveState("saving");
    setTimeout(() => {
      setDraftSaveState("saved");
      setDraftToast("Draft saved — you can continue later");
      timerRef.current = setTimeout(() => {
        setDraftSaveState("idle");
      }, 2500);
    }, 600);
  }, [enabled, draftSaveState]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Cmd/Ctrl + S shortcut
  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        saveDraft();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [enabled, saveDraft]);

  const clearToast = useCallback(() => setDraftToast(null), []);

  const openNewModal = useCallback(() => {
    setShowNewModal(true);
  }, []);

  const closeNewModal = useCallback(() => setShowNewModal(false), []);

  const confirmNew = useCallback(() => {
    setShowNewModal(false);
    setDraftToast("Starting new submission\u2026");
    setTimeout(() => navigate("/"), 800);
  }, [navigate]);

  // Reset when disabled
  useEffect(() => {
    if (!enabled) {
      setDraftSaveState("idle");
      setShowNewModal(false);
    }
  }, [enabled]);

  return (
    <DraftContext.Provider
      value={{
        enabled,
        setEnabled,
        draftSaveState,
        saveDraft,
        draftToast,
        clearToast,
        showNewModal,
        openNewModal,
        closeNewModal,
        confirmNew,
      }}
    >
      {children}
      {/* Global draft toast */}
      <DraftToastOverlay message={draftToast} show={!!draftToast} onDone={clearToast} />
      {/* Global new submission modal */}
      <NewSubmissionModal open={showNewModal} onClose={closeNewModal} onConfirm={confirmNew} hasDraft={enabled} />
    </DraftContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/*  Hook: consume context                                              */
/* ------------------------------------------------------------------ */

const NOOP_CONTEXT: DraftContextValue = {
  enabled: false,
  setEnabled: () => {},
  draftSaveState: "idle",
  saveDraft: () => {},
  draftToast: null,
  clearToast: () => {},
  showNewModal: false,
  openNewModal: () => {},
  closeNewModal: () => {},
  confirmNew: () => {},
};

export function useDraftActions() {
  const ctx = useContext(DraftContext);
  return ctx ?? NOOP_CONTEXT;
}

/**
 * Called by pages that support draft actions (blocks 3-6).
 * Enables draft actions on mount, disables on unmount.
 */
export function useEnableDraftActions() {
  const ctx = useDraftActions();
  useEffect(() => {
    ctx.setEnabled(true);
    return () => ctx.setEnabled(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ctx;
}

/* ------------------------------------------------------------------ */
/*  Toast                                                              */
/* ------------------------------------------------------------------ */

function DraftToastOverlay({
  message,
  show,
  onDone,
}: {
  message: string | null;
  show: boolean;
  onDone: () => void;
}) {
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
            zIndex: 300,
            gap: "var(--spacing-md)",
          }}
        >
          <Check size={14} style={{ color: "var(--text-white)" }} />
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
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
/*  New Submission Modal                                               */
/* ------------------------------------------------------------------ */

function NewSubmissionModal({
  open,
  onClose,
  onConfirm,
  hasDraft,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  hasDraft: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "var(--overlay-bg-heavy)",
            zIndex: 250,
          }}
          onClick={onClose}
        >
          <motion.div
            className="flex flex-col"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "var(--bg-primary)",
              borderRadius: "var(--radius-darrow-xl)",
              border: "1px solid var(--border-primary)",
              boxShadow: "var(--shadow-2xl)",
              width: "420px",
              maxWidth: "90vw",
              padding: "var(--spacing-3xl)",
              gap: "var(--spacing-2xl)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-start justify-between"
              style={{ gap: "var(--spacing-xl)" }}
            >
              <div
                className="flex items-center justify-center shrink-0"
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "var(--radius-darrow-lg)",
                  backgroundColor: "var(--bg-brand-primary)",
                  border: "1px solid var(--border-brand)",
                }}
              >
                <FilePlus size={24} style={{ color: "var(--fg-brand-primary)" }} />
              </div>
              <button
                onClick={onClose}
                aria-label="Close modal"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "var(--spacing-xs)",
                  borderRadius: "var(--radius-darrow-sm)",
                  color: "var(--fg-quaternary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "color 0.15s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--fg-secondary)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--fg-quaternary)")}
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
              <h3
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-base)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-primary)",
                  lineHeight: "var(--line-height-md)",
                  margin: 0,
                }}
              >
                Start a new submission?
              </h3>
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-tertiary)",
                  lineHeight: "var(--line-height-sm)",
                  margin: 0,
                }}
              >
                {hasDraft
                  ? "Your current progress will be saved as a draft. You can return to it at any time from your dashboard."
                  : "This will clear the current session and return you to the starting screen."}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end" style={{ gap: "var(--spacing-lg)" }}>
              <Button
                variant="outline"
                onClick={onClose}
                style={{
                  height: "var(--size-button-lg)",
                  borderRadius: "var(--radius-darrow-md)",
                  border: "1px solid var(--border-secondary)",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-secondary)",
                  paddingLeft: "var(--spacing-2xl)",
                  paddingRight: "var(--spacing-2xl)",
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={onConfirm}
                style={{
                  height: "var(--size-button-lg)",
                  borderRadius: "var(--radius-darrow-md)",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-medium)",
                  paddingLeft: "var(--spacing-2xl)",
                  paddingRight: "var(--spacing-2xl)",
                  boxShadow:
                    "var(--shadow-brand-sm)",
                }}
              >
                Start New
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}