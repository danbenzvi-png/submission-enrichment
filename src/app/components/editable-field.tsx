import { useState, useRef, useEffect } from "react";
import { Check, ExternalLink, Pencil, Sparkles, X } from "lucide-react";

interface SourceDoc {
  label: string;
  page?: number;
}

interface EditableFieldProps {
  label: string;
  value: string;
  onSave: (value: string) => void;
  isAiExtracted: boolean;
  sourceDoc?: SourceDoc;
  onOpenSource?: (sourceDoc: SourceDoc, fieldLabel: string) => void;
  /** When true, the field renders in inline-edit mode without individual save/cancel buttons */
  bulkEditing?: boolean;
  /** Called in bulk-edit mode on every keystroke */
  onBulkChange?: (value: string) => void;
}

export function EditableField({
  label,
  value,
  onSave,
  isAiExtracted,
  sourceDoc,
  onOpenSource,
  bulkEditing = false,
  onBulkChange,
}: EditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [isHovered, setIsHovered] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync value when it changes externally (e.g. cancel bulk edit)
  useEffect(() => {
    if (!isEditing && !bulkEditing) {
      setEditValue(value);
    }
  }, [value, isEditing, bulkEditing]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    onSave(editValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  const sourceLabel = sourceDoc
    ? sourceDoc.page != null
      ? `${sourceDoc.label}, p.${sourceDoc.page}`
      : sourceDoc.label
    : null;

  const showInput = isEditing || bulkEditing;

  return (
    <div
      className="flex flex-col w-full"
      style={{
        padding: "var(--spacing-lg) var(--spacing-md)",
        gap: "var(--spacing-xxs)",
        borderRadius: "var(--radius-darrow-sm)",
        backgroundColor:
          bulkEditing
            ? "transparent"
            : isHovered && !isEditing
              ? "var(--bg-secondary)"
              : "transparent",
        transition: "background-color 0.12s ease",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main row */}
      <div
        className="flex items-center justify-between w-full"
        style={{
          minHeight: "32px",
          gap: "var(--spacing-xl)",
        }}
      >
        {/* Label */}
        <span
          className="shrink-0"
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-tertiary)",
            lineHeight: "var(--line-height-sm)",
            width: "180px",
          }}
        >
          {label}
        </span>

        {/* Value area */}
        <div
          className="flex items-center flex-1"
          style={{
            gap: "var(--spacing-md)",
            minWidth: 0,
          }}
        >
          {showInput ? (
            <div
              className="flex items-center flex-1"
              style={{ gap: "var(--spacing-sm)" }}
            >
              <input
                ref={inputRef}
                type="text"
                value={bulkEditing ? value : editValue}
                onChange={(e) => {
                  if (bulkEditing) {
                    onBulkChange?.(e.target.value);
                  } else {
                    setEditValue(e.target.value);
                  }
                }}
                onKeyDown={bulkEditing ? undefined : handleKeyDown}
                onBlur={bulkEditing ? undefined : handleSave}
                className="flex-1 outline-none"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-primary)",
                  lineHeight: "var(--line-height-sm)",
                  height: "36px",
                  padding: "0 var(--spacing-lg)",
                  borderRadius: "var(--radius-darrow-md)",
                  border: bulkEditing
                    ? "1px solid var(--border-secondary)"
                    : "1px solid var(--border-brand-alt)",
                  backgroundColor: "var(--bg-primary)",
                  boxShadow: bulkEditing ? "none" : "var(--focus-ring)",
                  minWidth: 0,
                  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                }}
                onFocus={(e) => {
                  if (bulkEditing) {
                    e.currentTarget.style.borderColor = "var(--border-brand-alt)";
                    e.currentTarget.style.boxShadow = "var(--focus-ring)";
                  }
                }}
                onFocusCapture={undefined}
                onBlurCapture={(e) => {
                  if (bulkEditing) {
                    e.currentTarget.style.borderColor = "var(--border-secondary)";
                    e.currentTarget.style.boxShadow = "none";
                  }
                }}
              />
              {/* Individual save/cancel only in single-edit mode */}
              {!bulkEditing && (
                <>
                  <button
                    onClick={handleSave}
                    className="flex items-center justify-center shrink-0"
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "var(--radius-darrow-sm)",
                      border: "none",
                      backgroundColor: "var(--bg-brand-solid)",
                      cursor: "pointer",
                      transition: "background-color 0.15s ease",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = "var(--bg-brand-solid-hover)";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = "var(--bg-brand-solid)";
                    }}
                  >
                    <Check size={14} style={{ color: "var(--text-white)" }} />
                  </button>
                  <button
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleCancel();
                    }}
                    className="flex items-center justify-center shrink-0"
                    style={{
                      width: "28px",
                      height: "28px",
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
                    <X size={14} style={{ color: "var(--fg-tertiary)" }} />
                  </button>
                </>
              )}
            </div>
          ) : (
            <>
              <span
                className="flex-1 truncate"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-primary)",
                  lineHeight: "var(--line-height-sm)",
                  minWidth: 0,
                }}
              >
                {value}
              </span>

              {/* Status indicator */}
              {isAiExtracted ? (
                <span
                  className="flex items-center shrink-0"
                  style={{
                    gap: "var(--spacing-xs)",
                  }}
                >
                  <Sparkles
                    size={10}
                    style={{ color: "var(--fg-quaternary)" }}
                  />
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-tiny)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-quaternary)",
                      lineHeight: "var(--line-height-2xs)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    auto
                  </span>
                </span>
              ) : (
                <span
                  className="flex items-center shrink-0"
                  style={{
                    gap: "var(--spacing-xs)",
                    padding: "var(--spacing-xxs) var(--spacing-sm)",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--status-success-bg)",
                    border: "1px solid var(--status-success-border)",
                  }}
                >
                  <Check
                    size={10}
                    style={{ color: "var(--fg-success-primary)" }}
                  />
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-tiny)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--status-success-text)",
                      lineHeight: "var(--line-height-2xs)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Edited
                  </span>
                </span>
              )}

              {/* Edit button - visible on hover */}
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center justify-center shrink-0"
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "var(--radius-darrow-sm)",
                  border: "1px solid var(--border-primary)",
                  backgroundColor: "var(--bg-primary)",
                  cursor: "pointer",
                  transition: "opacity 0.15s ease, background-color 0.15s ease",
                  opacity: isHovered ? 1 : 0,
                  pointerEvents: isHovered ? "auto" : "none",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--bg-primary)";
                }}
              >
                <Pencil size={12} style={{ color: "var(--fg-tertiary)" }} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Source document provenance row — hidden during bulk edit */}
      {isAiExtracted && sourceLabel && !showInput && (
        <div
          className="flex items-center"
          style={{
            marginLeft: "calc(var(--spacing-5xl) * 4 + var(--spacing-2xl))",
            paddingLeft: "var(--spacing-xl)",
            gap: "var(--spacing-xs)",
          }}
        >
          <ExternalLink
            size={10}
            style={{ color: "var(--fg-quaternary)", flexShrink: 0 }}
          />
          <button
            onClick={() => {
              if (onOpenSource && sourceDoc) {
                onOpenSource(sourceDoc, label);
              }
            }}
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-tiny)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--text-brand-tertiary)",
              lineHeight: "var(--line-height-2xs)",
              whiteSpace: "nowrap",
              background: "none",
              border: "none",
              padding: 0,
              cursor: "pointer",
              textDecoration: "none",
              transition: "color 0.12s ease",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.textDecoration = "underline")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.textDecoration = "none")
            }
          >
            {sourceLabel}
          </button>
        </div>
      )}
    </div>
  );
}