import { useState, useRef, useLayoutEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Building,
  Building2,
  Factory,
  Boxes,
  Truck,
  Cpu,
  Wrench,
  Globe2,
  ChevronDown,
  Maximize2,
  Minimize2,
  Check,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface DiagramEntity {
  id: string;
  name: string;
  relation: "parent" | "named" | "subsidiary";
  shortName?: string;
  children?: DiagramEntity[];
}

interface EntityHierarchyDiagramProps {
  parent: DiagramEntity;
  children: DiagramEntity[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  onExpandCollapseAll: () => void;
  isAllExpanded: boolean;
}

/* ------------------------------------------------------------------ */
/*  Subsidiary icon picker                                             */
/* ------------------------------------------------------------------ */

const SUBSIDIARY_ICONS = [Factory, Boxes, Truck, Cpu, Wrench, Globe2, Building2];

function getSubsidiaryIcon(index: number) {
  return SUBSIDIARY_ICONS[index % SUBSIDIARY_ICONS.length];
}

/* Truncate name for card display */
function shortName(name: string, maxLen = 18): string {
  if (name.length <= maxLen) return name;
  const truncated = name.slice(0, maxLen);
  const lastSpace = truncated.lastIndexOf(" ");
  if (lastSpace > maxLen * 0.4) return truncated.slice(0, lastSpace) + "…";
  return truncated + "…";
}

/* ------------------------------------------------------------------ */
/*  Checkbox — small inline checkbox matching the design system        */
/* ------------------------------------------------------------------ */

function DiagramCheckbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className="flex items-center justify-center shrink-0"
      style={{
        width: 18,
        height: 18,
        borderRadius: "var(--radius-xs)",
        border: checked
          ? "2px solid var(--border-brand-alt)"
          : "2px solid var(--border-secondary)",
        backgroundColor: checked ? "var(--bg-brand-solid)" : "var(--bg-primary)",
        cursor: "pointer",
        transition: "all 0.15s ease",
        padding: 0,
      }}
      aria-label={label}
      aria-checked={checked}
      role="checkbox"
    >
      {checked && <Check size={12} style={{ color: "var(--text-white)" }} strokeWidth={3} />}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Node Card — click name to expand, checkbox to select               */
/* ------------------------------------------------------------------ */

function NodeCard({
  entity,
  isSelected,
  onToggle,
  isExpanded,
  onToggleExpand,
  hasChildren,
  childCount,
  iconIndex,
  animDelay,
}: {
  entity: DiagramEntity;
  isSelected: boolean;
  onToggle: (id: string) => void;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
  hasChildren: boolean;
  childCount: number;
  iconIndex: number;
  animDelay: number;
}) {
  const isParent = entity.relation === "parent";
  const isNamed = entity.relation === "named";
  const Icon = isParent
    ? Building
    : isNamed
      ? Building2
      : getSubsidiaryIcon(iconIndex);

  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className="flex flex-col items-center"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: animDelay }}
    >
      <div
        className="flex flex-col items-center"
        style={{
          position: "relative",
          width: isParent ? 200 : 140,
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Icon circle (above card for parent) */}
        {isParent && (
          <motion.div
            className="flex items-center justify-center"
            style={{
              width: 48,
              height: 48,
              borderRadius: "var(--radius-darrow-lg)",
              backgroundColor: "var(--bg-brand-solid)",
              marginBottom: `calc(-1 * var(--spacing-xl))`,
              zIndex: 2,
            }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: animDelay + 0.05 }}
          >
            <Building size={24} style={{ color: "var(--text-white)" }} />
          </motion.div>
        )}

        {/* Main card body — clicking expands/collapses if has children */}
        <div
          onClick={() => {
            if (hasChildren) {
              onToggleExpand(entity.id);
            }
          }}
          className="flex flex-col items-center justify-center w-full"
          style={{
            borderRadius: "var(--radius-darrow-xl)",
            backgroundColor: isParent
              ? isSelected
                ? "var(--bg-brand-solid)"
                : "var(--bg-brand-primary)"
              : isSelected
                ? isNamed
                  ? "var(--bg-brand-primary)"
                  : "var(--bg-secondary)"
                : "var(--bg-primary)",
            border: isParent
              ? isSelected
                ? "2px solid var(--border-brand-alt)"
                : "1px solid var(--status-brand-border)"
              : isSelected
                ? isNamed
                  ? "2px solid var(--border-brand-alt)"
                  : "2px solid var(--border-brand)"
                : "1px solid var(--border-primary)",
            boxShadow: isHovered ? "var(--shadow-sm)" : "var(--shadow-xs)",
            padding: isParent
              ? "var(--spacing-3xl) var(--spacing-lg) var(--spacing-xl)"
              : "var(--spacing-xl) var(--spacing-md)",
            gap: isParent ? "var(--spacing-xs)" : "var(--spacing-md)",
            cursor: hasChildren ? "pointer" : "default",
            transition:
              "background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
            transform: isHovered ? "scale(1.03)" : "scale(1)",
            position: "relative",
          }}
          role={hasChildren ? "button" : undefined}
          aria-label={
            hasChildren
              ? isExpanded
                ? `Collapse ${entity.name} subsidiaries`
                : `Expand ${entity.name} subsidiaries (${childCount})`
              : undefined
          }
        >
          {/* Checkbox — top-right corner */}
          <div
            style={{
              position: "absolute",
              top: isParent ? "var(--spacing-xl)" : "var(--spacing-md)",
              right: "var(--spacing-md)",
              zIndex: 3,
            }}
          >
            <DiagramCheckbox
              checked={isSelected}
              onChange={() => onToggle(entity.id)}
              label={`${isSelected ? "Deselect" : "Select"} ${entity.name}`}
            />
          </div>

          {/* Icon for non-parent */}
          {!isParent && (
            <div
              className="flex items-center justify-center"
              style={{
                width: 40,
                height: 40,
                borderRadius: "var(--radius-darrow-md)",
                backgroundColor: isNamed
                  ? "var(--bg-brand-secondary)"
                  : "var(--bg-tertiary)",
              }}
            >
              <Icon
                size={20}
                style={{
                  color: isNamed
                    ? "var(--fg-brand-primary)"
                    : "var(--fg-tertiary)",
                }}
              />
            </div>
          )}

          {/* Parent label */}
          {isParent && (
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-tiny)",
                fontWeight: "var(--font-weight-semibold)",
                color: isSelected
                  ? "var(--white-alpha-70)"
                  : "var(--text-quaternary)",
                lineHeight: "var(--line-height-tiny)",
                letterSpacing: "0.06em",
                textTransform: "uppercase" as const,
              }}
            >
              Parent Company
            </span>
          )}

          {/* Name + expand chevron */}
          <div
            className="flex items-center justify-center"
            style={{ gap: "var(--spacing-xs)" }}
          >
            {hasChildren && (
              <motion.div
                animate={{ rotate: isExpanded ? 0 : -90 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center shrink-0"
              >
                <ChevronDown
                  size={isParent ? 14 : 12}
                  style={{
                    color: isParent
                      ? isSelected
                        ? "var(--white-alpha-70)"
                        : "var(--fg-brand-primary)"
                      : "var(--fg-quaternary)",
                  }}
                />
              </motion.div>
            )}
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: isParent ? "var(--text-sm)" : "var(--text-xs)",
                fontWeight:
                  isParent || isNamed
                    ? "var(--font-weight-semibold)"
                    : "var(--font-weight-medium)",
                color: isParent
                  ? isSelected
                    ? "var(--text-white)"
                    : "var(--text-brand-secondary)"
                  : isNamed
                    ? "var(--text-brand-secondary)"
                    : "var(--text-secondary)",
                lineHeight: isParent
                  ? "var(--line-height-sm)"
                  : "var(--line-height-xs)",
                textAlign: "center",
                maxWidth: isParent ? 150 : 100,
                overflow: "hidden",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {entity.shortName || shortName(entity.name, isParent ? 28 : 18)}
            </span>
          </div>

          {/* Named badge */}
          {isNamed && (
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-tiny)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--status-brand-text)",
                backgroundColor: "var(--status-brand-bg)",
                border: "1px solid var(--status-brand-border)",
                padding: "0px var(--spacing-sm)",
                borderRadius: "var(--radius-full)",
                lineHeight: "var(--line-height-tiny)",
                whiteSpace: "nowrap",
              }}
            >
              Named
            </span>
          )}

          {/* Child count badge for collapsed nodes */}
          {hasChildren && !isExpanded && (
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-tiny)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--text-quaternary)",
                backgroundColor: "var(--bg-tertiary)",
                border: "1px solid var(--border-primary)",
                padding: "0px var(--spacing-sm)",
                borderRadius: "var(--radius-full)",
                lineHeight: "var(--line-height-tiny)",
                whiteSpace: "nowrap",
              }}
            >
              {childCount} {childCount === 1 ? "subsidiary" : "subsidiaries"}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Connector line — vertical                                          */
/* ------------------------------------------------------------------ */

function VerticalConnector({ height = 32, delay = 0 }: { height?: number; delay?: number }) {
  return (
    <motion.div
      style={{
        width: 2,
        height,
        backgroundColor: "var(--border-secondary)",
        margin: "0 auto",
      }}
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ duration: 0.3, delay }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Children row — ref-measured horizontal bar for reliable connectors */
/* ------------------------------------------------------------------ */

function ChildrenRow({
  children,
  selectedIds,
  onToggle,
  expandedIds,
  onToggleExpand,
  baseDelay,
  parentIconIndexStart,
}: {
  children: DiagramEntity[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  baseDelay: number;
  parentIconIndexStart: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const childRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [barStyle, setBarStyle] = useState<{
    left: number;
    width: number;
  } | null>(null);

  const measureBar = useCallback(() => {
    if (!containerRef.current || children.length <= 1) {
      setBarStyle(null);
      return;
    }

    const containerRect = containerRef.current.getBoundingClientRect();
    const firstChild = childRefs.current[0];
    const lastChild = childRefs.current[children.length - 1];

    if (!firstChild || !lastChild) return;

    const firstRect = firstChild.getBoundingClientRect();
    const lastRect = lastChild.getBoundingClientRect();

    // Center of first child and last child, relative to container
    const firstCenter = firstRect.left + firstRect.width / 2 - containerRect.left;
    const lastCenter = lastRect.left + lastRect.width / 2 - containerRect.left;

    setBarStyle({
      left: firstCenter,
      width: lastCenter - firstCenter,
    });
  }, [children.length]);

  // Measure after layout and on any expand change
  useLayoutEffect(() => {
    measureBar();
  }, [measureBar, expandedIds]);

  // Also re-measure after animations settle
  useLayoutEffect(() => {
    const timer = setTimeout(measureBar, 400);
    return () => clearTimeout(timer);
  }, [measureBar, expandedIds]);

  const setChildRef = useCallback(
    (index: number) => (el: HTMLDivElement | null) => {
      childRefs.current[index] = el;
    },
    []
  );

  return (
    <div className="flex flex-col items-center" style={{ gap: 0 }}>
      {/* Vertical connector from parent down to horizontal bar */}
      <VerticalConnector height={28} delay={baseDelay} />

      {/* Horizontal bar + children */}
      <div ref={containerRef} style={{ position: "relative" }}>
        {/* Horizontal bar — measured from actual child positions */}
        {children.length > 1 && barStyle && (
          <motion.div
            style={{
              position: "absolute",
              top: 0,
              left: barStyle.left,
              height: 2,
              backgroundColor: "var(--border-secondary)",
              zIndex: 0,
            }}
            initial={{ width: 0 }}
            animate={{ width: barStyle.width }}
            transition={{ duration: 0.35, delay: baseDelay + 0.15 }}
          />
        )}

        {/* Children grid */}
        <div
          className="flex items-start justify-center"
          style={{ gap: "var(--spacing-xl)" }}
        >
          {children.map((child, i) => {
            const childHasChildren = !!(child.children && child.children.length > 0);
            const isChildExpanded = expandedIds.has(child.id);

            return (
              <div
                key={child.id}
                ref={setChildRef(i)}
                className="flex flex-col items-center"
                style={{ gap: 0 }}
              >
                {/* Vertical connector down from H-bar to dot */}
                <VerticalConnector
                  height={24}
                  delay={baseDelay + 0.25 + i * 0.06}
                />

                {/* Dot terminator */}
                <motion.div
                  className="flex items-center justify-center"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.2,
                    delay: baseDelay + 0.35 + i * 0.06,
                  }}
                >
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "var(--radius-full)",
                      backgroundColor: "var(--border-secondary)",
                    }}
                  />
                </motion.div>

                {/* Spacing */}
                <div style={{ height: "var(--spacing-sm)" }} />

                {/* Card */}
                <NodeCard
                  entity={child}
                  isSelected={selectedIds.has(child.id)}
                  onToggle={onToggle}
                  isExpanded={isChildExpanded}
                  onToggleExpand={onToggleExpand}
                  hasChildren={childHasChildren}
                  childCount={child.children?.length ?? 0}
                  iconIndex={parentIconIndexStart + i}
                  animDelay={baseDelay + 0.4 + i * 0.08}
                />

                {/* Grandchildren (recursive expand) */}
                <AnimatePresence>
                  {childHasChildren && isChildExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      style={{ overflow: "hidden" }}
                    >
                      <ChildrenRow
                        children={child.children!}
                        selectedIds={selectedIds}
                        onToggle={onToggle}
                        expandedIds={expandedIds}
                        onToggleExpand={onToggleExpand}
                        baseDelay={0.1}
                        parentIconIndexStart={parentIconIndexStart + children.length + i * 10}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export function EntityHierarchyDiagram({
  parent,
  children,
  selectedIds,
  onToggle,
  expandedIds = new Set<string>(),
  onToggleExpand = () => {},
  onExpandCollapseAll = () => {},
  isAllExpanded = false,
}: EntityHierarchyDiagramProps) {
  const isParentExpanded = expandedIds.has(parent.id);
  const parentHasChildren = children.length > 0;

  return (
    <motion.div
      className="flex flex-col items-center w-full"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.12 }}
      style={{
        padding: "var(--spacing-3xl) var(--spacing-3xl) var(--spacing-4xl)",
      }}
    >
      {/* Toolbar: Expand/Collapse All */}
      <motion.div
        className="flex items-center justify-between w-full"
        style={{ marginBottom: "var(--spacing-3xl)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-quaternary)",
            lineHeight: "var(--line-height-xs)",
          }}
        >
          Click a node to expand · check to select
        </span>
        <button
          onClick={onExpandCollapseAll}
          className="flex items-center"
          style={{
            gap: "var(--spacing-sm)",
            padding: "var(--spacing-xs) var(--spacing-lg)",
            borderRadius: "var(--radius-darrow-sm)",
            border: "1px solid var(--border-secondary)",
            backgroundColor: "var(--bg-secondary)",
            cursor: "pointer",
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-tertiary)",
            lineHeight: "var(--line-height-xs)",
            transition: "all var(--transition-fast)",
            boxShadow: "none",
            outline: "none",
          }}
          onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
          aria-label={isAllExpanded ? "Collapse all nodes" : "Expand all nodes"}
        >
          {isAllExpanded ? (
            <Minimize2 size={13} style={{ color: "var(--fg-tertiary)" }} />
          ) : (
            <Maximize2 size={13} style={{ color: "var(--fg-tertiary)" }} />
          )}
          {isAllExpanded ? "Collapse All" : "Expand All"}
        </button>
      </motion.div>

      <div className="flex flex-col items-center" style={{ gap: 0 }}>
        {/* Parent card */}
        <NodeCard
          entity={parent}
          isSelected={selectedIds.has(parent.id)}
          onToggle={onToggle}
          isExpanded={isParentExpanded}
          onToggleExpand={onToggleExpand}
          hasChildren={parentHasChildren}
          childCount={children.length}
          iconIndex={0}
          animDelay={0.15}
        />

        {/* Children rows — animated expand */}
        <AnimatePresence>
          {isParentExpanded && parentHasChildren && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35 }}
              style={{ overflow: "visible" }}
            >
              <ChildrenRow
                children={children}
                selectedIds={selectedIds}
                onToggle={onToggle}
                expandedIds={expandedIds}
                onToggleExpand={onToggleExpand}
                baseDelay={0.1}
                parentIconIndexStart={1}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}