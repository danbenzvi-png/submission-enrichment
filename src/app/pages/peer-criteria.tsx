import { useState, useRef, useCallback, useMemo } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Play,
  Sparkles,
  Info,
  RotateCcw,
  CheckSquare,
  Square,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ProgressStepper } from "../components/progress-stepper";
import { Button } from "../components/ui/button";
import { useEnableDraftActions } from "../components/draft-context";

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

interface CriteriaBox {
  id: string;
  label: string;
  description: string;
  aiSuggested: boolean;
}

const CRITERIA_BOXES: CriteriaBox[] = [
  {
    id: "industry",
    label: "Industry type",
    description:
      "Matches companies operating in the same SIC/NAICS industry classification. Ensures peers face comparable regulatory and market dynamics.",
    aiSuggested: true,
  },
  {
    id: "ownership",
    label: "Nature of ownership\n(private/public)",
    description:
      "Filters peers by listing status — publicly traded vs. privately held. Public companies have different disclosure obligations and litigation exposure.",
    aiSuggested: true,
  },
  {
    id: "revenue",
    label: "Annual revenue",
    description:
      "Groups companies by total annual revenue band. Revenue-similar peers share comparable operational scale and exposure magnitude.",
    aiSuggested: true,
  },
  {
    id: "employees",
    label: "Number of employees",
    description:
      "Clusters peers by workforce size. Employee count correlates with employment-practice liability, ERISA exposure, and operational complexity.",
    aiSuggested: false,
  },
  {
    id: "online",
    label: "Online\nservice/product",
    description:
      "Identifies companies that derive significant revenue from digital products or services. Relevant for CIPA, CCPA, and cyber-liability peer matching.",
    aiSuggested: false,
  },
  {
    id: "physical",
    label: "Physical service",
    description:
      "Identifies companies with brick-and-mortar operations or physical product delivery. Relevant for premises liability and product-defect exposure.",
    aiSuggested: false,
  },
  {
    id: "geography",
    label: "Geographic location",
    description:
      "Matches peers by primary operating jurisdiction. Geographic overlap ensures similar regulatory environments and plaintiff-bar activity.",
    aiSuggested: true,
  },
  {
    id: "market-cap",
    label: "Market\ncapitalization",
    description:
      "Groups publicly traded peers by market capitalization tier. Market-cap-similar companies face comparable securities-litigation risk profiles.",
    aiSuggested: false,
  },
  {
    id: "legal-exposure",
    label: "Legal exposure\nhistory",
    description:
      "Filters peers by historical litigation frequency and severity. Companies with similar legal track records provide more predictive benchmarks.",
    aiSuggested: false,
  },
];

const AI_SUGGESTED_IDS = CRITERIA_BOXES.filter((b) => b.aiSuggested).map(
  (b) => b.id
);

const REGION_OPTIONS = [
  "North America",
  "Europe",
  "Asia-Pacific",
  "Latin America",
  "Middle East & Africa",
];

interface AdvancedCriteria {
  revenueMin: string;
  revenueMax: string;
  employeeMin: string;
  employeeMax: string;
  regions: string[];
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function isInvalidNumeric(value: string): boolean {
  if (value.trim() === "") return false;
  return isNaN(Number(value.replace(/[$,]/g, "")));
}

/* ------------------------------------------------------------------ */
/*  Tooltip                                                            */
/* ------------------------------------------------------------------ */

function CriteriaTooltip({
  description,
  aiSuggested,
  visible,
  column,
}: {
  description: string;
  aiSuggested: boolean;
  visible: boolean;
  column: "left" | "center" | "right";
}) {
  if (!visible) return null;

  const positionStyles: React.CSSProperties =
    column === "left"
      ? { left: 0, transform: "none" }
      : column === "right"
        ? { right: 0, transform: "none" }
        : { left: "50%", transform: "translateX(-50%)" };

  const arrowStyles: React.CSSProperties =
    column === "left"
      ? { left: "24px", transform: "rotate(45deg)" }
      : column === "right"
        ? { right: "24px", transform: "rotate(45deg)" }
        : { left: "50%", transform: "translateX(-50%) rotate(45deg)" };

  const transformOrigin =
    column === "left"
      ? "bottom left"
      : column === "right"
        ? "bottom right"
        : "bottom center";

  return (
    <div
      style={{
        position: "absolute",
        bottom: "calc(100% + 8px)",
        ...positionStyles,
        width: "260px",
        padding: "var(--spacing-lg) var(--spacing-xl)",
        borderRadius: "var(--radius-darrow-md)",
        backgroundColor: "var(--popover)",
        border: "1px solid var(--border-secondary)",
        boxShadow: "var(--shadow-lg)",
        zIndex: 50,
        pointerEvents: "none",
        animation: "tooltipFadeIn 0.18s ease-out forwards",
        transformOrigin,
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-weight-normal)",
          color: "var(--popover-foreground)",
          lineHeight: "var(--line-height-xs)",
          margin: 0,
        }}
      >
        {description}
      </p>
      {aiSuggested && (
        <div
          className="flex items-center"
          style={{
            gap: "var(--spacing-xs)",
            marginTop: "var(--spacing-md)",
            paddingTop: "var(--spacing-md)",
            borderTop: "1px solid var(--white-alpha-12)",
          }}
        >
          <Sparkles size={10} style={{ color: "var(--fg-brand-secondary)" }} />
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-tiny)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--fg-brand-secondary)",
              lineHeight: "var(--line-height-tiny)",
            }}
          >
            AI-suggested for this submission
          </span>
        </div>
      )}
      {/* Arrow */}
      <div
        style={{
          position: "absolute",
          bottom: "-5px",
          ...arrowStyles,
          width: "10px",
          height: "10px",
          backgroundColor: "var(--popover)",
          borderRight: "1px solid var(--border-secondary)",
          borderBottom: "1px solid var(--border-secondary)",
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  CriteriaCard                                                       */
/* ------------------------------------------------------------------ */

function CriteriaCard({
  box,
  isSelected,
  onToggle,
  column,
}: {
  box: CriteriaBox;
  isSelected: boolean;
  onToggle: () => void;
  column: "left" | "center" | "right";
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    tooltipTimer.current = setTimeout(() => setShowTooltip(true), 400);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    setShowTooltip(false);
    if (tooltipTimer.current) {
      clearTimeout(tooltipTimer.current);
      tooltipTimer.current = null;
    }
  }, []);

  /* ── Border-width shift fix ──
     Always use 2px border. When NOT selected, use transparent border
     + inset box-shadow for the visual 1px line. This prevents the
     1px content jump on selection. */
  const borderColor = isSelected
    ? "var(--border-brand-alt)"
    : "transparent";

  const boxShadowValue = isSelected
    ? "var(--focus-ring)"
    : isHovered
      ? "inset 0 0 0 1px var(--border-brand), var(--shadow-sm)"
      : "inset 0 0 0 1px var(--border-primary)";

  const bgStyle = isSelected
    ? "var(--bg-brand-primary)"
    : isHovered
      ? "var(--bg-secondary)"
      : "var(--bg-primary)";

  return (
    <button
      onClick={onToggle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={`${isSelected ? "Deselect" : "Select"} ${box.label.replace(/\n/g, " ")} criterion`}
      aria-pressed={isSelected}
      className="flex items-start criteria-card-focus"
      style={{
        position: "relative",
        padding: "var(--spacing-xl)",
        borderRadius: "var(--radius-darrow-xl)",
        border: `2px solid ${borderColor}`,
        backgroundColor: bgStyle,
        cursor: "pointer",
        minHeight: "100px",
        textAlign: "left",
        transition: `all var(--transition-fast)`,
        gap: "var(--spacing-lg)",
        boxShadow: boxShadowValue,
        outline: "none",
      }}
    >
      {/* AI badge */}
      {box.aiSuggested && (
        <div
          className="flex items-center"
          style={{
            position: "absolute",
            top: "var(--spacing-md)",
            right: "var(--spacing-md)",
            gap: "var(--spacing-xxs)",
            padding: "var(--spacing-xxs) var(--spacing-sm)",
            borderRadius: "var(--radius-full)",
            backgroundColor: isSelected
              ? "var(--bg-brand-secondary)"
              : "var(--bg-brand-primary)",
            transition: `background-color var(--transition-fast)`,
          }}
        >
          <Sparkles
            size={8}
            style={{ color: "var(--fg-brand-primary)" }}
          />
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-tiny)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--text-brand-tertiary)",
              lineHeight: "var(--line-height-tiny)",
            }}
          >
            AI
          </span>
        </div>
      )}

      {/* Info icon — appears on hover */}
      <div
        style={{
          position: "absolute",
          bottom: "var(--spacing-md)",
          right: "var(--spacing-md)",
          opacity: isHovered ? 1 : 0,
          transition: `opacity var(--transition-fast)`,
        }}
      >
        <Info
          size={12}
          style={{ color: "var(--fg-quaternary)" }}
        />
      </div>

      {/* Checkbox */}
      <div
        className="flex items-center justify-center shrink-0"
        style={{
          width: "18px",
          height: "18px",
          borderRadius: "var(--radius-xs)",
          border: isSelected
            ? "2px solid var(--border-brand-alt)"
            : isHovered
              ? "1.5px solid var(--border-brand)"
              : "1.5px solid var(--border-secondary)",
          backgroundColor: isSelected
            ? "var(--bg-brand-solid)"
            : "var(--bg-primary)",
          transition: `all var(--transition-fast)`,
          marginTop: "var(--spacing-xxs)",
        }}
      >
        {isSelected && (
          <motion.svg
            width="10"
            height="8"
            viewBox="0 0 10 8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
          >
            <path
              d="M1 4L3.5 6.5L9 1"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        )}
      </div>

      {/* Label */}
      <span
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-sm)",
          fontWeight: "var(--font-weight-medium)",
          color: isSelected
            ? "var(--text-brand-secondary)"
            : isHovered
              ? "var(--text-primary)"
              : "var(--text-secondary)",
          lineHeight: "var(--line-height-sm)",
          whiteSpace: "pre-line",
          transition: `color var(--transition-fast)`,
        }}
      >
        {box.label}
      </span>

      {/* Tooltip */}
      <CriteriaTooltip
        description={box.description}
        aiSuggested={box.aiSuggested}
        visible={showTooltip}
        column={column}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Inline Input                                                       */
/* ------------------------------------------------------------------ */

function RangeInput({
  placeholder,
  value,
  onChange,
  isInvalid,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  isInvalid: boolean;
}) {
  const [isFocused, setIsFocused] = useState(false);

  const borderColor = isInvalid
    ? "var(--border-error)"
    : isFocused
      ? "var(--border-brand-alt)"
      : "var(--border-secondary)";

  const bgColor = isInvalid
    ? "var(--bg-error-primary)"
    : "var(--bg-primary)";

  return (
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className="outline-none"
      style={{
        fontFamily: "var(--font-family-base)",
        fontSize: "var(--text-sm)",
        fontWeight: "var(--font-weight-normal)",
        color: isInvalid ? "var(--text-error-primary)" : "var(--text-primary)",
        lineHeight: "var(--line-height-sm)",
        width: "120px",
        height: "var(--size-input-height)",
        padding: "0 var(--spacing-lg)",
        borderRadius: "var(--radius-darrow-md)",
        border: `1px solid ${borderColor}`,
        backgroundColor: bgColor,
        transition: `border-color var(--transition-fast), background-color var(--transition-fast), box-shadow var(--transition-fast)`,
        boxShadow: isFocused && !isInvalid
          ? "var(--focus-ring)"
          : "none",
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Section Label (caps)                                               */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontFamily: "var(--font-family-base)",
        fontSize: "var(--text-tiny)",
        fontWeight: "var(--font-weight-semibold)",
        color: "var(--text-quaternary)",
        lineHeight: "var(--line-height-tiny)",
        letterSpacing: "var(--letter-spacing-wide)",
        textTransform: "uppercase" as const,
      }}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export function PeerCriteria({ embeddedMode = false, onContinue }: { embeddedMode?: boolean; onContinue?: () => void } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const navState = location.state as {
    companyName?: string;
    fileName?: string;
  } | null;

  const companyName = navState?.companyName || "Acme Corporation";

  const [selectedCriteria, setSelectedCriteria] = useState<Set<string>>(
    () => new Set(AI_SUGGESTED_IDS)
  );
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [advanced, setAdvanced] = useState<AdvancedCriteria>({
    revenueMin: "",
    revenueMax: "",
    employeeMin: "",
    employeeMax: "",
    regions: [],
  });

  // Draft save
  useEnableDraftActions();

  const toggleCriteria = useCallback((id: string) => {
    setSelectedCriteria((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleRegion = useCallback((region: string) => {
    setAdvanced((prev) => ({
      ...prev,
      regions: prev.regions.includes(region)
        ? prev.regions.filter((r) => r !== region)
        : [...prev.regions, region],
    }));
  }, []);

  const handleGetPeers = useCallback(() => {
    if (embeddedMode && onContinue) {
      onContinue();
    } else {
      navigate("/peer-group", {
        state: {
          companyName,
          criteria: Array.from(selectedCriteria),
          advanced,
        },
      });
    }
  }, [embeddedMode, onContinue, navigate, companyName, selectedCriteria, advanced]);

  const handleBack = useCallback(() => {
    navigate("/model-output", {
      state: { companyName },
    });
  }, [navigate, companyName]);

  const hasSelection = selectedCriteria.size > 0;
  const allSelected = selectedCriteria.size === CRITERIA_BOXES.length;
  const aiCount = AI_SUGGESTED_IDS.filter((id) =>
    selectedCriteria.has(id)
  ).length;

  const activeAdvancedCount = useMemo(() => {
    let count = 0;
    if (advanced.revenueMin.trim()) count++;
    if (advanced.revenueMax.trim()) count++;
    if (advanced.employeeMin.trim()) count++;
    if (advanced.employeeMax.trim()) count++;
    count += advanced.regions.length;
    return count;
  }, [advanced]);

  const revenueMinInvalid = isInvalidNumeric(advanced.revenueMin);
  const revenueMaxInvalid = isInvalidNumeric(advanced.revenueMax);
  const employeeMinInvalid = isInvalidNumeric(advanced.employeeMin);
  const employeeMaxInvalid = isInvalidNumeric(advanced.employeeMax);
  const hasValidationErrors =
    revenueMinInvalid || revenueMaxInvalid || employeeMinInvalid || employeeMaxInvalid;

  const isAtDefaults = useMemo(() => {
    if (selectedCriteria.size !== AI_SUGGESTED_IDS.length) return false;
    const allMatch = AI_SUGGESTED_IDS.every((id) => selectedCriteria.has(id));
    const advancedClean =
      advanced.revenueMin === "" &&
      advanced.revenueMax === "" &&
      advanced.employeeMin === "" &&
      advanced.employeeMax === "" &&
      advanced.regions.length === 0;
    return allMatch && advancedClean && !advancedOpen;
  }, [selectedCriteria, advanced, advancedOpen]);

  return (
    <div
      className="flex flex-col items-center px-[var(--container-padding-mobile)] md:px-[var(--container-padding-desktop)]"
      style={{
        paddingTop: "var(--spacing-5xl)",
        paddingBottom: "var(--spacing-5xl)",
        minHeight: "100%",
      }}
    >
      {/* Progress stepper */}
      {!embeddedMode && (
        <motion.div
          className="flex justify-center w-full overflow-x-auto"
          style={{ marginBottom: "var(--spacing-5xl)" }}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <ProgressStepper currentStep={3} />
        </motion.div>
      )}

      {/* Header section */}
      <motion.div
        className="flex flex-col items-center w-full"
        style={{
          gap: "var(--spacing-md)",
          marginBottom: "var(--spacing-3xl)",
          maxWidth: "var(--content-max-width-lg)",
          textAlign: "center",
          paddingLeft: "var(--spacing-md)",
          paddingRight: "var(--spacing-md)",
        }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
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
          Select the criteria to define the company's peers.
        </h2>
        <p
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-base)",
            fontWeight: "var(--font-weight-normal)",
            color: "var(--text-tertiary)",
            lineHeight: "var(--line-height-md)",
            margin: 0,
            maxWidth: "var(--paragraph-max-width-narrow)",
          }}
        >
          We will look for companies that are similar to{" "}
          <span style={{ fontWeight: "var(--font-weight-medium)", color: "var(--text-secondary)" }}>
            {companyName}
          </span>{" "}
          based on those criteria.
        </p>
      </motion.div>

      {/* AI-suggested banner */}
      <motion.div
        className="flex items-center"
        style={{
          maxWidth: "var(--content-max-width-lg)",
          width: "100%",
          padding: "var(--spacing-lg) var(--spacing-xl)",
          gap: "var(--spacing-md)",
          backgroundColor: "var(--bg-brand-primary)",
          borderRadius: "var(--radius-darrow-md)",
          border: "1px solid var(--border-brand)",
        }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
      >
        <Sparkles
          size={14}
          style={{ color: "var(--fg-brand-primary)", flexShrink: 0 }}
        />
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-brand-secondary)",
            lineHeight: "var(--line-height-xs)",
          }}
        >
          {aiCount} criteria pre-selected based on AI analysis of your
          submission — adjust as needed
        </span>
      </motion.div>

      {/* 9-box grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "var(--spacing-xl)",
          marginTop: "var(--spacing-xl)",
          width: "100%",
          maxWidth: "var(--content-max-width-lg)",
        }}
      >
        {CRITERIA_BOXES.map((box, index) => {
          const col = index % 3;
          const column: "left" | "center" | "right" =
            col === 0 ? "left" : col === 1 ? "center" : "right";
          const row = Math.floor(index / 3);
          return (
            <motion.div
              key={box.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.15 + row * 0.06 + col * 0.03 }}
            >
              <CriteriaCard
                box={box}
                isSelected={selectedCriteria.has(box.id)}
                onToggle={() => toggleCriteria(box.id)}
                column={column}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Grid action row — Select all / Deselect all + Reset */}
      <motion.div
        className="flex items-center justify-between"
        style={{
          maxWidth: "var(--content-max-width-lg)",
          width: "100%",
          marginTop: "var(--spacing-lg)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        {/* Select all / Deselect all */}
        <button
          onClick={() => {
            if (allSelected) {
              setSelectedCriteria(new Set());
            } else {
              setSelectedCriteria(
                new Set(CRITERIA_BOXES.map((b) => b.id))
              );
            }
          }}
          className="flex items-center"
          style={{
            gap: "var(--spacing-sm)",
            border: "none",
            backgroundColor: "transparent",
            cursor: "pointer",
            padding: "var(--spacing-sm) var(--spacing-md)",
            borderRadius: "var(--radius-darrow-sm)",
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-tertiary)",
            lineHeight: "var(--line-height-xs)",
            transition: `all var(--transition-fast)`,
            outline: "none",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--bg-tertiary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
          onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
        >
          {allSelected ? (
            <CheckSquare size={12} style={{ color: "var(--fg-tertiary)" }} />
          ) : (
            <Square size={12} style={{ color: "var(--fg-tertiary)" }} />
          )}
          {allSelected ? "Deselect all" : "Select all"}
        </button>

        {/* Reset to AI defaults */}
        <button
          onClick={() => {
            setSelectedCriteria(new Set(AI_SUGGESTED_IDS));
            setAdvanced({
              revenueMin: "",
              revenueMax: "",
              employeeMin: "",
              employeeMax: "",
              regions: [],
            });
            setAdvancedOpen(false);
          }}
          disabled={isAtDefaults}
          className="flex items-center"
          style={{
            gap: "var(--spacing-sm)",
            border: "none",
            backgroundColor: "transparent",
            cursor: isAtDefaults ? "default" : "pointer",
            padding: "var(--spacing-sm) var(--spacing-md)",
            borderRadius: "var(--radius-darrow-sm)",
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--font-weight-medium)",
            color: isAtDefaults
              ? "var(--text-disabled)"
              : "var(--text-brand-tertiary)",
            lineHeight: "var(--line-height-xs)",
            transition: `all var(--transition-fast)`,
            opacity: isAtDefaults ? 0.5 : 1,
            outline: "none",
          }}
          onMouseEnter={(e) => {
            if (!isAtDefaults) {
              e.currentTarget.style.backgroundColor = "var(--bg-brand-primary)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
          onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
        >
          <RotateCcw
            size={12}
            style={{
              color: isAtDefaults
                ? "var(--fg-disabled)"
                : "var(--fg-brand-primary)",
            }}
          />
          Reset to AI defaults
        </button>
      </motion.div>

      {/* Advanced Criteria collapsible */}
      <motion.div
        style={{
          width: "100%",
          maxWidth: "var(--content-max-width-lg)",
          marginTop: "var(--spacing-3xl)",
        }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.45 }}
      >
        <button
          onClick={() => setAdvancedOpen(!advancedOpen)}
          className="flex items-center justify-between w-full"
          style={{
            padding: "var(--spacing-lg) var(--spacing-xl)",
            borderRadius: advancedOpen
              ? "var(--radius-darrow-xl) var(--radius-darrow-xl) 0 0"
              : "var(--radius-darrow-xl)",
            border: "1px solid var(--border-primary)",
            backgroundColor: "var(--bg-secondary)",
            cursor: "pointer",
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-secondary)",
            lineHeight: "var(--line-height-sm)",
            transition: `background-color var(--transition-fast), border-radius var(--transition-fast)`,
            outline: "none",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
          }}
          onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
          onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
        >
          <span>Advanced criteria</span>
          <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
            <AnimatePresence>
              {!advancedOpen && activeAdvancedCount > 0 && (
                <motion.span
                  className="flex items-center justify-center"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  style={{
                    minWidth: "18px",
                    height: "18px",
                    padding: "0 var(--spacing-xs)",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--bg-brand-primary)",
                    border: "1px solid var(--border-brand)",
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-tiny)",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--text-brand-secondary)",
                    lineHeight: "var(--line-height-tiny)",
                  }}
                >
                  {activeAdvancedCount}
                </motion.span>
              )}
            </AnimatePresence>
            <motion.div
              animate={{ rotate: advancedOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown size={16} style={{ color: "var(--fg-tertiary)" }} />
            </motion.div>
          </div>
        </button>

        <AnimatePresence>
          {advancedOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
            >
              <div
                style={{
                  border: "1px solid var(--border-primary)",
                  borderTop: "none",
                  borderRadius:
                    "0 0 var(--radius-darrow-xl) var(--radius-darrow-xl)",
                  backgroundColor: "var(--bg-primary)",
                  padding: "var(--spacing-3xl)",
                }}
              >
                {/* Revenue range */}
                <div
                  className="flex flex-col"
                  style={{ gap: "var(--spacing-md)" }}
                >
                  <SectionLabel>Revenue Range</SectionLabel>
                  <div
                    className="flex items-center"
                    style={{ gap: "var(--spacing-md)" }}
                  >
                    <RangeInput
                      placeholder="Min ($B)"
                      value={advanced.revenueMin}
                      onChange={(v) =>
                        setAdvanced((prev) => ({ ...prev, revenueMin: v }))
                      }
                      isInvalid={revenueMinInvalid}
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
                      to
                    </span>
                    <RangeInput
                      placeholder="Max ($B)"
                      value={advanced.revenueMax}
                      onChange={(v) =>
                        setAdvanced((prev) => ({ ...prev, revenueMax: v }))
                      }
                      isInvalid={revenueMaxInvalid}
                    />
                  </div>
                  <AnimatePresence>
                    {(revenueMinInvalid || revenueMaxInvalid) && (
                      <motion.span
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.15 }}
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-tiny)",
                          fontWeight: "var(--font-weight-normal)",
                          color: "var(--text-error-primary)",
                          lineHeight: "var(--line-height-tiny)",
                        }}
                      >
                        Enter a numeric value (e.g. 50, 1.5)
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <div
                  style={{
                    height: "1px",
                    backgroundColor: "var(--border-primary)",
                    margin: "var(--spacing-xl) 0",
                  }}
                />

                {/* Employee range */}
                <div
                  className="flex flex-col"
                  style={{ gap: "var(--spacing-md)" }}
                >
                  <SectionLabel>Employee Count Range</SectionLabel>
                  <div
                    className="flex items-center"
                    style={{ gap: "var(--spacing-md)" }}
                  >
                    <RangeInput
                      placeholder="Min"
                      value={advanced.employeeMin}
                      onChange={(v) =>
                        setAdvanced((prev) => ({ ...prev, employeeMin: v }))
                      }
                      isInvalid={employeeMinInvalid}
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
                      to
                    </span>
                    <RangeInput
                      placeholder="Max"
                      value={advanced.employeeMax}
                      onChange={(v) =>
                        setAdvanced((prev) => ({ ...prev, employeeMax: v }))
                      }
                      isInvalid={employeeMaxInvalid}
                    />
                  </div>
                  <AnimatePresence>
                    {(employeeMinInvalid || employeeMaxInvalid) && (
                      <motion.span
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.15 }}
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-tiny)",
                          fontWeight: "var(--font-weight-normal)",
                          color: "var(--text-error-primary)",
                          lineHeight: "var(--line-height-tiny)",
                        }}
                      >
                        Enter a numeric value (e.g. 500, 10000)
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <div
                  style={{
                    height: "1px",
                    backgroundColor: "var(--border-primary)",
                    margin: "var(--spacing-xl) 0",
                  }}
                />

                {/* Geography */}
                <div
                  className="flex flex-col"
                  style={{ gap: "var(--spacing-md)" }}
                >
                  <SectionLabel>Geographic Regions</SectionLabel>
                  <div
                    className="flex flex-wrap"
                    style={{ gap: "var(--spacing-md)" }}
                  >
                    {REGION_OPTIONS.map((region) => {
                      const isActive = advanced.regions.includes(region);
                      return (
                        <button
                          key={region}
                          onClick={() => toggleRegion(region)}
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-xs)",
                            fontWeight: "var(--font-weight-medium)",
                            color: isActive
                              ? "var(--text-brand-secondary)"
                              : "var(--text-quaternary)",
                            lineHeight: "var(--line-height-xs)",
                            padding: "var(--spacing-sm) var(--spacing-xl)",
                            borderRadius: "var(--radius-full)",
                            backgroundColor: isActive
                              ? "var(--bg-brand-primary)"
                              : "var(--bg-tertiary)",
                            border: isActive
                              ? "1px solid var(--border-brand)"
                              : "1px solid var(--border-primary)",
                            cursor: "pointer",
                            transition: `all var(--transition-fast)`,
                            outline: "none",
                          }}
                          onMouseEnter={(e) => {
                            if (!isActive) {
                              e.currentTarget.style.borderColor = "var(--border-brand)";
                              e.currentTarget.style.color = "var(--text-secondary)";
                              e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isActive) {
                              e.currentTarget.style.borderColor = "var(--border-primary)";
                              e.currentTarget.style.color = "var(--text-quaternary)";
                              e.currentTarget.style.backgroundColor = "var(--bg-tertiary)";
                            }
                          }}
                          onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                          onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                        >
                          {region}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Bottom action bar — matches entity-validation / submission-breakdown pattern */}
      {!embeddedMode && (
        <motion.div
          className="flex items-center justify-between w-full"
          style={{
            maxWidth: "var(--content-max-width-lg)",
            marginTop: "var(--spacing-4xl)",
            paddingTop: "var(--spacing-3xl)",
            borderTop: "1px solid var(--border-primary)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.5 }}
        >
          <Button
            variant="outline"
            onClick={handleBack}
            style={{
              height: "var(--size-button-lg)",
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
            {/* Selection count pill */}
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
                  {selectedCriteria.size} {selectedCriteria.size === 1 ? "criterion" : "criteria"}
                  {activeAdvancedCount > 0 && (
                    <span style={{ color: "var(--text-brand-tertiary)" }}>
                      {" "}· {activeAdvancedCount} filter{activeAdvancedCount !== 1 ? "s" : ""}
                    </span>
                  )}
                </motion.span>
              )}
            </AnimatePresence>

            <Button
              onClick={handleGetPeers}
              disabled={!hasSelection || hasValidationErrors}
              style={{
                height: "var(--size-button-lg)",
                borderRadius: "var(--radius-darrow-md)",
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-semibold)",
                gap: "var(--spacing-md)",
                paddingLeft: "var(--spacing-2xl)",
                paddingRight: "var(--spacing-2xl)",
                boxShadow: hasSelection && !hasValidationErrors
                  ? "var(--shadow-brand-sm)"
                  : "none",
                opacity: hasSelection && !hasValidationErrors ? 1 : 0.5,
                cursor: hasSelection && !hasValidationErrors ? "pointer" : "not-allowed",
              }}
            >
              <Play size={14} fill="currentColor" />
              Get Peers
              <ArrowRight size={16} />
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}