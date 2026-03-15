import { useState, useEffect, useRef } from "react";
import {
  X,
  Check,
  ExternalLink,
  Loader2,
  Plug2,
  Plus,
  Trash2,
} from "lucide-react";
import { useConnectors } from "./connectors-context";

interface ConnectorsModalProps {
  onClose: () => void;
}

/**
 * Validates that a string is a well-formed URL with http(s) scheme.
 */
function isValidWebhookUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function ConnectorsModal({ onClose }: ConnectorsModalProps) {
  const {
    connectors,
    connect,
    disconnect,
    addCustomConnector,
    removeConnector,
  } = useConnectors();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formWebhookUrl, setFormWebhookUrl] = useState("");
  const [formError, setFormError] = useState("");
  const [urlTouched, setUrlTouched] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showAddForm) {
          setShowAddForm(false);
          resetForm();
        } else {
          onClose();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose, showAddForm]);

  useEffect(() => {
    if (showAddForm && formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [showAddForm]);

  const resetForm = () => {
    setFormName("");
    setFormDescription("");
    setFormCategory("");
    setFormWebhookUrl("");
    setFormError("");
    setUrlTouched(false);
  };

  const handleAddConnector = () => {
    if (!formName.trim()) {
      setFormError("Connector name is required.");
      return;
    }
    if (!formWebhookUrl.trim()) {
      setFormError("Webhook URL is required.");
      return;
    }
    if (!isValidWebhookUrl(formWebhookUrl.trim())) {
      setFormError(
        "Please enter a valid URL starting with https:// or http://."
      );
      return;
    }

    addCustomConnector({
      name: formName.trim(),
      description: formDescription.trim(),
      category: formCategory.trim(),
      webhookUrl: formWebhookUrl.trim(),
    });
    resetForm();
    setShowAddForm(false);
  };

  const connectedCount = connectors.filter(
    (c) => c.status === "connected"
  ).length;

  const urlHasError =
    urlTouched && formWebhookUrl.trim() !== "" && !isValidWebhookUrl(formWebhookUrl.trim());

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "var(--overlay-bg)",
          zIndex: 999,
          animation: "fadeIn 0.15s ease-out",
        }}
      />

      {/* Modal */}
      <div
        ref={panelRef}
        className="flex flex-col"
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "560px",
          maxWidth: "calc(100vw - 64px)",
          maxHeight: "calc(100vh - 96px)",
          backgroundColor: "var(--bg-primary)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-darrow-xl)",
          boxShadow: "var(--shadow-2xl)",
          zIndex: 1000,
          animation: "modalIn 0.2s ease-out",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between shrink-0"
          style={{
            padding: "var(--spacing-2xl) var(--spacing-3xl)",
            borderBottom: "1px solid var(--border-primary)",
          }}
        >
          <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
            <div
              className="flex items-center"
              style={{ gap: "var(--spacing-md)" }}
            >
              <div
                className="flex items-center justify-center"
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "var(--radius-darrow-md)",
                  backgroundColor: "var(--bg-brand-primary)",
                }}
              >
                <Plug2 size={16} style={{ color: "var(--fg-brand-primary)" }} />
              </div>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-base)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-primary)",
                  lineHeight: "var(--line-height-md)",
                }}
              >
                Connectors
              </span>
              {connectedCount > 0 && (
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--status-success-text)",
                    backgroundColor: "var(--status-success-bg)",
                    border: "1px solid var(--status-success-border)",
                    padding: "var(--spacing-xxs) var(--spacing-sm)",
                    borderRadius: "var(--radius-full)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                >
                  {connectors.length}
                </span>
              )}
            </div>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-tertiary)",
                lineHeight: "var(--line-height-sm)",
              }}
            >
              Connect external data
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center shrink-0"
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "var(--radius-darrow-sm)",
              border: "1px solid var(--border-primary)",
              backgroundColor: "var(--bg-primary)",
              cursor: "pointer",
              transition: "background-color 0.15s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary)";
            }}
          >
            <X size={16} style={{ color: "var(--fg-tertiary)" }} />
          </button>
        </div>

        {/* Connector list */}
        <div
          className="flex flex-col flex-1 overflow-auto"
          style={{ padding: "var(--spacing-lg) var(--spacing-3xl)" }}
        >
          {connectors.map((connector, i) => (
            <div key={connector.id}>
              {i > 0 && (
                <div
                  style={{
                    height: "1px",
                    backgroundColor: "var(--border-tertiary)",
                  }}
                />
              )}
              <div
                className="flex items-start"
                style={{
                  padding: "var(--spacing-xl) 0",
                  gap: "var(--spacing-xl)",
                }}
              >
                {/* Icon */}
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{
                    width: "var(--size-icon-3xl)",
                    height: "var(--size-icon-3xl)",
                    borderRadius: "var(--radius-darrow-md)",
                    backgroundColor: "var(--bg-primary)",
                    border: "1px solid var(--border-primary)",
                    overflow: "hidden",
                  }}
                >
                  {connector.icon}
                </div>

                {/* Info */}
                <div
                  className="flex flex-col flex-1"
                  style={{ gap: "var(--spacing-xs)", minWidth: 0 }}
                >
                  <div
                    className="flex items-center"
                    style={{ gap: "var(--spacing-md)" }}
                  >
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-sm)",
                        fontWeight: "var(--font-weight-semibold)",
                        color: "var(--text-primary)",
                        lineHeight: "var(--line-height-sm)",
                      }}
                    >
                      {connector.name}
                    </span>
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-tiny)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--text-quaternary)",
                        backgroundColor: "var(--bg-tertiary)",
                        padding: "var(--spacing-xxs) var(--spacing-sm)",
                        borderRadius: "var(--radius-full)",
                        lineHeight: "var(--line-height-2xs)",
                      }}
                    >
                      {connector.category}
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-tertiary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    {connector.description}
                  </span>
                </div>

                {/* Action */}
                <div className="flex items-center shrink-0" style={{ paddingTop: "var(--spacing-xs)" }}>
                  {connector.status === "connected" ? (
                    <div
                      className="flex items-center"
                      style={{ gap: "var(--spacing-md)" }}
                    >
                      <span
                        className="flex items-center"
                        style={{
                          gap: "var(--spacing-xs)",
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "var(--text-xs)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--status-success-text)",
                          lineHeight: "var(--line-height-xs)",
                        }}
                      >
                        <Check size={12} />
                        Connected
                      </span>
                      <button
                        onClick={() => disconnect(connector.id)}
                        style={{
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "var(--text-xs)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--text-quaternary)",
                          lineHeight: "var(--line-height-xs)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: "var(--spacing-xs) var(--spacing-md)",
                          borderRadius: "var(--radius-darrow-sm)",
                          transition: "color 0.12s ease, background-color 0.12s ease",
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.color = "var(--text-error-primary)";
                          e.currentTarget.style.backgroundColor = "var(--bg-error-primary)";
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.color = "var(--text-quaternary)";
                          e.currentTarget.style.backgroundColor = "transparent";
                        }}
                      >
                        Disconnect
                      </button>
                      {connector.id.startsWith("custom-") && (
                        <button
                          onClick={() => removeConnector(connector.id)}
                          className="flex items-center justify-center"
                          style={{
                            width: "32px",
                            height: "32px",
                            background: "none",
                            border: "1px solid var(--border-primary)",
                            borderRadius: "var(--radius-darrow-sm)",
                            cursor: "pointer",
                            color: "var(--text-quaternary)",
                            transition: "color 0.12s ease, background-color 0.12s ease, border-color 0.12s ease",
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.color = "var(--text-error-primary)";
                            e.currentTarget.style.backgroundColor = "var(--bg-error-primary)";
                            e.currentTarget.style.borderColor = "var(--border-error-subtle)";
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.color = "var(--text-quaternary)";
                            e.currentTarget.style.backgroundColor = "transparent";
                            e.currentTarget.style.borderColor = "var(--border-primary)";
                          }}
                          title="Remove connector"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ) : connector.status === "connecting" ? (
                    <span
                      className="flex items-center"
                      style={{
                        gap: "var(--spacing-sm)",
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--text-brand-tertiary)",
                        lineHeight: "var(--line-height-xs)",
                        padding: "var(--spacing-xs) var(--spacing-lg)",
                      }}
                    >
                      <Loader2
                        size={14}
                        style={{
                          color: "var(--fg-brand-primary)",
                          animation: "spin 1s linear infinite",
                        }}
                      />
                      Connecting…
                    </span>
                  ) : (
                    <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
                      <button
                        onClick={() => connect(connector.id)}
                        className="flex items-center"
                        style={{
                          gap: "var(--spacing-sm)",
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "var(--text-xs)",
                          fontWeight: "var(--font-weight-semibold)",
                          color: "var(--text-white)",
                          lineHeight: "var(--line-height-sm)",
                          backgroundColor: "var(--bg-brand-solid)",
                          border: "none",
                          borderRadius: "var(--radius-darrow-md)",
                          padding: "var(--spacing-md) var(--spacing-xl)",
                          cursor: "pointer",
                          transition: "background-color 0.15s ease",
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "var(--bg-brand-solid-hover)";
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "var(--bg-brand-solid)";
                        }}
                      >
                        <ExternalLink size={12} />
                        Connect
                      </button>
                      {connector.id.startsWith("custom-") && (
                        <button
                          onClick={() => removeConnector(connector.id)}
                          className="flex items-center justify-center"
                          style={{
                            width: "32px",
                            height: "32px",
                            background: "none",
                            border: "1px solid var(--border-primary)",
                            borderRadius: "var(--radius-darrow-sm)",
                            cursor: "pointer",
                            color: "var(--text-quaternary)",
                            transition: "color 0.12s ease, background-color 0.12s ease, border-color 0.12s ease",
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.color = "var(--text-error-primary)";
                            e.currentTarget.style.backgroundColor = "var(--bg-error-primary)";
                            e.currentTarget.style.borderColor = "var(--border-error-subtle)";
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.color = "var(--text-quaternary)";
                            e.currentTarget.style.backgroundColor = "transparent";
                            e.currentTarget.style.borderColor = "var(--border-primary)";
                          }}
                          title="Remove connector"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {showAddForm && (
            <div
              ref={formRef}
              className="flex flex-col"
              style={{
                padding: "var(--spacing-xl) 0",
                gap: "var(--spacing-xl)",
              }}
            >
              {/* Separator above form */}
              <div
                style={{
                  height: "1px",
                  backgroundColor: "var(--border-tertiary)",
                }}
              />

              {/* Form header */}
              <div
                className="flex items-center"
                style={{ gap: "var(--spacing-md)" }}
              >
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{
                    width: "var(--size-icon-3xl)",
                    height: "var(--size-icon-3xl)",
                    borderRadius: "var(--radius-darrow-md)",
                    border: "2px dashed var(--border-brand)",
                    backgroundColor: "var(--bg-brand-primary)",
                  }}
                >
                  <Plus size={18} style={{ color: "var(--fg-brand-primary)" }} />
                </div>
                <div className="flex flex-col" style={{ gap: "var(--spacing-xxs)" }}>
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: "var(--text-primary)",
                      lineHeight: "var(--line-height-sm)",
                    }}
                  >
                    Add Custom Connector
                  </span>
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-tertiary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    Connect any system via webhook
                  </span>
                </div>
              </div>

              {/* Form fields */}
              <div
                className="flex flex-col"
                style={{
                  gap: "var(--spacing-lg)",
                  padding: "var(--spacing-xl)",
                  backgroundColor: "var(--bg-secondary)",
                  borderRadius: "var(--radius-darrow-md)",
                  border: "1px solid var(--border-primary)",
                }}
              >
                {/* Row 1: Name + Category */}
                <div
                  className="flex"
                  style={{ gap: "var(--spacing-lg)" }}
                >
                  <div
                    className="flex flex-col flex-1"
                    style={{ gap: "var(--spacing-xs)" }}
                  >
                    <label
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--text-tertiary)",
                        lineHeight: "var(--line-height-xs)",
                      }}
                    >
                      Name <span style={{ color: "var(--text-error-primary)" }}>*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Internal Risk API"
                      value={formName}
                      onChange={(e) => { setFormName(e.target.value); setFormError(""); }}
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-sm)",
                        fontWeight: "var(--font-weight-normal)",
                        color: "var(--text-primary)",
                        lineHeight: "var(--line-height-sm)",
                        backgroundColor: "var(--bg-primary)",
                        border: "1px solid var(--border-secondary)",
                        borderRadius: "var(--radius-darrow-sm)",
                        padding: "var(--spacing-md) var(--spacing-lg)",
                        width: "100%",
                        height: "var(--size-input-height)",
                        outline: "none",
                        transition: "border-color 0.15s ease",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "var(--border-brand-alt)";
                        e.currentTarget.style.boxShadow = "0 0 0 3px var(--focus-ring)";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "var(--border-secondary)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    />
                  </div>
                  <div
                    className="flex flex-col flex-1"
                    style={{ gap: "var(--spacing-xs)" }}
                  >
                    <label
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--text-tertiary)",
                        lineHeight: "var(--line-height-xs)",
                      }}
                    >
                      Category
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. RiskOps, CRM"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-sm)",
                        fontWeight: "var(--font-weight-normal)",
                        color: "var(--text-primary)",
                        lineHeight: "var(--line-height-sm)",
                        backgroundColor: "var(--bg-primary)",
                        border: "1px solid var(--border-secondary)",
                        borderRadius: "var(--radius-darrow-sm)",
                        padding: "var(--spacing-md) var(--spacing-lg)",
                        width: "100%",
                        height: "var(--size-input-height)",
                        outline: "none",
                        transition: "border-color 0.15s ease",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "var(--border-brand-alt)";
                        e.currentTarget.style.boxShadow = "0 0 0 3px var(--focus-ring)";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "var(--border-secondary)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    />
                  </div>
                </div>

                {/* Row 2: Webhook URL */}
                <div
                  className="flex flex-col"
                  style={{ gap: "var(--spacing-xs)" }}
                >
                  <label
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-tertiary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    Webhook URL <span style={{ color: "var(--text-error-primary)" }}>*</span>
                  </label>
                  <input
                    type="url"
                    placeholder="https://api.example.com/webhook"
                    value={formWebhookUrl}
                    onChange={(e) => { setFormWebhookUrl(e.target.value); setFormError(""); }}
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-primary)",
                      lineHeight: "var(--line-height-sm)",
                      backgroundColor: "var(--bg-primary)",
                      border: `1px solid ${urlHasError ? "var(--border-error)" : "var(--border-secondary)"}`,
                      borderRadius: "var(--radius-darrow-sm)",
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      width: "100%",
                      height: "var(--size-input-height)",
                      outline: "none",
                      transition: "border-color 0.15s ease",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = urlHasError ? "var(--border-error)" : "var(--border-brand-alt)";
                      e.currentTarget.style.boxShadow = `${urlHasError ? "var(--focus-ring-error)" : "var(--focus-ring)"}`;
                    }}
                    onBlur={(e) => {
                      setUrlTouched(true);
                      e.currentTarget.style.boxShadow = "none";
                      const val = e.currentTarget.value.trim();
                      const hasErr = val !== "" && !isValidWebhookUrl(val);
                      e.currentTarget.style.borderColor = hasErr ? "var(--border-error)" : "var(--border-secondary)";
                    }}
                  />
                </div>

                {/* Row 3: Description */}
                <div
                  className="flex flex-col"
                  style={{ gap: "var(--spacing-xs)" }}
                >
                  <label
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-tertiary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    Description
                  </label>
                  <input
                    type="text"
                    placeholder="Brief description of what this connector does"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-primary)",
                      lineHeight: "var(--line-height-sm)",
                      backgroundColor: "var(--bg-primary)",
                      border: "1px solid var(--border-secondary)",
                      borderRadius: "var(--radius-darrow-sm)",
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      width: "100%",
                      height: "var(--size-input-height)",
                      outline: "none",
                      transition: "border-color 0.15s ease",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "var(--border-brand-alt)";
                      e.currentTarget.style.boxShadow = "0 0 0 3px var(--focus-ring)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "var(--border-secondary)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Error */}
                {formError && (
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-error-primary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    {formError}
                  </div>
                )}
                {urlHasError && (
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-error-primary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    Please enter a valid URL starting with https:// or http://.
                  </div>
                )}

                {/* Buttons */}
                <div
                  className="flex items-center justify-end"
                  style={{ gap: "var(--spacing-md)", paddingTop: "var(--spacing-xs)" }}
                >
                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      resetForm();
                    }}
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: "var(--text-secondary)",
                      lineHeight: "var(--line-height-sm)",
                      backgroundColor: "var(--bg-primary)",
                      border: "1px solid var(--border-secondary)",
                      borderRadius: "var(--radius-darrow-md)",
                      padding: "var(--spacing-md) var(--spacing-xl)",
                      cursor: "pointer",
                      transition: "background-color 0.12s ease",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = "var(--bg-primary)";
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddConnector}
                    className="flex items-center"
                    style={{
                      gap: "var(--spacing-sm)",
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: "var(--text-white)",
                      lineHeight: "var(--line-height-sm)",
                      backgroundColor: "var(--bg-brand-solid)",
                      border: "none",
                      borderRadius: "var(--radius-darrow-md)",
                      padding: "var(--spacing-md) var(--spacing-xl)",
                      cursor: "pointer",
                      transition: "background-color 0.15s ease",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "var(--bg-brand-solid-hover)";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "var(--bg-brand-solid)";
                    }}
                  >
                    <Plus size={14} />
                    Add Connector
                  </button>
                </div>
              </div>
            </div>
          )}
          {!showAddForm && (
            <div style={{ paddingTop: "var(--spacing-md)", paddingBottom: "var(--spacing-md)" }}>
              <div
                style={{
                  height: "1px",
                  backgroundColor: "var(--border-tertiary)",
                  marginBottom: "var(--spacing-xl)",
                }}
              />
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center"
                style={{
                  gap: "var(--spacing-md)",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-brand-tertiary)",
                  lineHeight: "var(--line-height-sm)",
                  backgroundColor: "transparent",
                  border: "1px dashed var(--border-brand)",
                  borderRadius: "var(--radius-darrow-md)",
                  padding: "var(--spacing-lg) var(--spacing-xl)",
                  cursor: "pointer",
                  width: "100%",
                  transition: "background-color 0.15s ease, border-color 0.15s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--bg-brand-primary)";
                  e.currentTarget.style.borderColor = "var(--border-brand-alt)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.borderColor = "var(--border-brand)";
                }}
              >
                <Plus size={16} style={{ color: "var(--fg-brand-primary)" }} />
                Add Custom Connector
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between shrink-0"
          style={{
            padding: "var(--spacing-xl) var(--spacing-3xl)",
            borderTop: "1px solid var(--border-primary)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-tiny)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-quaternary)",
              lineHeight: "var(--line-height-2xs)",
            }}
          >
            Connections are scoped to this workspace.
          </span>
          <button
            onClick={onClose}
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--text-secondary)",
              lineHeight: "var(--line-height-sm)",
              backgroundColor: "var(--bg-primary)",
              border: "1px solid var(--border-secondary)",
              borderRadius: "var(--radius-darrow-md)",
              padding: "var(--spacing-md) var(--spacing-xl)",
              cursor: "pointer",
              transition: "background-color 0.12s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary)";
            }}
          >
            Done
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalIn {
          from { opacity: 0; transform: translate(-50%, -48%); }
          to { opacity: 1; transform: translate(-50%, -50%); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}