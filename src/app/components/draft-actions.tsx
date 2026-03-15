import { useState, useEffect, useCallback, useRef } from "react";
import { Save, FilePlus, Check, X, Command } from "lucide-react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";

/* ------------------------------------------------------------------ */
/*  Hook: useSaveDraft                                                 */
/* ------------------------------------------------------------------ */

type DraftState = "idle" | "saving" | "saved";

export function useSaveDraft() {
  const [draftSaveState, setDraftSaveState] = useState<DraftState>("idle");
  const [draftToast, setDraftToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveDraft = useCallback(() => {
    if (draftSaveState === "saving" || draftSaveState === "saved") return;
    setDraftSaveState("saving");
    setTimeout(() => {
      setDraftSaveState("saved");
      setDraftToast("Draft saved — you can continue later");
      timerRef.current = setTimeout(() => {
        setDraftSaveState("idle");
      }, 2500);
    }, 600);
  }, [draftSaveState]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Cmd/Ctrl + S shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        saveDraft();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [saveDraft]);

  const clearToast = useCallback(() => setDraftToast(null), []);

  return { draftSaveState, draftToast, saveDraft, clearToast };
}

/* ------------------------------------------------------------------ */
/*  Toast component                                                    */
/* ------------------------------------------------------------------ */

export function DraftToast({
  message,
  show,
  onDone,
}: {
  message: string;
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
            zIndex: 100,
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
/*  New Submission Confirmation Modal                                   */
/* ------------------------------------------------------------------ */

function NewSubmissionModal({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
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
            zIndex: 200,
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
                <FilePlus
                  size={24}
                  style={{ color: "var(--fg-brand-primary)" }}
                />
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
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "var(--fg-secondary)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--fg-quaternary)")
                }
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div
              className="flex flex-col"
              style={{ gap: "var(--spacing-md)" }}
            >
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
                  fontSize: "var(--text-base)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-tertiary)",
                  lineHeight: "var(--line-height-md)",
                  margin: 0,
                }}
              >
                Your current progress will be saved as a draft. You can return
                to it at any time from your dashboard.
              </p>
            </div>

            {/* Actions */}
            <div
              className="flex items-center justify-end"
              style={{ gap: "var(--spacing-lg)" }}
            >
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

/* ------------------------------------------------------------------ */
/*  Inline Draft Action Buttons (for bottom action bars)               */
/* ------------------------------------------------------------------ */

export function DraftActionButtons({
  draftSaveState,
  onSaveDraft,
}: {
  draftSaveState: DraftState;
  onSaveDraft: () => void;
}) {
  const navigate = useNavigate();
  const [showNewModal, setShowNewModal] = useState(false);

  const handleConfirmNew = useCallback(() => {
    setShowNewModal(false);
    setTimeout(() => navigate("/"), 300);
  }, [navigate]);

  return (
    <>
      {/* Save Draft button */}
      <Button
        variant="outline"
        onClick={onSaveDraft}
        aria-label="Save as draft"
        disabled={draftSaveState === "saving"}
        style={{
          height: "var(--size-button-lg)",
          borderRadius: "var(--radius-darrow-md)",
          border:
            draftSaveState === "saved"
              ? "1px solid var(--status-success-border)"
              : "1px solid var(--border-secondary)",
          fontFamily: "'Inter', sans-serif",
          fontSize: "var(--text-sm)",
          fontWeight: "var(--font-weight-medium)",
          color:
            draftSaveState === "saved"
              ? "var(--fg-success-primary)"
              : "var(--text-secondary)",
          gap: "var(--spacing-md)",
          paddingLeft: "var(--spacing-xl)",
          paddingRight: "var(--spacing-xl)",
          backgroundColor:
            draftSaveState === "saved"
              ? "var(--status-success-bg)"
              : undefined,
          transition: "all 0.25s ease",
          minWidth: "120px",
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {draftSaveState === "saved" ? (
            <motion.span
              key="saved"
              className="flex items-center"
              style={{ gap: "var(--spacing-md)" }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
            >
              <Check
                size={16}
                style={{ color: "var(--fg-success-primary)" }}
              />
              Saved!
            </motion.span>
          ) : draftSaveState === "saving" ? (
            <motion.span
              key="saving"
              className="flex items-center"
              style={{ gap: "var(--spacing-md)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                <Save
                  size={16}
                  style={{ color: "var(--fg-tertiary)" }}
                />
              </motion.div>
              Saving…
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              className="flex items-center"
              style={{ gap: "var(--spacing-md)" }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
            >
              <Save
                size={16}
                style={{ color: "var(--fg-tertiary)" }}
              />
              Save Draft
              <kbd
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-tiny)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-2xs)",
                  padding: "var(--spacing-xxs) var(--spacing-xs)",
                  borderRadius: "var(--radius-xs)",
                  border: "1px solid var(--border-primary)",
                  backgroundColor: "var(--bg-tertiary)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "1px",
                  marginLeft: "var(--spacing-xs)",
                }}
              >
                <Command
                  size={8}
                  style={{ color: "var(--fg-quaternary)" }}
                />
                S
              </kbd>
            </motion.span>
          )}
        </AnimatePresence>
      </Button>

      {/* New Submission button */}
      <Button
        variant="outline"
        onClick={() => setShowNewModal(true)}
        aria-label="Start new submission"
        style={{
          height: "var(--size-button-lg)",
          borderRadius: "var(--radius-darrow-md)",
          border: "1px solid var(--border-secondary)",
          fontFamily: "'Inter', sans-serif",
          fontSize: "var(--text-sm)",
          fontWeight: "var(--font-weight-medium)",
          color: "var(--text-secondary)",
          gap: "var(--spacing-md)",
          paddingLeft: "var(--spacing-xl)",
          paddingRight: "var(--spacing-xl)",
        }}
      >
        <FilePlus size={16} style={{ color: "var(--fg-tertiary)" }} />
        New Submission
      </Button>

      {/* Confirmation modal */}
      <NewSubmissionModal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        onConfirm={handleConfirmNew}
      />
    </>
  );
}