import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Building,
  GitBranch,
  Loader2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Search,
  Globe,
  MapPin,
  Sparkles,
  Network,
  List,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ProgressStepper } from "../components/progress-stepper";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { useEnableDraftActions } from "../components/draft-context";
import { EntityHierarchyDiagram } from "../components/entity-hierarchy-diagram";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type EntityRelation = "parent" | "named" | "subsidiary";

interface EntityNode {
  id: string;
  name: string;
  legalName: string;
  relation: EntityRelation;
  jurisdiction: string;
  headquarters: string;
  revenueEstimate?: string;
  employees?: string;
  children?: EntityNode[];
}

/* ------------------------------------------------------------------ */
/*  Mock Data — Acme Corporation entity tree                           */
/* ------------------------------------------------------------------ */

const ENTITY_TREE: EntityNode = {
  id: "parent-1",
  name: "Acme Global Holdings Inc.",
  legalName: "Acme Global Holdings Inc.",
  relation: "parent",
  jurisdiction: "Delaware",
  headquarters: "Wilmington, Delaware",
  revenueEstimate: "Est. $4.1B",
  employees: "28,500",
  children: [
    {
      id: "named-1",
      name: "Acme Corporation Inc.",
      legalName: "Acme Corporation Inc.",
      relation: "named",
      jurisdiction: "Delaware",
      headquarters: "Wilmington, Delaware",
      revenueEstimate: "Est. $2.4B",
      employees: "12,400",
      children: [
        {
          id: "sub-1",
          name: "Acme Manufacturing Co.",
          legalName: "Acme Manufacturing Co.",
          relation: "subsidiary",
          jurisdiction: "Ohio",
          headquarters: "Cleveland, Ohio",
          revenueEstimate: "Est. $680M",
          employees: "3,200",
        },
        {
          id: "sub-2",
          name: "Acme Materials Inc.",
          legalName: "Acme Materials Inc.",
          relation: "subsidiary",
          jurisdiction: "Texas",
          headquarters: "Houston, Texas",
          revenueEstimate: "Est. $420M",
          employees: "1,800",
        },
      ],
    },
    {
      id: "sub-4",
      name: "Acme Technologies Corp.",
      legalName: "Acme Technologies Corporation",
      relation: "subsidiary",
      jurisdiction: "California",
      headquarters: "San Jose, California",
      revenueEstimate: "Est. $890M",
      employees: "5,600",
    },
    {
      id: "sub-5",
      name: "Acme Industrial Solutions Ltd.",
      legalName: "Acme Industrial Solutions Limited",
      relation: "subsidiary",
      jurisdiction: "United Kingdom",
      headquarters: "London, United Kingdom",
      revenueEstimate: "Est. $540M",
      employees: "3,400",
    },
    {
      id: "sub-6",
      name: "Acme Asia-Pacific Pty Ltd.",
      legalName: "Acme Asia-Pacific Proprietary Limited",
      relation: "subsidiary",
      jurisdiction: "Australia",
      headquarters: "Sydney, Australia",
      revenueEstimate: "Est. $280M",
      employees: "1,900",
    },
  ],
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function flattenTree(node: EntityNode): EntityNode[] {
  const result: EntityNode[] = [node];
  if (node.children) {
    for (const child of node.children) {
      result.push(...flattenTree(child));
    }
  }
  return result;
}

function getRelationBadge(relation: EntityRelation) {
  const config = {
    parent: {
      label: "Parent",
      bg: "var(--status-info-bg)",
      border: "var(--status-info-border)",
      text: "var(--status-info-text)",
    },
    named: {
      label: "Named Entity",
      bg: "var(--status-brand-bg)",
      border: "var(--status-brand-border)",
      text: "var(--status-brand-text)",
    },
    subsidiary: {
      label: "Subsidiary",
      bg: "var(--status-neutral-bg)",
      border: "var(--status-neutral-border)",
      text: "var(--status-neutral-text)",
    },
  };
  return config[relation];
}

/* ------------------------------------------------------------------ */
/*  Loading State                                                      */
/* ------------------------------------------------------------------ */

const RESEARCH_STEPS = [
  "Identifying corporate parent structure…",
  "Discovering subsidiary relationships…",
  "Verifying jurisdiction and registration data…",
  "Mapping ownership percentages…",
  "Completing entity tree…",
];

function ResearchLoadingState() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < RESEARCH_STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 600);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      className="flex flex-col items-center"
      style={{ gap: "var(--spacing-4xl)", maxWidth: "var(--paragraph-max-width-narrow)" }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Animated icon */}
      <div
        className="flex items-center justify-center"
        style={{
          width: "64px",
          height: "64px",
          borderRadius: "var(--radius-full)",
          backgroundColor: "var(--bg-brand-primary)",
          border: "1px solid var(--status-brand-border)",
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 size={28} style={{ color: "var(--fg-brand-primary)" }} />
        </motion.div>
      </div>

      <div
        className="flex flex-col items-center"
        style={{ gap: "var(--spacing-md)", textAlign: "center" }}
      >
        <h2
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-xl)",
            fontWeight: "var(--font-weight-semibold)",
            color: "var(--text-primary)",
            lineHeight: "var(--line-height-display-xs)",
            margin: 0,
          }}
        >
          Researching Corporate Structure
        </h2>
        <p
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-base)",
            fontWeight: "var(--font-weight-normal)",
            color: "var(--text-tertiary)",
            lineHeight: "var(--line-height-md)",
            margin: 0,
          }}
        >
          Deep research is in progress to identify parent companies and
          subsidiaries.
        </p>
      </div>

      {/* Progress steps */}
      <div
        className="flex flex-col w-full"
        style={{ gap: "var(--spacing-lg)" }}
      >
        {RESEARCH_STEPS.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isActive = idx === currentStep;

          return (
            <motion.div
              key={step}
              className="flex items-center"
              style={{ gap: "var(--spacing-lg)" }}
              initial={{ opacity: 0, x: -8 }}
              animate={{
                opacity: idx <= currentStep ? 1 : 0.35,
                x: 0,
              }}
              transition={{ duration: 0.3, delay: idx * 0.12 }}
            >
              <div
                className="flex items-center justify-center shrink-0"
                style={{
                  width: "var(--size-step-dot)",
                  height: "var(--size-step-dot)",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: isCompleted
                    ? "var(--status-success-bg)"
                    : isActive
                      ? "var(--bg-brand-primary)"
                      : "var(--bg-tertiary)",
                  border: isCompleted
                    ? "1px solid var(--status-success-border)"
                    : isActive
                      ? "1px solid var(--border-brand)"
                      : "1px solid var(--border-primary)",
                  transition: "all 0.25s ease",
                }}
              >
                {isCompleted ? (
                  <CheckCircle2
                    size={12}
                    style={{ color: "var(--status-success-text)" }}
                  />
                ) : isActive ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  >
                    <Loader2
                      size={10}
                      style={{ color: "var(--fg-brand-primary)" }}
                    />
                  </motion.div>
                ) : (
                  <div
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "var(--radius-full)",
                      backgroundColor: "var(--fg-quaternary)",
                    }}
                  />
                )}
              </div>
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: isActive
                    ? "var(--font-weight-medium)"
                    : "var(--font-weight-normal)",
                  color: isCompleted
                    ? "var(--status-success-text)"
                    : isActive
                      ? "var(--text-primary)"
                      : "var(--text-quaternary)",
                  lineHeight: "var(--line-height-sm)",
                  transition: `color var(--transition-normal)`,
                }}
              >
                {step}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Entity Row                                                         */
/* ------------------------------------------------------------------ */

function EntityRow({
  entity,
  depth,
  isSelected,
  onToggle,
  isExpanded,
  onToggleExpand,
  hasChildren,
  animationDelay,
}: {
  entity: EntityNode;
  depth: number;
  isSelected: boolean;
  onToggle: (id: string) => void;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
  hasChildren: boolean;
  animationDelay: number;
}) {
  const badge = getRelationBadge(entity.relation);
  const isNamed = entity.relation === "named";
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: animationDelay }}
    >
      <div
        className="flex items-center w-full"
        style={{
          padding: `var(--spacing-xl) var(--spacing-2xl)`,
          paddingLeft: `calc(var(--spacing-2xl) + ${depth * 32}px)`,
          backgroundColor: isSelected
            ? isNamed
              ? "var(--bg-brand-primary)"
              : "var(--bg-secondary)"
            : isHovered
              ? "var(--bg-secondary)"
              : "transparent",
          borderLeft: isNamed
            ? "3px solid var(--border-brand-alt)"
            : "3px solid transparent",
          transition: `background-color var(--transition-fast)`,
          cursor: "pointer",
          gap: "var(--spacing-xl)",
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => onToggle(entity.id)}
        role="button"
        aria-label={`${isSelected ? "Deselect" : "Select"} ${entity.name}`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle(entity.id);
          }
        }}
      >
        {/* Expand/collapse for nodes with children */}
        <div
          className="flex items-center justify-center shrink-0"
          style={{ width: "var(--size-step-dot)", height: "var(--size-step-dot)" }}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand(entity.id);
              }}
              style={{
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                padding: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                outline: "none",
              }}
              onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
              onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
              aria-label={isExpanded ? "Collapse" : "Expand"}
            >
              {isExpanded ? (
                <ChevronDown
                  size={14}
                  style={{ color: "var(--fg-quaternary)" }}
                />
              ) : (
                <ChevronRight
                  size={14}
                  style={{ color: "var(--fg-quaternary)" }}
                />
              )}
            </button>
          ) : (
            <GitBranch
              size={12}
              style={{
                color: "var(--fg-quaternary)",
                opacity: 0.5,
              }}
            />
          )}
        </div>

        {/* Checkbox */}
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggle(entity.id)}
          onClick={(e) => e.stopPropagation()}
          aria-label={`Select ${entity.name}`}
        />

        {/* Entity icon */}
        <div
          className="flex items-center justify-center shrink-0"
          style={{
            width: "var(--size-icon-2xl)",
            height: "var(--size-icon-2xl)",
            borderRadius: "var(--radius-darrow-md)",
            backgroundColor: isNamed
              ? "var(--bg-brand-primary)"
              : "var(--bg-tertiary)",
            border: isNamed
              ? "1px solid var(--status-brand-border)"
              : "1px solid var(--border-primary)",
          }}
        >
          {entity.relation === "parent" ? (
            <Building size={16} style={{ color: isNamed ? "var(--fg-brand-primary)" : "var(--fg-tertiary)" }} />
          ) : (
            <Building2 size={16} style={{ color: isNamed ? "var(--fg-brand-primary)" : "var(--fg-tertiary)" }} />
          )}
        </div>

        {/* Entity info */}
        <div
          className="flex flex-col flex-1 min-w-0"
          style={{ gap: "var(--spacing-xxs)" }}
        >
          <div
            className="flex items-center"
            style={{ gap: "var(--spacing-md)" }}
          >
            <span
              className="truncate"
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: isNamed
                  ? "var(--font-weight-semibold)"
                  : "var(--font-weight-medium)",
                color: isNamed
                  ? "var(--text-brand-secondary)"
                  : "var(--text-primary)",
                lineHeight: "var(--line-height-sm)",
              }}
            >
              {entity.name}
            </span>
            <div
              style={{
                padding: "var(--spacing-xxs) var(--spacing-sm)",
                borderRadius: "var(--radius-full)",
                backgroundColor: badge.bg,
                border: `1px solid ${badge.border}`,
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-medium)",
                  color: badge.text,
                  lineHeight: "var(--line-height-xs)",
                  whiteSpace: "nowrap",
                }}
              >
                {badge.label}
              </span>
            </div>
          </div>
          <div
            className="flex items-center flex-wrap"
            style={{ gap: "var(--spacing-lg)" }}
          >
            <div
              className="flex items-center"
              style={{ gap: "var(--spacing-xs)" }}
            >
              <MapPin
                size={10}
                style={{ color: "var(--fg-quaternary)" }}
              />
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-xs)",
                }}
              >
                {entity.headquarters}
              </span>
            </div>
            {entity.revenueEstimate && (
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-tertiary)",
                  lineHeight: "var(--line-height-xs)",
                }}
              >
                {entity.revenueEstimate}
              </span>
            )}
            {entity.employees && (
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-xs)",
                }}
              >
                {entity.employees} employees
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Selection Mode Buttons                                             */
/* ------------------------------------------------------------------ */

type SelectionMode = "named-only" | "custom" | "all";

function SelectionModeBar({
  mode,
  onChangeMode,
  namedCount,
  allCount,
  selectedCount,
}: {
  mode: SelectionMode;
  onChangeMode: (m: SelectionMode) => void;
  namedCount: number;
  allCount: number;
  selectedCount: number;
}) {
  const options: { key: SelectionMode; label: string; count: number }[] = [
    { key: "named-only", label: "Named Entity Only", count: namedCount },
    { key: "custom", label: "Custom Selection", count: selectedCount },
    { key: "all", label: "All Entities", count: allCount },
  ];

  return (
    <div
      className="flex items-center"
      style={{
        gap: "var(--spacing-md)",
        padding: "var(--spacing-xs)",
        borderRadius: "var(--radius-darrow-lg)",
        backgroundColor: "var(--bg-tertiary)",
        border: "1px solid var(--border-primary)",
      }}
    >
      {options.map((opt) => {
        const isActive = mode === opt.key;
        return (
          <button
            key={opt.key}
            onClick={() => onChangeMode(opt.key)}
            className="flex items-center"
            style={{
              gap: "var(--spacing-sm)",
              padding: "var(--spacing-sm) var(--spacing-xl)",
              borderRadius: "var(--radius-darrow-md)",
              border: isActive
                ? "1px solid var(--border-brand)"
                : "1px solid transparent",
              backgroundColor: isActive
                ? "var(--bg-primary)"
                : "transparent",
              cursor: "pointer",
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-xs)",
              fontWeight: isActive
                ? "var(--font-weight-semibold)"
                : "var(--font-weight-medium)",
              color: isActive
                ? "var(--text-brand-secondary)"
                : "var(--text-tertiary)",
              lineHeight: "var(--line-height-xs)",
              transition: "all var(--transition-fast)",
              boxShadow: isActive ? "var(--shadow-xs)" : "none",
              whiteSpace: "nowrap",
              outline: "none",
            }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = isActive ? "var(--shadow-xs)" : "none"; }}
          >
            {opt.label}
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-tiny)",
                fontWeight: "var(--font-weight-medium)",
                color: isActive
                  ? "var(--text-brand-tertiary)"
                  : "var(--text-quaternary)",
                backgroundColor: isActive
                  ? "var(--bg-brand-primary)"
                  : "var(--bg-quaternary)",
                padding: "var(--spacing-xxs) var(--spacing-sm)",
                borderRadius: "var(--radius-full)",
                lineHeight: "var(--line-height-tiny)",
              }}
            >
              {opt.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export function EntityTree() {
  const navigate = useNavigate();
  const location = useLocation();
  const passedState =
    (location.state as {
      companyName?: string;
      legalName?: string;
      fileName?: string;
    }) || {};
  const companyName = passedState.companyName || "Acme Corporation";
  const legalName = passedState.legalName || "Acme Corporation Inc.";
  const fileName = passedState.fileName;

  // Draft save
  useEnableDraftActions();

  // Loading state — simulated deep research
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 3200);
    return () => clearTimeout(timer);
  }, []);

  // Flatten entities for selection
  const allEntities = useMemo(() => flattenTree(ENTITY_TREE), []);
  const namedEntities = useMemo(
    () => allEntities.filter((e) => e.relation === "named"),
    [allEntities]
  );

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(namedEntities.map((e) => e.id))
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(allEntities.filter((e) => e.children?.length).map((e) => e.id))
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Hierarchy diagram expand state — starts fully expanded
  const [hierarchyExpandedIds, setHierarchyExpandedIds] = useState<Set<string>>(
    () => new Set(allEntities.filter((e) => e.children?.length).map((e) => e.id))
  );

  // Collect all expandable node IDs for the hierarchy diagram
  const allDiagramExpandableIds = useMemo(() => {
    const ids: string[] = [];
    function collect(node: EntityNode) {
      if (node.children && node.children.length > 0) {
        ids.push(node.id);
        node.children.forEach(collect);
      }
    }
    collect(ENTITY_TREE);
    return ids;
  }, []);

  const isAllHierarchyExpanded = useMemo(
    () =>
      allDiagramExpandableIds.length > 0 &&
      allDiagramExpandableIds.every((id) => hierarchyExpandedIds.has(id)),
    [allDiagramExpandableIds, hierarchyExpandedIds]
  );

  const handleHierarchyToggleExpand = useCallback((id: string) => {
    setHierarchyExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleExpandCollapseAll = useCallback(() => {
    if (isAllHierarchyExpanded) {
      setHierarchyExpandedIds(new Set());
    } else {
      setHierarchyExpandedIds(new Set(allDiagramExpandableIds));
    }
  }, [isAllHierarchyExpanded, allDiagramExpandableIds]);

  // View mode toggle: hierarchy diagram vs table list
  type ViewMode = "hierarchy" | "table";
  const [viewMode, setViewMode] = useState<ViewMode>("hierarchy");

  // Determine selection mode
  const selectionMode: SelectionMode = useMemo(() => {
    if (selectedIds.size === allEntities.length) return "all";
    if (
      selectedIds.size === namedEntities.length &&
      namedEntities.every((e) => selectedIds.has(e.id))
    ) {
      return "named-only";
    }
    return "custom";
  }, [selectedIds, allEntities, namedEntities]);

  const handleToggle = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleToggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleChangeMode = useCallback(
    (mode: SelectionMode) => {
      switch (mode) {
        case "named-only":
          setSelectedIds(new Set(namedEntities.map((e) => e.id)));
          break;
        case "all":
          setSelectedIds(new Set(allEntities.map((e) => e.id)));
          break;
        case "custom":
          // Keep current selection
          break;
      }
    },
    [allEntities, namedEntities]
  );

  const handleContinue = useCallback(() => {
    const selected = allEntities.filter((e) => selectedIds.has(e.id));
    navigate("/model-output", {
      state: {
        companyName,
        legalName,
        selectedEntities: selected,
      },
    });
  }, [navigate, selectedIds, allEntities, companyName, legalName]);

  const handleBack = useCallback(() => {
    navigate("/entity-validation", {
      state: { companyName, fileName },
    });
  }, [navigate, companyName, fileName]);

  // Filter entities by search
  const filteredEntities = useMemo(() => {
    if (!searchQuery.trim()) return allEntities;
    const q = searchQuery.toLowerCase();
    return allEntities.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.legalName.toLowerCase().includes(q) ||
        e.headquarters.toLowerCase().includes(q) ||
        e.jurisdiction.toLowerCase().includes(q)
    );
  }, [allEntities, searchQuery]);

  // "Select all visible" toggle for table view
  const allVisibleSelected = useMemo(
    () => filteredEntities.length > 0 && filteredEntities.every((e) => selectedIds.has(e.id)),
    [filteredEntities, selectedIds]
  );
  const someVisibleSelected = useMemo(
    () => filteredEntities.some((e) => selectedIds.has(e.id)) && !allVisibleSelected,
    [filteredEntities, selectedIds, allVisibleSelected]
  );

  const handleSelectAllVisible = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        // Deselect all visible
        for (const e of filteredEntities) {
          next.delete(e.id);
        }
      } else {
        // Select all visible
        for (const e of filteredEntities) {
          next.add(e.id);
        }
      }
      return next;
    });
  }, [allVisibleSelected, filteredEntities]);

  // Keyboard navigation ref for table view
  const tableContainerRef = useRef<HTMLDivElement>(null);

  const handleTableKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const container = tableContainerRef.current;
      if (!container) return;
      const rows = Array.from(
        container.querySelectorAll<HTMLElement>('[role="button"][tabindex="0"]')
      );
      if (rows.length === 0) return;
      const currentIndex = rows.indexOf(document.activeElement as HTMLElement);
      let nextIndex: number;
      if (e.key === "ArrowDown") {
        nextIndex = currentIndex < rows.length - 1 ? currentIndex + 1 : 0;
      } else {
        nextIndex = currentIndex > 0 ? currentIndex - 1 : rows.length - 1;
      }
      rows[nextIndex]?.focus();
    },
    []
  );

  // Render tree recursively
  const renderNode = (
    node: EntityNode,
    depth: number,
    animIndex: { current: number }
  ): React.ReactNode[] => {
    const isFiltered = filteredEntities.includes(node);
    const isExpanded = expandedIds.has(node.id);
    const elements: React.ReactNode[] = [];

    if (isFiltered || !searchQuery.trim()) {
      elements.push(
        <EntityRow
          key={node.id}
          entity={node}
          depth={depth}
          isSelected={selectedIds.has(node.id)}
          onToggle={handleToggle}
          isExpanded={isExpanded}
          onToggleExpand={handleToggleExpand}
          hasChildren={!!node.children?.length}
          animationDelay={0.05 + animIndex.current * 0.04}
        />
      );
      animIndex.current++;
    }

    if (node.children && isExpanded) {
      for (const child of node.children) {
        elements.push(...renderNode(child, depth + 1, animIndex));
      }
    }

    return elements;
  };

  const hasSelection = selectedIds.size > 0;

  return (
    <div
      className="flex flex-col px-[var(--container-padding-mobile)] md:px-[var(--container-padding-desktop)]"
      style={{
        paddingTop: "var(--spacing-5xl)",
        paddingBottom: "var(--spacing-5xl)",
        minHeight: "100%",
        background:
          "linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 60%, var(--bg-primary-alt) 100%)",
      }}
    >
      {/* Progress stepper */}
      <motion.div
        className="flex justify-center w-full overflow-x-auto"
        style={{ marginBottom: "var(--spacing-5xl)" }}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <ProgressStepper currentStep={1} />
      </motion.div>

      {/* Loading or content */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            className="flex justify-center"
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <ResearchLoadingState />
          </motion.div>
        ) : (
          <motion.div
            key="content"
            className="flex flex-col w-full"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            {/* ── Page header ── */}
            <motion.div
              className="flex items-start justify-between w-full"
              style={{ marginBottom: "var(--spacing-3xl)" }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
            >
              {/* Left: title + description */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-sm)", maxWidth: "520px" }}>
                <div className="flex items-center" style={{ gap: "var(--spacing-lg)" }}>
                  <h2
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-xl)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: "var(--text-primary)",
                      lineHeight: "var(--line-height-display-xs)",
                      margin: 0,
                    }}
                  >
                    Corporate Entity Tree
                  </h2>
                  {/* AI research pill */}
                  <div
                    className="flex items-center shrink-0"
                    style={{
                      gap: "var(--spacing-xs)",
                      padding: "var(--spacing-xxs) var(--spacing-md)",
                      borderRadius: "var(--radius-full)",
                      backgroundColor: "var(--status-success-bg)",
                      border: "1px solid var(--status-success-border)",
                    }}
                  >
                    <Sparkles size={11} style={{ color: "var(--status-success-text)" }} />
                    <span
                      style={{
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--status-success-text)",
                        lineHeight: "var(--line-height-xs)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {allEntities.length} entities discovered
                    </span>
                  </div>
                </div>
                <p
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-sm)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-tertiary)",
                    lineHeight: "var(--line-height-sm)",
                    margin: 0,
                  }}
                >
                  Select the entities to include in the analysis for{" "}
                  <span style={{ fontWeight: "var(--font-weight-medium)", color: "var(--text-secondary)" }}>
                    {companyName}
                  </span>
                  . Choose the named entity only, specific subsidiaries, or the entire corporate group.
                </p>
              </div>

              {/* Right: view toggle */}
              <div className="flex items-center" style={{ gap: "var(--spacing-md)", paddingTop: "var(--spacing-xxs)" }}>
                {/* Search — only visible in table mode */}
                <div
                  className="flex items-center"
                  style={{
                    height: "var(--size-button-md)",
                    padding: "0 var(--spacing-lg)",
                    borderRadius: "var(--radius-darrow-md)",
                    border: "1px solid var(--border-secondary)",
                    backgroundColor: "var(--bg-primary)",
                    gap: "var(--spacing-md)",
                    maxWidth: viewMode === "table" ? "240px" : "0px",
                    opacity: viewMode === "table" ? 1 : 0,
                    overflow: "hidden",
                    transition: `max-width var(--transition-slow), opacity var(--transition-normal)`,
                    pointerEvents: viewMode === "table" ? "auto" : "none",
                  }}
                >
                  <Search size={14} style={{ color: "var(--fg-quaternary)", flexShrink: 0 }} />
                  <input
                    type="text"
                    placeholder="Search entities…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="outline-none flex-1 min-w-0"
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-primary)",
                      lineHeight: "var(--line-height-sm)",
                      border: "none",
                      backgroundColor: "transparent",
                    }}
                    tabIndex={viewMode === "table" ? 0 : -1}
                  />
                </div>

                {/* View mode toggle */}
                <div
                  className="flex items-center"
                  style={{
                    padding: "var(--spacing-xxs)",
                    borderRadius: "var(--radius-darrow-md)",
                    backgroundColor: "var(--bg-tertiary)",
                    border: "1px solid var(--border-primary)",
                    gap: "var(--spacing-xxs)",
                  }}
                >
                  {([
                    { key: "hierarchy" as const, icon: Network, label: "Hierarchy" },
                    { key: "table" as const, icon: List, label: "Table" },
                  ]).map(({ key, icon: Icon, label }) => {
                    const isActive = viewMode === key;
                    return (
                      <button
                        key={key}
                        onClick={() => setViewMode(key)}
                        className="flex items-center"
                        style={{
                          gap: "var(--spacing-sm)",
                          padding: "var(--spacing-xs) var(--spacing-lg)",
                          borderRadius: "var(--radius-darrow-sm)",
                          border: isActive ? "1px solid var(--border-brand)" : "1px solid transparent",
                          backgroundColor: isActive ? "var(--bg-primary)" : "transparent",
                          cursor: "pointer",
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-xs)",
                          fontWeight: isActive ? "var(--font-weight-semibold)" : "var(--font-weight-medium)",
                          color: isActive ? "var(--text-brand-secondary)" : "var(--text-quaternary)",
                          lineHeight: "var(--line-height-xs)",
                          transition: "all var(--transition-fast)",
                          boxShadow: isActive ? "var(--shadow-xs)" : "none",
                          outline: "none",
                          whiteSpace: "nowrap",
                        }}
                        onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                        onBlur={(e) => { e.currentTarget.style.boxShadow = isActive ? "var(--shadow-xs)" : "none"; }}
                        aria-label={`Switch to ${label} view`}
                        aria-pressed={isActive}
                      >
                        <Icon size={14} />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>

            {/* ── Main body: two-column (hierarchy) or full-width (table) ── */}
            <AnimatePresence mode="wait">
              {viewMode === "hierarchy" ? (
                <motion.div
                  key="hierarchy-view"
                  className="flex w-full"
                  style={{ gap: "var(--spacing-3xl)", alignItems: "flex-start" }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  {/* ── Left panel: selection controls ── */}
                  <motion.div
                    className="flex flex-col shrink-0"
                    style={{
                      width: "260px",
                      gap: "var(--spacing-xl)",
                    }}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, delay: 0.08 }}
                  >
                    {/* Panel card */}
                    <div
                      className="flex flex-col"
                      style={{
                        borderRadius: "var(--radius-darrow-xl)",
                        border: "1px solid var(--border-primary)",
                        backgroundColor: "var(--bg-primary)",
                        boxShadow: "var(--shadow-xs)",
                        overflow: "hidden",
                      }}
                    >
                      {/* Panel header */}
                      <div
                        className="flex items-center"
                        style={{
                          padding: "var(--spacing-xl) var(--spacing-xl)",
                          borderBottom: "1px solid var(--border-primary)",
                          backgroundColor: "var(--bg-secondary)",
                          gap: "var(--spacing-sm)",
                        }}
                      >
                        <Globe size={14} style={{ color: "var(--fg-quaternary)" }} />
                        <span
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-xs)",
                            fontWeight: "var(--font-weight-semibold)",
                            color: "var(--text-tertiary)",
                            lineHeight: "var(--line-height-xs)",
                            letterSpacing: "var(--letter-spacing-wide)",
                            textTransform: "uppercase",
                          }}
                        >
                          Scope
                        </span>
                      </div>

                      {/* Selection mode options */}
                      <div className="flex flex-col" style={{ padding: "var(--spacing-md)" }}>
                        {([
                          { key: "named-only" as const, label: "Named Entity Only", desc: "Analysis entity only", count: namedEntities.length },
                          { key: "all" as const, label: "Entire Corporate Group", desc: "All entities in tree", count: allEntities.length },
                          { key: "custom" as const, label: "Custom Selection", desc: "Pick entities manually", count: selectedIds.size },
                        ]).map((opt) => {
                          const isActive = selectionMode === opt.key;
                          return (
                            <button
                              key={opt.key}
                              onClick={() => handleChangeMode(opt.key)}
                              className="flex items-center justify-between w-full"
                              style={{
                                padding: "var(--spacing-lg) var(--spacing-lg)",
                                borderRadius: "var(--radius-darrow-md)",
                                border: isActive ? "1px solid var(--border-brand)" : "1px solid transparent",
                                backgroundColor: isActive ? "var(--bg-brand-primary)" : "transparent",
                                cursor: "pointer",
                                textAlign: "left",
                                transition: "all var(--transition-fast)",
                                outline: "none",
                                gap: "var(--spacing-sm)",
                              }}
                              onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                              onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                            >
                              <div className="flex flex-col" style={{ gap: "var(--spacing-xxs)", flex: 1, minWidth: 0 }}>
                                <span
                                  style={{
                                    fontFamily: "var(--font-family-base)",
                                    fontSize: "var(--text-xs)",
                                    fontWeight: isActive ? "var(--font-weight-semibold)" : "var(--font-weight-medium)",
                                    color: isActive ? "var(--text-brand-secondary)" : "var(--text-secondary)",
                                    lineHeight: "var(--line-height-xs)",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                  }}
                                >
                                  {opt.label}
                                </span>
                                <span
                                  style={{
                                    fontFamily: "var(--font-family-base)",
                                    fontSize: "var(--text-tiny)",
                                    fontWeight: "var(--font-weight-normal)",
                                    color: isActive ? "var(--text-brand-tertiary)" : "var(--text-quaternary)",
                                    lineHeight: "var(--line-height-tiny)",
                                  }}
                                >
                                  {opt.desc}
                                </span>
                              </div>
                              <span
                                style={{
                                  fontFamily: "var(--font-family-base)",
                                  fontSize: "var(--text-tiny)",
                                  fontWeight: "var(--font-weight-semibold)",
                                  color: isActive ? "var(--text-brand-tertiary)" : "var(--text-quaternary)",
                                  backgroundColor: isActive ? "var(--bg-brand-secondary)" : "var(--bg-tertiary)",
                                  border: isActive ? "1px solid var(--border-brand)" : "1px solid var(--border-primary)",
                                  padding: "var(--spacing-xxs) var(--spacing-md)",
                                  borderRadius: "var(--radius-full)",
                                  lineHeight: "var(--line-height-tiny)",
                                  flexShrink: 0,
                                }}
                              >
                                {opt.count}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Selection summary card */}
                    <AnimatePresence>
                      {selectedIds.size > 0 && (
                        <motion.div
                          className="flex flex-col"
                          style={{
                            padding: "var(--spacing-xl)",
                            gap: "var(--spacing-md)",
                            borderRadius: "var(--radius-darrow-xl)",
                            backgroundColor: "var(--status-brand-bg)",
                            border: "1px solid var(--status-brand-border)",
                          }}
                          initial={{ opacity: 0, y: 8, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: 8, height: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
                            <CheckCircle2
                              size={14}
                              style={{ color: "var(--status-brand-text)", flexShrink: 0 }}
                            />
                            <span
                              style={{
                                fontFamily: "var(--font-family-base)",
                                fontSize: "var(--text-xs)",
                                fontWeight: "var(--font-weight-semibold)",
                                color: "var(--status-brand-text)",
                                lineHeight: "var(--line-height-xs)",
                              }}
                            >
                              {selectedIds.size === 1 ? "1 entity" : `${selectedIds.size} entities`} selected
                            </span>
                          </div>
                          <span
                            style={{
                              fontFamily: "var(--font-family-base)",
                              fontSize: "var(--text-tiny)",
                              fontWeight: "var(--font-weight-normal)",
                              color: "var(--status-brand-text)",
                              lineHeight: "var(--line-height-tiny)",
                              opacity: 0.8,
                            }}
                          >
                            {selectionMode === "named-only" && "Named entity only"}
                            {selectionMode === "all" && "Full corporate group"}
                            {selectionMode === "custom" && "Custom selection"}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* ── Right panel: hierarchy diagram ── */}
                  <div
                    className="flex flex-col flex-1 min-w-0"
                    style={{
                      borderRadius: "var(--radius-darrow-xl)",
                      border: "1px solid var(--border-primary)",
                      backgroundColor: "var(--bg-primary)",
                      boxShadow: "var(--shadow-xs)",
                      overflow: "hidden",
                    }}
                  >
                    <div className="overflow-x-auto">
                      <EntityHierarchyDiagram
                        parent={{
                          id: ENTITY_TREE.id,
                          name: ENTITY_TREE.name,
                          relation: ENTITY_TREE.relation,
                        }}
                        children={(ENTITY_TREE.children || []).map((child) => ({
                          id: child.id,
                          name: child.name,
                          relation: child.relation,
                          children: child.children
                            ? child.children.map((gc) => ({
                                id: gc.id,
                                name: gc.name,
                                relation: gc.relation,
                              }))
                            : undefined,
                        }))}
                        selectedIds={selectedIds}
                        onToggle={handleToggle}
                        expandedIds={hierarchyExpandedIds}
                        onToggleExpand={handleHierarchyToggleExpand}
                        onExpandCollapseAll={handleExpandCollapseAll}
                        isAllExpanded={isAllHierarchyExpanded}
                      />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="table-view"
                  className="flex flex-col w-full"
                  style={{
                    border: "1px solid var(--border-primary)",
                    borderRadius: "var(--radius-darrow-xl)",
                    backgroundColor: "var(--bg-primary)",
                    overflow: "hidden",
                    boxShadow: "var(--shadow-xs)",
                  }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  {/* Table toolbar */}
                  <div
                    className="flex items-center justify-between"
                    style={{
                      padding: "var(--spacing-lg) var(--spacing-2xl)",
                      backgroundColor: "var(--bg-secondary)",
                      borderBottom: "1px solid var(--border-primary)",
                      gap: "var(--spacing-xl)",
                    }}
                  >
                    <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
                      <Checkbox
                        checked={someVisibleSelected ? "indeterminate" : allVisibleSelected}
                        onCheckedChange={handleSelectAllVisible}
                        aria-label={allVisibleSelected ? "Deselect all visible entities" : "Select all visible entities"}
                      />
                      <Globe size={14} style={{ color: "var(--fg-quaternary)" }} />
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-tiny)",
                          fontWeight: "var(--font-weight-semibold)",
                          color: "var(--text-quaternary)",
                          lineHeight: "var(--line-height-tiny)",
                          letterSpacing: "var(--letter-spacing-wide)",
                          textTransform: "uppercase",
                        }}
                      >
                        Entity Hierarchy
                      </span>
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-tiny)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--text-quaternary)",
                          lineHeight: "var(--line-height-tiny)",
                          backgroundColor: "var(--bg-tertiary)",
                          borderRadius: "var(--radius-full)",
                          padding: "var(--spacing-xxs) var(--spacing-sm)",
                        }}
                      >
                        {allEntities.length} entities
                      </span>
                    </div>

                    <div className="flex items-center" style={{ gap: "var(--spacing-xl)" }}>
                      {/* Selection mode bar (compact, in toolbar) */}
                      <SelectionModeBar
                        mode={selectionMode}
                        onChangeMode={handleChangeMode}
                        namedCount={namedEntities.length}
                        allCount={allEntities.length}
                        selectedCount={selectedIds.size}
                      />
                      <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
                        <CheckCircle2 size={12} style={{ color: "var(--fg-success-primary)" }} />
                        <span
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-xs)",
                            fontWeight: "var(--font-weight-medium)",
                            color: "var(--status-success-text)",
                            lineHeight: "var(--line-height-xs)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {selectedIds.size} selected
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tree rows */}
                  <div
                    className="flex flex-col"
                    ref={tableContainerRef}
                    onKeyDown={handleTableKeyDown}
                    role="table"
                    aria-label="Entity selection table"
                  >
                    {(() => {
                      const animIndex = { current: 0 };
                      return renderNode(ENTITY_TREE, 0, animIndex);
                    })()}
                  </div>

                  {/* Empty state when search yields nothing */}
                  {searchQuery.trim() && filteredEntities.length === 0 && (
                    <div
                      className="flex flex-col items-center justify-center"
                      style={{
                        padding: "var(--spacing-5xl) var(--spacing-2xl)",
                        gap: "var(--spacing-md)",
                      }}
                    >
                      <Search size={32} style={{ color: "var(--fg-quaternary)" }} />
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-sm)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--text-tertiary)",
                          lineHeight: "var(--line-height-sm)",
                        }}
                      >
                        No entities match "{searchQuery}"
                      </span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Bottom action bar ── */}
            <motion.div
              className="flex items-center justify-between w-full"
              style={{
                marginTop: "var(--spacing-4xl)",
                paddingTop: "var(--spacing-3xl)",
                borderTop: "1px solid var(--border-primary)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.4 }}
            >
              <Button
                variant="outline"
                onClick={handleBack}
                style={{
                  height: "var(--button-height-default)",
                  borderRadius: "var(--radius-darrow-md)",
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-secondary)",
                  border: "1px solid var(--border-secondary)",
                  gap: "var(--spacing-md)",
                  paddingLeft: "var(--spacing-xl)",
                  paddingRight: "var(--spacing-2xl)",
                }}
              >
                <ArrowLeft size={16} />
                Back
              </Button>

              <div className="flex items-center" style={{ gap: "var(--spacing-lg)" }}>
                <AnimatePresence>
                  {hasSelection && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--font-weight-normal)",
                        color: "var(--text-quaternary)",
                        lineHeight: "var(--line-height-xs)",
                      }}
                    >
                      {selectedIds.size} {selectedIds.size === 1 ? "entity" : "entities"}
                    </motion.span>
                  )}
                </AnimatePresence>

                <Button
                  onClick={handleContinue}
                  disabled={!hasSelection}
                  style={{
                    height: "var(--button-height-default)",
                    borderRadius: "var(--radius-darrow-md)",
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-sm)",
                    fontWeight: "var(--font-weight-semibold)",
                    gap: "var(--spacing-md)",
                    paddingLeft: "var(--spacing-2xl)",
                    paddingRight: "var(--spacing-2xl)",
                    boxShadow: hasSelection ? "var(--shadow-brand-sm)" : "none",
                    opacity: hasSelection ? 1 : 0.5,
                    cursor: hasSelection ? "pointer" : "not-allowed",
                  }}
                >
                  Continue
                  <ArrowRight size={16} />
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}