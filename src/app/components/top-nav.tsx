import { useState, useRef, useEffect } from "react";
import {
  Bell,
  Settings,
  LogOut,
  User,
  ChevronDown,
  HelpCircle,
  Save,
  FilePlus,
  Check,
  Command,
  Share2,
  Download,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useDraftActions } from "./draft-context";
import { useNavSlot } from "./nav-slot-context";
import { useTorch } from "./torch-panel";
import imgTorchLogo from "../../assets/36af66e4e832c1b3130e682dbeff35e4f936797a.png";

export function TopNav() {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const draft = useDraftActions();
  const torch = useTorch();
  const navSlot = useNavSlot();

  // Close dropdown on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowUserMenu(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const handleSaveDraft = () => {
    draft.saveDraft();
    setShowUserMenu(false);
  };

  const handleNewSubmission = () => {
    setShowUserMenu(false);
    draft.openNewModal();
  };

  return (
    <nav
      className="flex items-center justify-between w-full border-b"
      style={{
        height: "var(--size-nav-height)",
        padding: "0 var(--spacing-4xl)",
        borderColor: "var(--border-primary)",
        backgroundColor: "var(--bg-primary)",
      }}
    >
      {/* Left: Logo + Title */}
      <div className="flex items-center" style={{ gap: "var(--spacing-lg)" }}>
        {/* Darrow "D" logo mark */}
        <div
          className="flex items-center justify-center shrink-0"
          style={{
            width: "var(--size-icon-2xl)",
            height: "var(--size-icon-2xl)",
            borderRadius: "var(--radius-full)",
            backgroundColor: "var(--bg-brand-solid)",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-lg)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--text-white)",
              lineHeight: 1,
            }}
          >
            D
          </span>
        </div>
        <div className="flex flex-col" style={{ gap: "var(--spacing-none)" }}>
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--text-primary)",
              lineHeight: "var(--line-height-base)",
            }}
          >
            Submission Enrichment
          </span>
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-tiny)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--text-quaternary)",
              letterSpacing: "var(--letter-spacing-wide)",
              textTransform: "uppercase",
              lineHeight: "var(--line-height-2xs)",
            }}
          >
            Litigation Intelligence
          </span>
        </div>
      </div>


      {/* Right: Actions + User */}
      <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
        {/* Torch toggle */}
        <button
          onClick={torch.toggle}
          className="flex items-center"
          style={{
            gap: "var(--spacing-sm)",
            height: "var(--size-button-sm)",
            padding: "0 var(--spacing-lg)",
            borderRadius: "var(--radius-darrow-md)",
            border: torch.isOpen
              ? "1px solid var(--torch-accent-border)"
              : "1px solid var(--border-primary)",
            backgroundColor: torch.isOpen ? "var(--torch-bg)" : "transparent",
            cursor: "pointer",
            transition: `all var(--transition-fast)`,
            position: "relative",
          }}
          onMouseEnter={(e) => {
            if (!torch.isOpen) {
              e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
            }
          }}
          onMouseLeave={(e) => {
            if (!torch.isOpen) {
              e.currentTarget.style.backgroundColor = "transparent";
            }
          }}
          onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
          aria-label={torch.isOpen ? "Close Torch" : "Open Torch"}
        >
          <div
            className="relative shrink-0 overflow-hidden"
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "var(--radius-full)",
            }}
          >
            <img
              src={imgTorchLogo}
              alt=""
              className="absolute inset-0 object-cover pointer-events-none"
              style={{ width: "100%", height: "100%" }}
            />
          </div>
          <span
            style={{
              fontFamily: "var(--torch-font-body)",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-weight-medium)",
              color: torch.isOpen ? "var(--torch-text)" : "var(--text-tertiary)",
              lineHeight: 1,
            }}
          >
            Torch
          </span>
          {/* Unread dot */}
          {!torch.isOpen && torch.hasUnread && (
            <span
              style={{
                position: "absolute",
                top: "4px",
                right: "4px",
                width: "8px",
                height: "8px",
                borderRadius: "var(--radius-full)",
                backgroundColor: "var(--torch-unread-dot)",
                border: "2px solid var(--bg-primary)",
                pointerEvents: "none",
              }}
              aria-hidden="true"
            />
          )}
        </button>

        {/* Divider */}
        <div
          style={{
            width: "1px",
            height: "var(--spacing-3xl)",
            backgroundColor: "var(--border-primary)",
            margin: "0 var(--spacing-xxs)",
          }}
        />

        {/* Bell with notification dot */}
        <div style={{ position: "relative" }}>
          <button
            className="flex items-center justify-center"
            style={{
              width: "var(--size-icon-2xl)",
              height: "var(--size-icon-2xl)",
              borderRadius: "var(--radius-darrow-md)",
              border: "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              transition: `background-color var(--transition-fast)`,
              outline: "none",
            }}
            aria-label="Notifications — 3 unread"
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
          >
            <Bell size={20} style={{ color: "var(--fg-tertiary)" }} />
          </button>
          {/* Notification dot */}
          <span
            style={{
              position: "absolute",
              top: "6px",
              right: "7px",
              width: "8px",
              height: "8px",
              borderRadius: "var(--radius-full)",
              backgroundColor: "var(--fg-error-primary)",
              border: "2px solid var(--bg-primary)",
              pointerEvents: "none",
            }}
            aria-hidden="true"
          />
        </div>

        <button
          className="flex items-center justify-center"
          style={{
            width: "var(--size-icon-2xl)",
            height: "var(--size-icon-2xl)",
            borderRadius: "var(--radius-darrow-md)",
            border: "none",
            backgroundColor: "transparent",
            cursor: "pointer",
            transition: `background-color var(--transition-fast)`,
            outline: "none",
          }}
          aria-label="Settings"
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
          onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
        >
          <Settings size={20} style={{ color: "var(--fg-tertiary)" }} />
        </button>

        {/* Divider */}
        <div
          style={{
            width: "1px",
            height: "var(--spacing-3xl)",
            backgroundColor: "var(--border-primary)",
            margin: "0 var(--spacing-xs)",
          }}
        />

        {/* User dropdown trigger */}
        <div style={{ position: "relative" }}>
          <button
            ref={triggerRef}
            className="flex items-center"
            onClick={() => setShowUserMenu((prev) => !prev)}
            style={{
              gap: "var(--spacing-md)",
              border: "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              padding: "var(--spacing-xs) var(--spacing-md)",
              borderRadius: "var(--radius-darrow-md)",
              transition: `background-color var(--transition-fast)`,
              outline: "none",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
            aria-expanded={showUserMenu}
            aria-haspopup="menu"
          >
            <div
              className="flex items-center justify-center shrink-0"
              style={{
                width: "var(--size-icon-xl)",
                height: "var(--size-icon-xl)",
                borderRadius: "var(--radius-full)",
                backgroundColor: "var(--bg-brand-primary)",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-brand-tertiary)",
                  lineHeight: 1,
                }}
              >
                UW
              </span>
            </div>
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--text-secondary)",
              }}
            >
              Underwriter
            </span>
            <ChevronDown
              size={14}
              style={{
                color: "var(--fg-quaternary)",
                transition: `transform var(--transition-normal)`,
                transform: showUserMenu ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          </button>

          {/* Dropdown menu */}
          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                ref={menuRef}
                role="menu"
                initial={{ opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                style={{
                  position: "absolute",
                  top: "calc(100% + var(--spacing-xs))",
                  right: 0,
                  minWidth: "220px",
                  backgroundColor: "var(--bg-primary)",
                  border: "1px solid var(--border-primary)",
                  borderRadius: "var(--radius-darrow-lg)",
                  boxShadow: "var(--shadow-lg)",
                  zIndex: 100,
                  padding: "var(--spacing-xs) 0",
                }}
              >
                {/* User info header */}
                <div
                  style={{
                    padding: "var(--spacing-lg) var(--spacing-xl)",
                    borderBottom: "1px solid var(--border-primary)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: "var(--text-primary)",
                      lineHeight: "var(--line-height-base)",
                    }}
                  >
                    Sarah Chen
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-quaternary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    sarah.chen@carrier.com
                  </div>
                </div>

                {/* Standard menu items */}
                <div style={{ padding: "var(--spacing-xs) 0" }}>
                  <UserMenuItem
                    icon={<User size={16} style={{ color: "var(--fg-tertiary)" }} />}
                    label="Profile"
                    onClick={() => setShowUserMenu(false)}
                  />
                  <UserMenuItem
                    icon={<Settings size={16} style={{ color: "var(--fg-tertiary)" }} />}
                    label="Settings"
                    onClick={() => setShowUserMenu(false)}
                  />
                  <UserMenuItem
                    icon={<HelpCircle size={16} style={{ color: "var(--fg-tertiary)" }} />}
                    label="Help & Support"
                    onClick={() => setShowUserMenu(false)}
                  />
                </div>

                {/* Page actions — Share + Export (injected by model-output page) */}
                {(navSlot.onShare || navSlot.onExport) && (
                  <div
                    style={{
                      borderTop: "1px solid var(--border-primary)",
                      padding: "var(--spacing-xs) 0",
                    }}
                  >
                    {navSlot.onShare && (
                      <UserMenuItem
                        icon={<Share2 size={16} style={{ color: "var(--fg-tertiary)" }} />}
                        label="Share"
                        onClick={() => {
                          navSlot.onShare?.();
                          setShowUserMenu(false);
                        }}
                      />
                    )}
                    {navSlot.onExport && (
                      <UserMenuItem
                        icon={<Download size={16} style={{ color: "var(--fg-tertiary)" }} />}
                        label="Export Report"
                        onClick={() => {
                          navSlot.onExport?.();
                          setShowUserMenu(false);
                        }}
                      />
                    )}
                  </div>
                )}

                {/* Draft actions — Save Draft only visible on pages 3-6 */}
                {draft.enabled && (
                  <div
                    style={{
                      borderTop: "1px solid var(--border-primary)",
                      padding: "var(--spacing-xs) 0",
                    }}
                  >
                    <UserMenuItem
                      icon={
                        draft.draftSaveState === "saved" ? (
                          <Check size={16} style={{ color: "var(--fg-success-primary)" }} />
                        ) : draft.draftSaveState === "saving" ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                            style={{ display: "flex" }}
                          >
                            <Save size={16} style={{ color: "var(--fg-tertiary)" }} />
                          </motion.div>
                        ) : (
                          <Save size={16} style={{ color: "var(--fg-tertiary)" }} />
                        )
                      }
                      label={
                        draft.draftSaveState === "saved"
                          ? "Saved!"
                          : draft.draftSaveState === "saving"
                            ? "Saving\u2026"
                            : "Save Draft"
                      }
                      successState={draft.draftSaveState === "saved"}
                      disabled={draft.draftSaveState === "saving"}
                      onClick={handleSaveDraft}
                      shortcut={
                        draft.draftSaveState === "idle" ? (
                          <kbd
                            style={{
                              fontFamily: "var(--font-family-base)",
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
                            }}
                          >
                            <Command size={8} style={{ color: "var(--fg-quaternary)" }} />
                            S
                          </kbd>
                        ) : undefined
                      }
                    />
                  </div>
                )}

                {/* New Submission — always visible on all post-home pages */}
                <div
                  style={{
                    borderTop: "1px solid var(--border-primary)",
                    padding: "var(--spacing-xs) 0",
                  }}
                >
                  <UserMenuItem
                    icon={<FilePlus size={16} style={{ color: "var(--fg-tertiary)" }} />}
                    label="New Submission"
                    onClick={handleNewSubmission}
                  />
                </div>

                {/* Divider + Logout */}
                <div
                  style={{
                    borderTop: "1px solid var(--border-primary)",
                    padding: "var(--spacing-xs) 0",
                  }}
                >
                  <UserMenuItem
                    icon={<LogOut size={16} style={{ color: "var(--fg-error-primary)" }} />}
                    label="Log out"
                    danger
                    onClick={() => setShowUserMenu(false)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
}

function UserMenuItem({
  icon,
  label,
  danger,
  onClick,
  shortcut,
  successState,
  disabled,
}: {
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
  onClick?: () => void;
  shortcut?: React.ReactNode;
  successState?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      role="menuitem"
      onClick={disabled ? undefined : onClick}
      className="flex items-center w-full"
      disabled={disabled}
      style={{
        gap: "var(--spacing-lg)",
        padding: "var(--spacing-md) var(--spacing-xl)",
        border: "none",
        backgroundColor: "transparent",
        cursor: disabled ? "default" : "pointer",
        fontFamily: "var(--font-family-base)",
        fontSize: "var(--text-sm)",
        fontWeight: "var(--font-weight-normal)",
        color: danger
          ? "var(--text-error-primary)"
          : successState
            ? "var(--fg-success-primary)"
            : "var(--text-secondary)",
        lineHeight: "var(--line-height-base)",
        transition: `background-color var(--transition-fast)`,
        outline: "none",
        textAlign: "left",
        opacity: disabled ? 0.6 : 1,
      }}
      onMouseOver={(e) => {
        if (disabled) return;
        e.currentTarget.style.backgroundColor = danger
          ? "var(--bg-error-primary)"
          : "var(--bg-secondary)";
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.backgroundColor = "transparent";
      }}
      onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
      onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
    >
      {icon}
      <span className="flex-1">{label}</span>
      {shortcut}
    </button>
  );
}