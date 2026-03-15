/* ------------------------------------------------------------------ */
/*  Submission Data Tab — Shows extracted submission fields           */
/* ------------------------------------------------------------------ */

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronDown,
  Sparkles,
  CheckCircle2,
  Clock,
  Files,
  FileText,
  Building2,
  Building,
  PenLine,
  X,
  Check,
  Copy,
  ArrowRightLeft,
  Plug2,
} from "lucide-react";
import { EditableField } from "../editable-field";
import { Button } from "../ui/button";
import { ExportDropdown } from "../export-dropdown";
import { ConnectorsModal } from "../connectors-modal";
import { EntityComparisonModal } from "../entity-comparison-modal";

interface SourceDoc {
  label: string;
  page?: number;
}

interface FieldData {
  key: string;
  label: string;
  value: string;
  isAiExtracted: boolean;
  sourceDoc?: SourceDoc;
}

interface FieldSection {
  title: string;
  fields: FieldData[];
}

interface SelectedEntity {
  id: string;
  name: string;
  relation: string;
}

const SOURCE_SUBMISSION = "Submission.pdf";
const SOURCE_ANNUAL = "Annual Report 2025.pdf";
const SOURCE_PROXY = "Proxy Statement 2025.pdf";

const SESSION_KEY = "submission-breakdown-collapsed";

function loadCollapsedSections(): Set<number> {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) {
      const arr = JSON.parse(stored);
      if (Array.isArray(arr)) return new Set(arr);
    }
  } catch (_e) {
    // ignore
  }
  return new Set();
}

function saveCollapsedSections(collapsed: Set<number>) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify([...collapsed]));
  } catch (_e) {
    // ignore
  }
}

function generateEntitySections(entity: SelectedEntity): FieldSection[] {
  const isNamed = entity.relation === "named";
  const isParent = entity.relation === "parent";

  const entityVariants: Record<string, Partial<Record<string, string>>> = {
    "Acme Corporation Inc.": {
      company_type: "Public",
      ticker: "ACME (NYSE)",
      industry: "Manufacturing — Industrial Equipment",
      sic_code: "3559 — Special Industry Machinery",
      year_founded: "1987",
      revenue: "$4.2B",
      employees: "12,400",
      headquarters: "Chicago, IL",
      policy_limit: "$50M",
      retention: "$5M",
    },
    "Acme Manufacturing Co.": {
      company_type: "Subsidiary",
      industry: "Manufacturing — Custom Parts",
      sic_code: "3599 — Industrial and Commercial Machinery",
      year_founded: "1992",
      revenue: "$890M",
      employees: "2,100",
      headquarters: "Gary, IN",
      policy_limit: "$25M",
      retention: "$2M",
    },
    "Acme Technologies Corp.": {
      company_type: "Subsidiary",
      industry: "Technology — Software Solutions",
      sic_code: "7372 — Prepackaged Software",
      year_founded: "2015",
      revenue: "$310M",
      employees: "840",
      headquarters: "Austin, TX",
      policy_limit: "$15M",
      retention: "$1M",
    },
  };

  const variant = entityVariants[entity.name] || {};

  return [
    {
      title: "Company Information",
      fields: [
        {
          key: "company_name",
          label: "Company Name",
          value: entity.name,
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_SUBMISSION, page: 1 },
        },
        {
          key: "company_type",
          label: "Company Type",
          value: variant.company_type || "Private",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_ANNUAL, page: 3 },
        },
        {
          key: "ticker",
          label: "Ticker Symbol",
          value: variant.ticker || "N/A",
          isAiExtracted: false,
        },
        {
          key: "industry",
          label: "Industry",
          value: variant.industry || "Manufacturing",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_ANNUAL, page: 5 },
        },
        {
          key: "sic_code",
          label: "SIC Code",
          value: variant.sic_code || "3500",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_SUBMISSION, page: 2 },
        },
        {
          key: "year_founded",
          label: "Year Founded",
          value: variant.year_founded || "1995",
          isAiExtracted: true,
        },
      ],
    },
    {
      title: "Financial & Operations",
      fields: [
        {
          key: "revenue",
          label: "Annual Revenue",
          value: variant.revenue || "$1.8B",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_ANNUAL, page: 12 },
        },
        {
          key: "employees",
          label: "Employee Count",
          value: variant.employees || "5,200",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_ANNUAL, page: 18 },
        },
        {
          key: "headquarters",
          label: "Headquarters",
          value: variant.headquarters || "New York, NY",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_SUBMISSION, page: 1 },
        },
        {
          key: "locations",
          label: "Operating Locations",
          value: "15 facilities across 8 states",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_ANNUAL, page: 24 },
        },
      ],
    },
    {
      title: "Coverage Details",
      fields: [
        {
          key: "policy_limit",
          label: "Policy Limit Requested",
          value: variant.policy_limit || "$25M",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_SUBMISSION, page: 3 },
        },
        {
          key: "retention",
          label: "Retention",
          value: variant.retention || "$2.5M",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_SUBMISSION, page: 3 },
        },
        {
          key: "prior_carrier",
          label: "Prior Carrier",
          value: "Liberty Mutual Insurance",
          isAiExtracted: true,
          sourceDoc: { label: SOURCE_SUBMISSION, page: 4 },
        },
        {
          key: "expiring_premium",
          label: "Expiring Premium",
          value: "$420,000",
          isAiExtracted: false,
        },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  Stat chip                                                          */
/* ------------------------------------------------------------------ */

function StatChip({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
      {icon}
      <span
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-weight-semibold)",
          color: "var(--text-primary)",
          lineHeight: "var(--line-height-xs)",
        }}
      >
        {value}
      </span>
      <span
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-weight-normal)",
          color: "var(--text-tertiary)",
          lineHeight: "var(--line-height-xs)",
        }}
      >
        {label}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Relation badge                                                     */
/* ------------------------------------------------------------------ */

function RelationBadge({ relation }: { relation: string }) {
  let bg: string, border: string, color: string, text: string;

  if (relation === "named") {
    bg = "var(--status-brand-bg)";
    border = "var(--status-brand-border)";
    color = "var(--status-brand-text)";
    text = "Named";
  } else if (relation === "parent") {
    bg = "var(--status-info-bg)";
    border = "var(--status-info-border)";
    color = "var(--status-info-text)";
    text = "Parent";
  } else {
    bg = "var(--status-neutral-bg)";
    border = "var(--status-neutral-border)";
    color = "var(--status-neutral-text)";
    text = "Subsidiary";
  }

  return (
    <span
      style={{
        fontFamily: "var(--font-family-base)",
        fontSize: "var(--text-xs)",
        fontWeight: "var(--font-weight-medium)",
        color,
        backgroundColor: bg,
        border: `1px solid ${border}`,
        padding: "var(--spacing-xxs) var(--spacing-sm)",
        borderRadius: "var(--radius-full)",
        lineHeight: "var(--line-height-xs)",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {text}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Tab Component                                                 */
/* ------------------------------------------------------------------ */

export function SubmissionDataTab() {
  // Mock entities data - for now showing single entity (Acme Corporation Inc.)
  const selectedEntities: SelectedEntity[] = [
    { id: "named-1", name: "Acme Corporation Inc.", relation: "named" },
  ];

  const isMultiEntity = false; // Removed multi-entity tabs

  const [activeEntityId, setActiveEntityId] = useState<string>(
    selectedEntities[0]?.id || ""
  );

  const activeEntity = useMemo(
    () =>
      selectedEntities.find((e) => e.id === activeEntityId) ||
      selectedEntities[0],
    [selectedEntities, activeEntityId]
  );

  const [entitySectionsMap, setEntitySectionsMap] = useState<
    Map<string, FieldSection[]>
  >(() => {
    const map = new Map<string, FieldSection[]>();
    for (const ent of selectedEntities) {
      map.set(ent.id, generateEntitySections(ent));
    }
    return map;
  });

  const sections = useMemo(
    () => entitySectionsMap.get(activeEntityId) || [],
    [entitySectionsMap, activeEntityId]
  );

  const [collapsedSections, setCollapsedSections] = useState<Set<number>>(
    () => loadCollapsedSections()
  );

  const [isBulkEditing, setIsBulkEditing] = useState(false);
  const [bulkSnapshot, setBulkSnapshot] = useState<FieldSection[] | null>(null);
  const [bulkDirtyCount, setBulkDirtyCount] = useState(0);

  const handleSelectEntity = useCallback(
    (id: string) => {
      setActiveEntityId(id);
      setCollapsedSections(new Set());
      if (isBulkEditing) {
        setIsBulkEditing(false);
        setBulkSnapshot(null);
        setBulkDirtyCount(0);
      }
    },
    [isBulkEditing]
  );

  const entityProgress = useMemo(() => {
    const map = new Map<string, { total: number; edited: number }>();
    for (const [entityId, secs] of entitySectionsMap.entries()) {
      const totalFields = secs.reduce((acc, s) => acc + s.fields.length, 0);
      const editedFields = secs.reduce(
        (acc, s) => acc + s.fields.filter((f) => !f.isAiExtracted).length,
        0
      );
      map.set(entityId, { total: totalFields, edited: editedFields });
    }
    return map;
  }, [entitySectionsMap]);

  const toggleSection = (index: number) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      saveCollapsedSections(next);
      return next;
    });
  };

  const handleFieldSave = useCallback(
    (sectionIndex: number, fieldKey: string, newValue: string) => {
      setEntitySectionsMap((prev) => {
        const next = new Map(prev);
        const currentSections = next.get(activeEntityId);
        if (!currentSections) return prev;
        next.set(
          activeEntityId,
          currentSections.map((section, sIdx) => {
            if (sIdx !== sectionIndex) return section;
            return {
              ...section,
              fields: section.fields.map((field) => {
                if (field.key !== fieldKey) return field;
                return {
                  ...field,
                  value: newValue,
                  isAiExtracted:
                    newValue === field.value ? field.isAiExtracted : false,
                };
              }),
            };
          })
        );
        return next;
      });

      if (isBulkEditing) {
        setBulkDirtyCount((c) => c + 1);
      }
    },
    [activeEntityId, isBulkEditing]
  );

  const startBulkEdit = useCallback(() => {
    setBulkSnapshot(JSON.parse(JSON.stringify(sections)));
    setIsBulkEditing(true);
    setBulkDirtyCount(0);
    setCollapsedSections(new Set());
  }, [sections]);

  const cancelBulkEdit = useCallback(() => {
    if (bulkSnapshot) {
      setEntitySectionsMap((prev) => {
        const next = new Map(prev);
        next.set(activeEntityId, bulkSnapshot);
        return next;
      });
    }
    setIsBulkEditing(false);
    setBulkSnapshot(null);
    setBulkDirtyCount(0);
  }, [bulkSnapshot, activeEntityId]);

  const saveBulkEdit = useCallback(() => {
    setIsBulkEditing(false);
    setBulkSnapshot(null);
    setBulkDirtyCount(0);
  }, []);

  const stats = useMemo(() => {
    const totalFields = sections.reduce((acc, s) => acc + s.fields.length, 0);
    const aiFields = sections.reduce(
      (acc, s) => acc + s.fields.filter((f) => f.isAiExtracted).length,
      0
    );
    const editedFields = totalFields - aiFields;
    const sourceDocNames = new Set<string>();
    sections.forEach((s) =>
      s.fields.forEach((f) => {
        if (f.sourceDoc) sourceDocNames.add(f.sourceDoc.label);
      })
    );
    return {
      totalFields,
      aiFields,
      editedFields,
      sourceCount: sourceDocNames.size,
    };
  }, [sections]);

  const [isConnectorsModalOpen, setIsConnectorsModalOpen] = useState(false);
  const [isEntityComparisonModalOpen, setIsEntityComparisonModalOpen] =
    useState(false);

  const handleOpenConnectorsModal = useCallback(() => {
    setIsConnectorsModalOpen(true);
  }, []);

  const handleCloseConnectorsModal = useCallback(() => {
    setIsConnectorsModalOpen(false);
  }, []);

  const handleOpenEntityComparisonModal = useCallback(() => {
    setIsEntityComparisonModalOpen(true);
  }, []);

  const handleCloseEntityComparisonModal = useCallback(() => {
    setIsEntityComparisonModalOpen(false);
  }, []);

  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-3xl)" }}>
      {/* Stats bar */}
      <motion.div
        className="flex items-center flex-wrap"
        style={{
          gap: "var(--spacing-3xl)",
          padding: "var(--spacing-lg) var(--spacing-xl)",
          borderRadius: "var(--radius-darrow-md)",
          backgroundColor: "var(--bg-brand-primary)",
          border: "1px solid var(--status-brand-border)",
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <StatChip
          icon={<Sparkles size={12} style={{ color: "var(--fg-brand-primary)" }} />}
          value={`${stats.aiFields}`}
          label="fields extracted"
        />
        <StatChip
          icon={<CheckCircle2 size={12} style={{ color: "var(--fg-success-primary)" }} />}
          value={`${stats.editedFields}`}
          label="manually edited"
        />
        <StatChip
          icon={<Files size={12} style={{ color: "var(--fg-brand-primary)" }} />}
          value={`${stats.sourceCount}`}
          label="source docs"
        />
        <StatChip
          icon={<Clock size={12} style={{ color: "var(--fg-quaternary)" }} />}
          value="< 8s"
          label="extraction time"
        />
      </motion.div>

      {/* Entity tabs (multi-entity mode) */}
      {isMultiEntity && (
        <motion.div
          className="flex items-center"
          style={{
            gap: "var(--spacing-lg)",
            borderBottom: "1px solid var(--border-primary)",
            overflowX: "auto",
          }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          {selectedEntities.map((ent) => {
            const isActive = ent.id === activeEntityId;
            const progress = entityProgress.get(ent.id);
            const isComplete = progress && progress.edited > 0;

            return (
              <button
                key={ent.id}
                onClick={() => handleSelectEntity(ent.id)}
                className="flex items-center shrink-0"
                style={{
                  gap: "var(--spacing-md)",
                  padding: "var(--spacing-lg) var(--spacing-xl)",
                  backgroundColor: "transparent",
                  border: "none",
                  borderBottom: isActive
                    ? "2px solid var(--border-brand-alt)"
                    : "2px solid transparent",
                  cursor: "pointer",
                  transition: `all var(--transition-fast)`,
                  marginBottom: "-1px",
                  outline: "none",
                }}
                onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                aria-label={`View breakdown for ${ent.name}`}
              >
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "var(--radius-darrow-sm)",
                    backgroundColor: isActive
                      ? "var(--bg-brand-primary)"
                      : "var(--bg-tertiary)",
                  }}
                >
                  {ent.relation === "parent" ? (
                    <Building
                      size={12}
                      style={{
                        color: isActive
                          ? "var(--fg-brand-primary)"
                          : "var(--fg-quaternary)",
                      }}
                    />
                  ) : (
                    <Building2
                      size={12}
                      style={{
                        color: isActive
                          ? "var(--fg-brand-primary)"
                          : "var(--fg-quaternary)",
                      }}
                    />
                  )}
                </div>

                <span
                  className="truncate"
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-sm)",
                    fontWeight: isActive
                      ? "var(--font-weight-semibold)"
                      : "var(--font-weight-medium)",
                    color: isActive
                      ? "var(--text-primary)"
                      : "var(--text-quaternary)",
                    lineHeight: "var(--line-height-sm)",
                    maxWidth: 160,
                    transition: `color var(--transition-fast)`,
                  }}
                >
                  {ent.name}
                </span>

                <RelationBadge relation={ent.relation} />

                {isComplete && (
                  <CheckCircle2
                    size={14}
                    style={{
                      color: "var(--fg-success-primary)",
                      flexShrink: 0,
                    }}
                  />
                )}
              </button>
            );
          })}
        </motion.div>
      )}

      {/* Bulk edit toolbar */}
      <AnimatePresence>
        {isBulkEditing && (
          <motion.div
            className="flex items-center justify-between"
            style={{
              padding: "var(--spacing-lg) var(--spacing-xl)",
              borderRadius: "var(--radius-darrow-md)",
              backgroundColor: "var(--bg-brand-secondary)",
              border: "1px solid var(--border-brand)",
            }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
              <PenLine size={16} style={{ color: "var(--fg-brand-primary)" }} />
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-primary)",
                  lineHeight: "var(--line-height-sm)",
                }}
              >
                Bulk Edit Mode
              </span>
              {bulkDirtyCount > 0 && (
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--text-tertiary)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                >
                  {bulkDirtyCount} {bulkDirtyCount === 1 ? "change" : "changes"}
                </span>
              )}
            </div>
            <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
              <Button variant="secondary" size="sm" onClick={cancelBulkEdit}>
                <X size={14} />
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={saveBulkEdit}>
                <Check size={14} />
                Save Changes
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Extracted fields card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`fields-${activeEntityId}`}
          className="flex flex-col"
          style={{
            border: isBulkEditing
              ? "2px solid var(--border-brand)"
              : "1px solid var(--border-primary)",
            borderRadius: "var(--radius-darrow-xl)",
            backgroundColor: "var(--bg-primary)",
            overflow: "hidden",
            boxShadow: isBulkEditing ? "var(--focus-ring)" : "var(--shadow-xs)",
            transition: `border-color var(--transition-normal), box-shadow var(--transition-normal)`,
          }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
        >
          {sections.map((section, sectionIndex) => {
            const isCollapsed = collapsedSections.has(sectionIndex);
            const aiCount = section.fields.filter((f) => f.isAiExtracted).length;
            const editedCount = section.fields.length - aiCount;
            const allPopulated = section.fields.every(
              (f) => f.value.trim().length > 0
            );

            return (
              <div key={section.title}>
                {sectionIndex > 0 && (
                  <div
                    style={{
                      height: "1px",
                      backgroundColor: "var(--border-primary)",
                    }}
                  />
                )}

                {/* Section header */}
                <button
                  onClick={() => {
                    if (!isBulkEditing) toggleSection(sectionIndex);
                  }}
                  className="flex items-center justify-between w-full"
                  style={{
                    padding: "var(--spacing-xl) var(--spacing-3xl)",
                    backgroundColor: "var(--bg-secondary)",
                    border: "none",
                    cursor: isBulkEditing ? "default" : "pointer",
                    transition: `background-color var(--transition-fast)`,
                    outline: "none",
                  }}
                  onMouseEnter={(e) => {
                    if (!isBulkEditing)
                      e.currentTarget.style.backgroundColor =
                        "var(--bg-primary-alt)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
                  }}
                  onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                  onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                >
                  <div
                    className="flex items-center"
                    style={{ gap: "var(--spacing-md)" }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-tiny)",
                        fontWeight: "var(--font-weight-semibold)",
                        color: "var(--text-quaternary)",
                        textTransform: "uppercase",
                        letterSpacing: "var(--letter-spacing-wide)",
                        lineHeight: "var(--line-height-tiny)",
                      }}
                    >
                      {section.title}
                    </span>
                    {allPopulated && (
                      <CheckCircle2
                        size={14}
                        style={{ color: "var(--fg-success-primary)" }}
                      />
                    )}
                  </div>

                  <div
                    className="flex items-center"
                    style={{ gap: "var(--spacing-lg)" }}
                  >
                    <div
                      className="flex items-center"
                      style={{ gap: "var(--spacing-md)" }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-xs)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--text-tertiary)",
                          lineHeight: "var(--line-height-xs)",
                        }}
                      >
                        {aiCount} AI · {editedCount} Edited
                      </span>
                    </div>
                    {!isBulkEditing && (
                      <motion.div
                        animate={{ rotate: isCollapsed ? 0 : 180 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown
                          size={16}
                          style={{ color: "var(--fg-quaternary)" }}
                        />
                      </motion.div>
                    )}
                  </div>
                </button>

                {/* Section fields */}
                <AnimatePresence initial={false}>
                  {(!isCollapsed || isBulkEditing) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ overflow: "hidden" }}
                    >
                      <div
                        className="grid"
                        style={{
                          gridTemplateColumns: "repeat(2, 1fr)",
                          gap: "var(--spacing-xl)",
                          padding: "var(--spacing-3xl)",
                        }}
                      >
                        {section.fields.map((field) => (
                          <EditableField
                            key={field.key}
                            label={field.label}
                            value={field.value}
                            isAiExtracted={field.isAiExtracted}
                            sourceDoc={field.sourceDoc}
                            onSave={(newValue) =>
                              handleFieldSave(sectionIndex, field.key, newValue)
                            }
                            onOpenSource={() => {}}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Bulk edit action */}
      {!isBulkEditing && (
        <div className="flex items-center justify-end" style={{ gap: "var(--spacing-md)" }}>
          {/* Compare Entities (multi-entity only) */}
          {isMultiEntity && (
            <button
              onClick={handleOpenEntityComparisonModal}
              className="flex items-center"
              style={{
                gap: "var(--spacing-sm)",
                height: "36px",
                padding: "0 var(--spacing-lg)",
                borderRadius: "var(--radius-darrow-md)",
                border: "1px solid var(--border-secondary)",
                backgroundColor: "var(--bg-primary)",
                cursor: "pointer",
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-secondary)",
                lineHeight: "var(--line-height-xs)",
                transition: `background-color 0.12s ease`,
                outline: "none",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = "var(--bg-primary)";
              }}
              onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
              onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
              aria-label="Compare entities side by side"
            >
              <ArrowRightLeft size={14} style={{ color: "var(--fg-tertiary)" }} />
              Compare
            </button>
          )}

          {/* Connectors */}
          <button
            onClick={handleOpenConnectorsModal}
            className="flex items-center"
            style={{
              gap: "var(--spacing-sm)",
              height: "36px",
              padding: "0 var(--spacing-lg)",
              borderRadius: "var(--radius-darrow-md)",
              border: "1px solid var(--border-secondary)",
              backgroundColor: "var(--bg-primary)",
              cursor: "pointer",
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--text-secondary)",
              lineHeight: "var(--line-height-xs)",
              transition: `background-color 0.12s ease`,
              outline: "none",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary)";
            }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
          >
            <Plug2 size={14} style={{ color: "var(--fg-tertiary)" }} />
            Connectors
          </button>

          {/* Export dropdown */}
          <ExportDropdown sections={sections} companyName={activeEntity.name} />

          {/* Bulk edit button */}
          <Button variant="secondary" size="md" onClick={startBulkEdit}>
            <PenLine size={14} />
            Bulk Edit
          </Button>
        </div>
      )}

      {/* Connectors modal */}
      {isConnectorsModalOpen && (
        <ConnectorsModal onClose={handleCloseConnectorsModal} />
      )}

      {/* Entity comparison modal */}
      {isEntityComparisonModalOpen && (
        <EntityComparisonModal
          entities={selectedEntities}
          entitySectionsMap={entitySectionsMap}
          onClose={handleCloseEntityComparisonModal}
        />
      )}
    </div>
  );
}