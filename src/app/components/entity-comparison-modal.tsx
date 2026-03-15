import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Building,
  Building2,
  ChevronDown,
  ArrowRightLeft,
  Equal,
  Minus,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface FieldData {
  key: string;
  label: string;
  value: string;
  isAiExtracted: boolean;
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

interface EntityComparisonModalProps {
  entities: SelectedEntity[];
  entitySectionsMap: Map<string, FieldSection[]>;
  onClose: () => void;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function truncateName(name: string, max = 20): string {
  if (name.length <= max) return name;
  return name.slice(0, max) + "…";
}

/** Gather all unique field keys across all entities in section order */
function getAllFieldKeys(
  entitySectionsMap: Map<string, FieldSection[]>
): { sectionTitle: string; fields: { key: string; label: string }[] }[] {
  const first = entitySectionsMap.values().next().value;
  if (!first) return [];
  return first.map((section: FieldSection) => ({
    sectionTitle: section.title,
    fields: section.fields.map((f: FieldData) => ({ key: f.key, label: f.label })),
  }));
}

/** Get a field value for a given entity/key */
function getFieldValue(
  entityId: string,
  fieldKey: string,
  entitySectionsMap: Map<string, FieldSection[]>
): { value: string; isAiExtracted: boolean } | null {
  const sections = entitySectionsMap.get(entityId);
  if (!sections) return null;
  for (const section of sections) {
    const field = section.fields.find((f) => f.key === fieldKey);
    if (field) return { value: field.value, isAiExtracted: field.isAiExtracted };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/*  Filter toggle                                                      */
/* ------------------------------------------------------------------ */

type CompareFilter = "all" | "differences" | "matches";

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export function EntityComparisonModal({
  entities,
  entitySectionsMap,
  onClose,
}: EntityComparisonModalProps) {
  const [filter, setFilter] = useState<CompareFilter>("all");
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(
    () => new Set()
  );

  const fieldStructure = useMemo(
    () => getAllFieldKeys(entitySectionsMap),
    [entitySectionsMap]
  );

  // Compute diff stats
  const diffStats = useMemo(() => {
    let totalFields = 0;
    let diffFields = 0;
    let matchFields = 0;

    for (const section of fieldStructure) {
      for (const field of section.fields) {
        totalFields++;
        const values = entities.map(
          (ent) => getFieldValue(ent.id, field.key, entitySectionsMap)?.value || ""
        );
        const allSame = values.every((v) => v === values[0]);
        if (allSame) matchFields++;
        else diffFields++;
      }
    }
    return { totalFields, diffFields, matchFields };
  }, [fieldStructure, entities, entitySectionsMap]);

  // Filter sections by filter type
  const filteredStructure = useMemo(() => {
    if (filter === "all") return fieldStructure;

    return fieldStructure
      .map((section) => ({
        ...section,
        fields: section.fields.filter((field) => {
          const values = entities.map(
            (ent) =>
              getFieldValue(ent.id, field.key, entitySectionsMap)?.value || ""
          );
          const allSame = values.every((v) => v === values[0]);
          return filter === "differences" ? !allSame : allSame;
        }),
      }))
      .filter((section) => section.fields.length > 0);
  }, [fieldStructure, filter, entities, entitySectionsMap]);

  const toggleSection = (title: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 flex items-center justify-center"
        style={{ zIndex: 100 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0"
          style={{ backgroundColor: "var(--overlay-bg-heavy)" }}
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="flex flex-col relative"
          style={{
            width: "90vw",
            maxWidth: entities.length <= 3 ? "920px" : "1100px",
            maxHeight: "85vh",
            backgroundColor: "var(--bg-primary)",
            borderRadius: "var(--radius-darrow-xl)",
            border: "1px solid var(--border-primary)",
            boxShadow: "var(--shadow-2xl)",
            overflow: "hidden",
          }}
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.25 }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between shrink-0"
            style={{
              padding: "var(--spacing-xl) var(--spacing-3xl)",
              borderBottom: "1px solid var(--border-primary)",
              backgroundColor: "var(--bg-secondary)",
            }}
          >
            <div
              className="flex items-center"
              style={{ gap: "var(--spacing-lg)" }}
            >
              <div
                className="flex items-center justify-center"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "var(--radius-darrow-md)",
                  backgroundColor: "var(--bg-brand-primary)",
                }}
              >
                <ArrowRightLeft
                  size={16}
                  style={{ color: "var(--fg-brand-primary)" }}
                />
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
                  Compare Entities
                </span>
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-quaternary)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                >
                  {entities.length} entities &middot;{" "}
                  {diffStats.diffFields} differences &middot;{" "}
                  {diffStats.matchFields} matches
                </span>
              </div>
            </div>

            <div
              className="flex items-center"
              style={{ gap: "var(--spacing-lg)" }}
            >
              {/* Filter pills */}
              <div
                className="flex items-center"
                style={{
                  gap: "var(--spacing-xs)",
                  padding: "var(--spacing-xxs)",
                  borderRadius: "var(--radius-darrow-md)",
                  backgroundColor: "var(--bg-tertiary)",
                }}
              >
                {(
                  [
                    { key: "all", label: "All", count: diffStats.totalFields },
                    {
                      key: "differences",
                      label: "Differences",
                      count: diffStats.diffFields,
                    },
                    {
                      key: "matches",
                      label: "Matches",
                      count: diffStats.matchFields,
                    },
                  ] as { key: CompareFilter; label: string; count: number }[]
                ).map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className="flex items-center"
                    style={{
                      gap: "var(--spacing-xs)",
                      padding: "var(--spacing-xs) var(--spacing-lg)",
                      borderRadius: "var(--radius-darrow-sm)",
                      border:
                        filter === f.key
                          ? "1px solid var(--border-secondary)"
                          : "1px solid transparent",
                      backgroundColor:
                        filter === f.key
                          ? "var(--bg-primary)"
                          : "transparent",
                      boxShadow:
                        filter === f.key ? "var(--shadow-xs)" : "none",
                      cursor: "pointer",
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight:
                        filter === f.key
                          ? "var(--font-weight-semibold)"
                          : "var(--font-weight-medium)",
                      color:
                        filter === f.key
                          ? "var(--text-primary)"
                          : "var(--text-quaternary)",
                      lineHeight: "var(--line-height-xs)",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {f.label}
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-tiny)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--text-quaternary)",
                        lineHeight: "var(--line-height-tiny)",
                      }}
                    >
                      {f.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Close */}
              <button
                onClick={onClose}
                className="flex items-center justify-center"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "var(--radius-darrow-sm)",
                  border: "1px solid var(--border-primary)",
                  backgroundColor: "var(--bg-primary)",
                  cursor: "pointer",
                  transition: "background-color 0.12s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "var(--bg-primary-alt)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--bg-primary)";
                }}
                aria-label="Close comparison"
              >
                <X size={16} style={{ color: "var(--fg-tertiary)" }} />
              </button>
            </div>
          </div>

          {/* Sticky entity column headers */}
          <div
            className="flex items-stretch shrink-0"
            style={{
              borderBottom: "1px solid var(--border-primary)",
              backgroundColor: "var(--bg-primary)",
            }}
          >
            {/* Field label column */}
            <div
              className="flex items-center shrink-0"
              style={{
                width: 180,
                minWidth: 180,
                padding: "var(--spacing-lg) var(--spacing-xl)",
                borderRight: "1px solid var(--border-primary)",
              }}
            >
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-tiny)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-tiny)",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Field
              </span>
            </div>

            {/* Entity columns */}
            {entities.map((ent) => (
              <div
                key={ent.id}
                className="flex items-center flex-1"
                style={{
                  minWidth: 0,
                  padding: "var(--spacing-lg) var(--spacing-xl)",
                  borderRight: "1px solid var(--border-tertiary)",
                  gap: "var(--spacing-md)",
                }}
              >
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "var(--radius-darrow-sm)",
                    backgroundColor:
                      ent.relation === "named" || ent.relation === "parent"
                        ? "var(--bg-brand-primary)"
                        : "var(--bg-tertiary)",
                  }}
                >
                  {ent.relation === "parent" ? (
                    <Building
                      size={12}
                      style={{ color: "var(--fg-brand-primary)" }}
                    />
                  ) : (
                    <Building2
                      size={12}
                      style={{
                        color:
                          ent.relation === "named"
                            ? "var(--fg-brand-primary)"
                            : "var(--fg-quaternary)",
                      }}
                    />
                  )}
                </div>
                <div
                  className="flex flex-col"
                  style={{ gap: 0, minWidth: 0 }}
                >
                  <span
                    className="truncate"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: "var(--text-primary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    {truncateName(ent.name, 22)}
                  </span>
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-tiny)",
                      fontWeight: "var(--font-weight-medium)",
                      color:
                        ent.relation === "named" || ent.relation === "parent"
                          ? "var(--status-brand-text)"
                          : "var(--text-quaternary)",
                      lineHeight: "var(--line-height-tiny)",
                    }}
                  >
                    {ent.relation === "parent"
                      ? "Parent"
                      : ent.relation === "named"
                        ? "Named"
                        : "Subsidiary"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Scrollable body */}
          <div
            className="flex-1"
            style={{ overflowY: "auto", overflowX: "auto" }}
          >
            {filteredStructure.length === 0 && (
              <div
                className="flex flex-col items-center justify-center"
                style={{
                  padding: "var(--spacing-7xl) var(--spacing-3xl)",
                  gap: "var(--spacing-md)",
                }}
              >
                <Equal
                  size={40}
                  style={{ color: "var(--fg-quaternary)" }}
                />
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "var(--text-sm)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-primary)",
                    lineHeight: "var(--line-height-sm)",
                  }}
                >
                  {filter === "differences"
                    ? "No differences found"
                    : "No matches found"}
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
                  {filter === "differences"
                    ? "All fields have identical values across entities."
                    : "No fields share the same value across entities."}
                </span>
              </div>
            )}

            {filteredStructure.map((section) => {
              const isSectionCollapsed = collapsedSections.has(
                section.sectionTitle
              );

              return (
                <div key={section.sectionTitle}>
                  {/* Section header row */}
                  <button
                    onClick={() => toggleSection(section.sectionTitle)}
                    className="flex items-center w-full"
                    style={{
                      padding: "var(--spacing-md) var(--spacing-xl)",
                      backgroundColor: "var(--bg-quaternary)",
                      border: "none",
                      borderBottom: "1px solid var(--border-primary)",
                      cursor: "pointer",
                      gap: "var(--spacing-md)",
                      transition: "background-color 0.12s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "var(--bg-primary-alt)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "var(--bg-quaternary)";
                    }}
                  >
                    <ChevronDown
                      size={14}
                      style={{
                        color: "var(--fg-quaternary)",
                        transition: "transform 0.2s ease",
                        transform: isSectionCollapsed
                          ? "rotate(-90deg)"
                          : "rotate(0deg)",
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-tiny)",
                        fontWeight: "var(--font-weight-semibold)",
                        color: "var(--text-quaternary)",
                        lineHeight: "var(--line-height-tiny)",
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                      }}
                    >
                      {section.sectionTitle}
                    </span>
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-tiny)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--text-quaternary)",
                        lineHeight: "var(--line-height-tiny)",
                        backgroundColor: "var(--bg-tertiary)",
                        borderRadius: "var(--radius-full)",
                        padding: "0px var(--spacing-sm)",
                      }}
                    >
                      {section.fields.length}
                    </span>
                  </button>

                  {/* Field rows */}
                  {!isSectionCollapsed &&
                    section.fields.map((field) => {
                      const values = entities.map(
                        (ent) =>
                          getFieldValue(ent.id, field.key, entitySectionsMap)
                            ?.value || ""
                      );
                      const allSame = values.every((v) => v === values[0]);
                      const isDiff = !allSame;

                      return (
                        <div
                          key={field.key}
                          className="flex items-stretch"
                          style={{
                            borderBottom: "1px solid var(--border-tertiary)",
                            backgroundColor: isDiff
                              ? "var(--status-warning-bg)"
                              : "var(--bg-primary)",
                            minHeight: 44,
                          }}
                        >
                          {/* Field label */}
                          <div
                            className="flex items-center shrink-0"
                            style={{
                              width: 180,
                              minWidth: 180,
                              padding:
                                "var(--spacing-md) var(--spacing-xl)",
                              borderRight:
                                "1px solid var(--border-primary)",
                              gap: "var(--spacing-sm)",
                            }}
                          >
                            {isDiff && (
                              <Minus
                                size={10}
                                style={{
                                  color: "var(--status-warning-text)",
                                  flexShrink: 0,
                                }}
                              />
                            )}
                            <span
                              style={{
                                fontFamily: "'Inter', sans-serif",
                                fontSize: "var(--text-xs)",
                                fontWeight: "var(--font-weight-medium)",
                                color: isDiff
                                  ? "var(--status-warning-text)"
                                  : "var(--text-tertiary)",
                                lineHeight: "var(--line-height-xs)",
                              }}
                            >
                              {field.label}
                            </span>
                          </div>

                          {/* Entity value columns */}
                          {entities.map((ent, idx) => {
                            const fieldData = getFieldValue(
                              ent.id,
                              field.key,
                              entitySectionsMap
                            );
                            const val = fieldData?.value || "—";
                            const isEdited = fieldData
                              ? !fieldData.isAiExtracted
                              : false;

                            return (
                              <div
                                key={ent.id}
                                className="flex items-center flex-1"
                                style={{
                                  minWidth: 0,
                                  padding:
                                    "var(--spacing-md) var(--spacing-xl)",
                                  borderRight:
                                    idx < entities.length - 1
                                      ? "1px solid var(--border-tertiary)"
                                      : "none",
                                  gap: "var(--spacing-sm)",
                                }}
                              >
                                <span
                                  className="truncate"
                                  title={val}
                                  style={{
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: "var(--text-xs)",
                                    fontWeight: "var(--font-weight-normal)",
                                    color:
                                      val === "—" || val === "N/A"
                                        ? "var(--text-placeholder)"
                                        : "var(--text-primary)",
                                    lineHeight: "var(--line-height-xs)",
                                    flex: 1,
                                    minWidth: 0,
                                  }}
                                >
                                  {val}
                                </span>
                                {isEdited && (
                                  <span
                                    style={{
                                      fontFamily: "'Inter', sans-serif",
                                      fontSize: "var(--text-tiny)",
                                      fontWeight: "var(--font-weight-medium)",
                                      color: "var(--status-success-text)",
                                      lineHeight: "var(--line-height-tiny)",
                                      whiteSpace: "nowrap",
                                      flexShrink: 0,
                                    }}
                                  >
                                    edited
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div
            className="flex items-center justify-between shrink-0"
            style={{
              padding: "var(--spacing-lg) var(--spacing-3xl)",
              borderTop: "1px solid var(--border-primary)",
              backgroundColor: "var(--bg-secondary)",
            }}
          >
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-quaternary)",
                lineHeight: "var(--line-height-xs)",
              }}
            >
              {diffStats.diffFields > 0
                ? `${diffStats.diffFields} field${diffStats.diffFields > 1 ? "s" : ""} differ across entities`
                : "All fields match across entities"}
            </span>
            <button
              onClick={onClose}
              className="flex items-center"
              style={{
                gap: "var(--spacing-sm)",
                height: "36px",
                padding: "0 var(--spacing-xl)",
                borderRadius: "var(--radius-darrow-md)",
                border: "1px solid var(--border-secondary)",
                backgroundColor: "var(--bg-primary)",
                cursor: "pointer",
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-secondary)",
                lineHeight: "var(--line-height-xs)",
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
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}