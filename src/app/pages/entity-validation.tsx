import { useState, useCallback, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  RotateCcw,
  Search,
  Database,
  FileSearch,
  Loader2,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ProgressStepper } from "../components/progress-stepper";
import { Button } from "../components/ui/button";

interface EntityCandidate {
  id: string;
  companyName: string;
  legalName: string;
  website: string;
  headquarters: string;
  confidence: "high" | "moderate" | "low";
  /** Numeric match score 0-100 shown as a bar */
  matchScore: number;
  /** Where this record was sourced from */
  source: string;
  /** Jurisdiction / incorporation country */
  jurisdiction: string;
}

const MOCK_ENTITIES: EntityCandidate[] = [
  {
    id: "acme-1",
    companyName: "Acme Corporation",
    legalName: "Acme Corporation Inc.",
    website: "www.acmecorp.com",
    headquarters: "Wilmington, Delaware",
    confidence: "high",
    matchScore: 97,
    source: "SEC EDGAR",
    jurisdiction: "United States",
  },
  {
    id: "acme-2",
    companyName: "Acme Corporation",
    legalName: "Acme Corp International Ltd.",
    website: "www.acmecorp-intl.com",
    headquarters: "London, United Kingdom",
    confidence: "moderate",
    matchScore: 74,
    source: "UK Companies House",
    jurisdiction: "United Kingdom",
  },
  {
    id: "acme-3",
    companyName: "Acme Corporation",
    legalName: "Acme Corp Holdings LLC",
    website: "www.acmeholdings.com",
    headquarters: "Houston, Texas",
    confidence: "low",
    matchScore: 51,
    source: "OpenCorporates",
    jurisdiction: "United States",
  },
  {
    id: "acme-4",
    companyName: "Acme Corporation",
    legalName: "Acme Corporation of America S.A.",
    website: "www.acmeamerica.com",
    headquarters: "São Paulo, Brazil",
    confidence: "low",
    matchScore: 43,
    source: "CNPJ Registry",
    jurisdiction: "Brazil",
  },
];

const NONE_OF_THESE_ID = "none-of-these";

/* ------------------------------------------------------------------ */
/*  Web-search simulation                                              */
/* ------------------------------------------------------------------ */

const SEARCH_STEPS: { icon: React.ReactNode; label: string; durationMs: number }[] = [
  { icon: <Search size={14} />, label: "Querying company name in global registries…", durationMs: 900 },
  { icon: <Database size={14} />, label: "Scanning SEC EDGAR and corporate filings…", durationMs: 1000 },
  { icon: <Globe size={14} />, label: "Cross-referencing jurisdictional databases…", durationMs: 950 },
  { icon: <FileSearch size={14} />, label: "Ranking entities by match confidence…", durationMs: 700 },
];

const TOTAL_SEARCH_DURATION_MS = SEARCH_STEPS.reduce((s, step) => s + step.durationMs, 0);

function SearchLoadingState({ companyName }: { companyName: string }) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    let elapsed = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    SEARCH_STEPS.forEach((step, idx) => {
      const t = setTimeout(() => {
        setCurrentStep(idx + 1);
      }, elapsed + step.durationMs);
      timers.push(t);
      elapsed += step.durationMs;
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="flex flex-col items-center"
      style={{ gap: "var(--spacing-4xl)", maxWidth: "var(--paragraph-max-width-narrow)" }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Animated search icon */}
      <div
        className="flex items-center justify-center"
        style={{
          width: "64px",
          height: "64px",
          borderRadius: "var(--radius-full)",
          backgroundColor: "var(--bg-brand-primary)",
          border: "1px solid var(--status-brand-border)",
          position: "relative",
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 size={28} style={{ color: "var(--fg-brand-primary)" }} />
        </motion.div>
      </div>

      {/* Title */}
      <div className="flex flex-col items-center" style={{ gap: "var(--spacing-md)", textAlign: "center" }}>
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
          Searching for "{companyName}"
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
          Looking up the entity across global corporate registries and public filings.
        </p>
      </div>

      {/* Search steps */}
      <div className="flex flex-col w-full" style={{ gap: "var(--spacing-lg)" }}>
        {SEARCH_STEPS.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isActive = idx === currentStep;

          return (
            <motion.div
              key={idx}
              className="flex items-center"
              style={{ gap: "var(--spacing-lg)" }}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: idx <= currentStep ? 1 : 0.3, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.1 }}
            >
              {/* Step indicator */}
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
                  color: isCompleted
                    ? "var(--status-success-text)"
                    : isActive
                      ? "var(--fg-brand-primary)"
                      : "var(--fg-quaternary)",
                  transition: "all var(--transition-normal)",
                }}
              >
                {isCompleted ? (
                  <CheckCircle2 size={12} style={{ color: "var(--status-success-text)" }} />
                ) : isActive ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    style={{ display: "flex" }}
                  >
                    <Loader2 size={10} style={{ color: "var(--fg-brand-primary)" }} />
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

              {/* Step text */}
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: isActive ? "var(--font-weight-medium)" : "var(--font-weight-normal)",
                  color: isCompleted
                    ? "var(--status-success-text)"
                    : isActive
                      ? "var(--text-primary)"
                      : "var(--text-quaternary)",
                  lineHeight: "var(--line-height-sm)",
                  transition: `color var(--transition-normal)`,
                }}
              >
                {step.label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Confidence config                                                  */
/* ------------------------------------------------------------------ */

function getConfidenceConfig(confidence: "high" | "moderate" | "low") {
  return {
    high: {
      label: "High Match",
      bg: "var(--status-success-bg)",
      border: "var(--status-success-border)",
      text: "var(--status-success-text)",
      barColor: "var(--status-success-text)",
    },
    moderate: {
      label: "Moderate Match",
      bg: "var(--status-pending-bg)",
      border: "var(--status-pending-border)",
      text: "var(--status-pending-text)",
      barColor: "var(--status-pending-text)",
    },
    low: {
      label: "Low Match",
      bg: "var(--status-neutral-bg)",
      border: "var(--status-neutral-border)",
      text: "var(--status-neutral-text)",
      barColor: "var(--status-neutral-text)",
    },
  }[confidence];
}

/* ------------------------------------------------------------------ */
/*  Match score bar                                                    */
/* ------------------------------------------------------------------ */

function MatchScoreBar({ score, color, isSelected }: { score: number; color: string; isSelected: boolean }) {
  return (
    <div
      className="flex items-center"
      style={{ gap: "var(--spacing-md)" }}
    >
      <div
        style={{
          flex: 1,
          height: "4px",
          borderRadius: "var(--radius-full)",
          backgroundColor: isSelected ? "var(--white-alpha-15)" : "var(--bg-tertiary)",
          overflow: "hidden",
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          style={{
            height: "100%",
            borderRadius: "var(--radius-full)",
            backgroundColor: isSelected ? "var(--white-alpha-70)" : color,
          }}
        />
      </div>
      <span
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-weight-semibold)",
          color: isSelected ? "var(--text-white)" : color,
          lineHeight: "var(--line-height-xs)",
          minWidth: "28px",
          textAlign: "right",
        }}
      >
        {score}%
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Entity card                                                        */
/* ------------------------------------------------------------------ */

function EntityCard({
  entity,
  isSelected,
  isDisabled,
  onSelect,
}: {
  entity: EntityCandidate;
  isSelected: boolean;
  isDisabled: boolean;
  onSelect: () => void;
}) {
  const conf = getConfidenceConfig(entity.confidence);

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={isDisabled}
      aria-label={`Select ${entity.legalName}`}
      aria-pressed={isSelected}
      className="w-full text-left outline-none criteria-card-focus"
      style={{
        padding: isSelected
          ? "calc(var(--spacing-2xl) - 1px)"
          : "var(--spacing-2xl)",
        borderRadius: "var(--radius-darrow-xl)",
        border: isSelected
          ? "2px solid var(--border-brand-alt)"
          : "2px solid transparent",
        backgroundColor: isSelected
          ? "var(--bg-brand-solid)"
          : "var(--bg-primary)",
        cursor: isDisabled ? "not-allowed" : "pointer",
        opacity: isDisabled ? 0.4 : 1,
        transition: `background-color var(--transition-normal), border-color var(--transition-normal), box-shadow var(--transition-normal), opacity var(--transition-normal)`,
        display: "flex",
        flexDirection: "column",
        gap: "var(--spacing-xl)",
        boxShadow: isSelected
          ? "var(--shadow-card-hover)"
          : "inset 0 0 0 1px var(--border-primary), var(--shadow-xs)",
        outline: "none",
        height: "100%",
      }}
      onMouseEnter={(e) => {
        if (isDisabled || isSelected) return;
        e.currentTarget.style.boxShadow = "inset 0 0 0 1px var(--border-brand), var(--shadow-sm)";
        e.currentTarget.style.backgroundColor = "var(--bg-secondary-alt)";
      }}
      onMouseLeave={(e) => {
        if (isDisabled || isSelected) return;
        e.currentTarget.style.boxShadow = "inset 0 0 0 1px var(--border-primary), var(--shadow-xs)";
        e.currentTarget.style.backgroundColor = "var(--bg-primary)";
      }}
      onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
      onBlur={(e) => {
        e.currentTarget.style.boxShadow = isSelected
          ? "var(--shadow-card-hover)"
          : "inset 0 0 0 1px var(--border-primary), var(--shadow-xs)";
      }}
    >
      {/* Card header: badge + radio */}
      <div className="flex items-start justify-between" style={{ gap: "var(--spacing-md)" }}>
        {/* Confidence badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "var(--spacing-xxs) var(--spacing-sm)",
            borderRadius: "var(--radius-full)",
            backgroundColor: isSelected ? "var(--white-alpha-15)" : conf.bg,
            border: `1px solid ${isSelected ? "var(--white-alpha-15)" : conf.border}`,
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-weight-medium)",
              color: isSelected ? "var(--text-white)" : conf.text,
              lineHeight: "var(--line-height-xs)",
            }}
          >
            {conf.label}
          </span>
        </div>

        {/* Radio indicator */}
        <div
          className="flex items-center justify-center shrink-0"
          style={{
            width: "var(--size-step-dot)",
            height: "var(--size-step-dot)",
            borderRadius: "var(--radius-full)",
            border: isSelected
              ? "2px solid var(--text-white)"
              : "2px solid var(--border-secondary)",
            backgroundColor: isSelected ? "var(--bg-brand-solid)" : "var(--bg-primary)",
            transition: `all var(--transition-fast)`,
            flexShrink: 0,
          }}
        >
          {isSelected && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              style={{
                width: "7px",
                height: "7px",
                borderRadius: "var(--radius-full)",
                backgroundColor: "var(--text-white)",
              }}
            />
          )}
        </div>
      </div>

      {/* Legal name — primary identity */}
      <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-semibold)",
            color: isSelected ? "var(--text-white)" : "var(--text-primary)",
            lineHeight: "var(--line-height-sm)",
            transition: `color var(--transition-fast)`,
          }}
        >
          {entity.legalName}
        </span>
        {/* Source attribution */}
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--font-weight-normal)",
            color: isSelected ? "var(--white-alpha-70)" : "var(--text-quaternary)",
            lineHeight: "var(--line-height-xs)",
            transition: `color var(--transition-fast)`,
          }}
        >
          {entity.source} · {entity.jurisdiction}
        </span>
      </div>

      {/* Match score bar */}
      <MatchScoreBar
        score={entity.matchScore}
        color={conf.barColor}
        isSelected={isSelected}
      />

      {/* Divider */}
      <div
        style={{
          height: "1px",
          backgroundColor: isSelected ? "var(--white-alpha-12)" : "var(--border-primary)",
          transition: `background-color var(--transition-fast)`,
        }}
      />

      {/* Data points */}
      <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
        <MiniDataPoint
          icon={<Globe size={12} />}
          value={entity.website}
          isSelected={isSelected}
          isLink
        />
        <MiniDataPoint
          icon={<MapPin size={12} />}
          value={entity.headquarters}
          isSelected={isSelected}
        />
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Mini data point (compact row used inside entity card)             */
/* ------------------------------------------------------------------ */

function MiniDataPoint({
  icon,
  value,
  isSelected,
  isLink = false,
}: {
  icon: React.ReactNode;
  value: string;
  isSelected: boolean;
  isLink?: boolean;
}) {
  return (
    <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
      <span
        style={{
          color: isSelected ? "var(--white-alpha-70)" : "var(--fg-quaternary)",
          display: "flex",
          alignItems: "center",
          flexShrink: 0,
          transition: `color var(--transition-fast)`,
        }}
      >
        {icon}
      </span>
      <span
        className="truncate"
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-weight-normal)",
          color: isSelected
            ? isLink ? "var(--text-white)" : "var(--white-alpha-70)"
            : isLink ? "var(--fg-brand-primary)" : "var(--text-secondary)",
          lineHeight: "var(--line-height-xs)",
          transition: `color var(--transition-fast)`,
          textDecoration: isLink && !isSelected ? "underline" : "none",
          textDecorationColor: isLink ? "var(--border-brand)" : "transparent",
        }}
      >
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page component                                                */
/* ------------------------------------------------------------------ */

export function EntityValidation() {
  const navigate = useNavigate();
  const location = useLocation();
  const passedState = (location.state as { companyName?: string; fileName?: string }) || {};
  const companyName = passedState.companyName || "Acme Corporation";
  const fileName = passedState.fileName;

  // Web search simulation — show searching state before revealing entity results
  const [isSearching, setIsSearching] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setIsSearching(false), TOTAL_SEARCH_DURATION_MS + 400);
    return () => clearTimeout(t);
  }, []);

  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [buttonPhase, setButtonPhase] = useState<"confirm" | "transitioning" | "continue">("confirm");

  const confirmBannerRef = useRef<HTMLDivElement>(null);

  const isNoneSelected = selectedEntity === NONE_OF_THESE_ID;

  const handleSelectEntity = useCallback((id: string) => {
    if (isConfirmed) return;
    setSelectedEntity((prev) => (prev === id ? null : id));
  }, [isConfirmed]);

  const handleConfirm = useCallback(() => {
    if (!selectedEntity) return;
    setIsConfirmed(true);
    setButtonPhase("transitioning");
    setTimeout(() => setButtonPhase("continue"), 180);
  }, [selectedEntity]);

  const handleUndoConfirm = useCallback(() => {
    setIsConfirmed(false);
    setButtonPhase("confirm");
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isConfirmed) {
        e.preventDefault();
        handleUndoConfirm();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isConfirmed, handleUndoConfirm]);

  const handleContinue = useCallback(() => {
    if (!selectedEntity || !isConfirmed) return;
    if (selectedEntity === NONE_OF_THESE_ID) {
      navigate("/", {
        state: { returnReason: "no-entity-match", companyName },
      });
      return;
    }
    const entity = MOCK_ENTITIES.find((e) => e.id === selectedEntity);
    navigate("/entity-tree", {
      state: {
        companyName: entity?.companyName || companyName,
        legalName: entity?.legalName,
        fileName,
      },
    });
  }, [selectedEntity, isConfirmed, companyName, fileName, navigate]);

  const handleBack = useCallback(() => {
    navigate("/");
  }, [navigate]);

  return (
    <div
      className="flex flex-col"
      style={{
        minHeight: "100%",
        background: "linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 60%, var(--bg-primary-alt) 100%)",
      }}
    >
      {/* Scrollable content area */}
      <div
        className="flex flex-col items-center flex-1 px-[var(--container-padding-mobile)] md:px-[var(--container-padding-desktop)]"
        style={{
          paddingTop: "var(--spacing-5xl)",
          paddingBottom: "calc(var(--spacing-8xl) + var(--spacing-5xl))",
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
          <ProgressStepper currentStep={0} />
        </motion.div>

        {/* Web search loading state → transitions to entity results */}
        <AnimatePresence mode="wait">
          {isSearching ? (
            <motion.div
              key="searching"
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.3 }}
            >
              <SearchLoadingState companyName={companyName} />
            </motion.div>
          ) : (
            <motion.div
              key="results"
              className="flex flex-col items-center w-full"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              style={{ maxWidth: "var(--content-max-width-xl)" }}
            >
              {/* Header section */}
              <motion.div
                className="flex flex-col items-center w-full"
                style={{
                  gap: "var(--spacing-md)",
                  marginBottom: "var(--spacing-4xl)",
                  textAlign: "center",
                }}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
              >
                {/* Source pill */}
                <div
                  className="flex items-center"
                  style={{
                    gap: "var(--spacing-sm)",
                    padding: "var(--spacing-xs) var(--spacing-lg)",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--status-brand-bg)",
                    border: "1px solid var(--status-brand-border)",
                    marginBottom: "var(--spacing-xs)",
                  }}
                >
                  <Database size={12} style={{ color: "var(--status-brand-text)" }} />
                  <span
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--status-brand-text)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    Searched SEC EDGAR · UK Companies House · OpenCorporates · CNPJ
                  </span>
                </div>

                <h2
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-display-xs)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-primary)",
                    lineHeight: "var(--line-height-display-xs)",
                    margin: 0,
                    letterSpacing: "var(--letter-spacing-tight)",
                  }}
                >
                  {MOCK_ENTITIES.length} entities found for &ldquo;{companyName}&rdquo;
                </h2>
                <p
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-base)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-tertiary)",
                    lineHeight: "var(--line-height-md)",
                    margin: 0,
                    maxWidth: "var(--content-max-width-md)",
                  }}
                >
                  Select the correct legal entity to proceed with the submission. Choose carefully — this determines the corporate structure used for underwriting.
                </p>
              </motion.div>

              {/* Entity cards grid */}
              <div
                className="grid w-full"
                style={{
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "var(--spacing-xl)",
                }}
              >
                {MOCK_ENTITIES.map((entity, idx) => {
                  const isSelected = selectedEntity === entity.id;
                  const isDisabled = isConfirmed && !isSelected;

                  return (
                    <motion.div
                      key={entity.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.08 + idx * 0.06 }}
                      style={{ display: "flex" }}
                    >
                      <EntityCard
                        entity={entity}
                        isSelected={isSelected}
                        isDisabled={isDisabled}
                        onSelect={() => handleSelectEntity(entity.id)}
                      />
                    </motion.div>
                  );
                })}
              </div>

              {/* "None of these" — visually separated below grid */}
              <motion.div
                className="w-full"
                style={{ marginTop: "var(--spacing-lg)" }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.08 + MOCK_ENTITIES.length * 0.06 }}
              >
                <button
                  type="button"
                  onClick={() => handleSelectEntity(NONE_OF_THESE_ID)}
                  disabled={isConfirmed && !isNoneSelected}
                  aria-label="None of these entities match"
                  aria-pressed={isNoneSelected}
                  className="w-full text-left outline-none criteria-card-focus"
                  style={{
                    padding: isNoneSelected
                      ? "var(--spacing-xl) calc(var(--spacing-2xl) - 1px)"
                      : "var(--spacing-xl) var(--spacing-2xl)",
                    borderRadius: "var(--radius-darrow-xl)",
                    border: isNoneSelected
                      ? "2px solid var(--border-brand-alt)"
                      : "2px dashed var(--border-secondary)",
                    backgroundColor: isNoneSelected
                      ? "var(--bg-brand-primary)"
                      : "transparent",
                    cursor: isConfirmed && !isNoneSelected ? "not-allowed" : "pointer",
                    opacity: isConfirmed && !isNoneSelected ? 0.4 : 1,
                    transition: "all var(--transition-normal)",
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "var(--spacing-xl)",
                    boxShadow: "none",
                    outline: "none",
                  }}
                  onMouseEnter={(e) => {
                    if (isConfirmed && !isNoneSelected) return;
                    if (!isNoneSelected) {
                      e.currentTarget.style.borderColor = "var(--border-brand)";
                      e.currentTarget.style.backgroundColor = "var(--bg-secondary-alt)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isNoneSelected) {
                      e.currentTarget.style.borderColor = "var(--border-secondary)";
                      e.currentTarget.style.backgroundColor = "transparent";
                    }
                  }}
                  onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                  onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                >
                  {/* Icon */}
                  <div
                    className="flex items-center justify-center shrink-0"
                    style={{
                      width: "var(--size-icon-3xl)",
                      height: "var(--size-icon-3xl)",
                      borderRadius: "var(--radius-full)",
                      backgroundColor: isNoneSelected
                        ? "var(--bg-brand-secondary)"
                        : "var(--bg-primary-alt)",
                      transition: `background-color var(--transition-normal)`,
                    }}
                  >
                    <HelpCircle
                      size={20}
                      style={{
                        color: isNoneSelected
                          ? "var(--fg-brand-primary)"
                          : "var(--fg-quaternary)",
                        transition: `color var(--transition-normal)`,
                      }}
                    />
                  </div>

                  {/* Text */}
                  <div className="flex flex-col flex-1 min-w-0" style={{ gap: "var(--spacing-xxs)" }}>
                    <span
                      style={{
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-sm)",
                        fontWeight: "var(--font-weight-semibold)",
                        color: isNoneSelected
                          ? "var(--text-brand-secondary)"
                          : "var(--text-primary)",
                        lineHeight: "var(--line-height-sm)",
                        transition: `color var(--transition-normal)`,
                      }}
                    >
                      None of these match
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--font-weight-normal)",
                        color: "var(--text-quaternary)",
                        lineHeight: "var(--line-height-xs)",
                      }}
                    >
                      The correct entity isn't listed. Return to re-submit with updated details.
                    </span>
                  </div>

                  {/* Radio indicator */}
                  <div
                    className="flex items-center justify-center shrink-0"
                    style={{
                      width: "var(--size-step-dot)",
                      height: "var(--size-step-dot)",
                      borderRadius: "var(--radius-full)",
                      border: isNoneSelected
                        ? "2px solid var(--border-brand-alt)"
                        : "2px solid var(--border-secondary)",
                      backgroundColor: isNoneSelected
                        ? "var(--bg-brand-solid)"
                        : "var(--bg-primary)",
                      transition: "all var(--transition-fast)",
                    }}
                  >
                    {isNoneSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        style={{
                          width: "7px",
                          height: "7px",
                          borderRadius: "var(--radius-full)",
                          backgroundColor: "var(--text-white)",
                        }}
                      />
                    )}
                  </div>
                </button>
              </motion.div>

              {/* Confirmation banner */}
              <AnimatePresence>
                {isConfirmed && selectedEntity && (
                  <motion.div
                    ref={confirmBannerRef}
                    initial={{ opacity: 0, y: 8, height: 0, marginTop: 0 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      height: "auto",
                      marginTop: "var(--spacing-3xl)",
                    }}
                    exit={{ opacity: 0, y: 8, height: 0, marginTop: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center w-full"
                    style={{
                      padding: "var(--spacing-lg) var(--spacing-xl)",
                      gap: "var(--spacing-lg)",
                      borderRadius: "var(--radius-darrow-md)",
                      backgroundColor: isNoneSelected
                        ? "var(--status-info-bg)"
                        : "var(--status-success-bg)",
                      border: isNoneSelected
                        ? "1px solid var(--status-info-border)"
                        : "1px solid var(--status-success-border)",
                    }}
                  >
                    {isNoneSelected ? (
                      <>
                        <AlertTriangle size={16} style={{ color: "var(--status-info-text)", flexShrink: 0 }} />
                        <span
                          className="flex-1"
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-sm)",
                            fontWeight: "var(--font-weight-medium)",
                            color: "var(--status-info-text)",
                            lineHeight: "var(--line-height-sm)",
                          }}
                        >
                          No matching entity selected — you'll be redirected to re-submit with updated information.
                        </span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} style={{ color: "var(--status-success-text)", flexShrink: 0 }} />
                        <span
                          className="flex-1"
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-sm)",
                            fontWeight: "var(--font-weight-medium)",
                            color: "var(--status-success-text)",
                            lineHeight: "var(--line-height-sm)",
                          }}
                        >
                          Entity confirmed —{" "}
                          <span style={{ fontWeight: "var(--font-weight-semibold)" }}>
                            {MOCK_ENTITIES.find((e) => e.id === selectedEntity)?.legalName}
                          </span>
                        </span>
                      </>
                    )}

                    {/* Undo button */}
                    <button
                      type="button"
                      onClick={handleUndoConfirm}
                      className="flex items-center shrink-0"
                      style={{
                        gap: "var(--spacing-xs)",
                        padding: "var(--spacing-xs) var(--spacing-md)",
                        borderRadius: "var(--radius-darrow-sm)",
                        border: "none",
                        backgroundColor: "transparent",
                        cursor: "pointer",
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--font-weight-medium)",
                        color: isNoneSelected ? "var(--status-info-text)" : "var(--status-success-text)",
                        lineHeight: "var(--line-height-xs)",
                        transition: `background-color var(--transition-fast)`,
                        outline: "none",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = isNoneSelected
                          ? "var(--info-hover-tint)"
                          : "var(--success-hover-tint)";
                      }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
                      onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                      onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                      aria-label="Change selection"
                    >
                      <RotateCcw size={12} />
                      Change
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Sticky action bar ── */}
      <div
        style={{
          position: "sticky",
          bottom: 0,
          zIndex: 10,
          backgroundColor: "var(--bg-primary)",
          borderTop: "1px solid var(--border-primary)",
          boxShadow: "0 -4px 16px 0 rgba(10,13,18,0.06)",
        }}
      >
        <div
          className="flex items-center justify-between px-[var(--container-padding-mobile)] md:px-[var(--container-padding-desktop)]"
          style={{
            maxWidth: "calc(var(--content-max-width-xl) + 2 * var(--container-padding-desktop))",
            margin: "0 auto",
            padding: "var(--spacing-xl) var(--container-padding-desktop)",
            gap: "var(--spacing-xl)",
          }}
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

          <div className="flex items-center" style={{ gap: "var(--spacing-xl)" }}>
            {/* Selection hint */}
            {!selectedEntity && !isSearching && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-sm)",
                }}
              >
                Select an entity to continue
              </motion.span>
            )}

            {/* Escape hint when confirmed */}
            <AnimatePresence>
              {isConfirmed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center"
                  style={{ gap: "var(--spacing-sm)" }}
                >
                  <kbd
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-tiny)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-quaternary)",
                      lineHeight: "var(--line-height-tiny)",
                      padding: "var(--spacing-xxs) var(--spacing-sm)",
                      borderRadius: "var(--radius-xs)",
                      border: "1px solid var(--border-primary)",
                      backgroundColor: "var(--bg-tertiary)",
                      display: "inline-flex",
                      alignItems: "center",
                    }}
                  >
                    Esc
                  </kbd>
                  <span
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-quaternary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    to change selection
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* CTA button */}
            <AnimatePresence mode="wait">
              {buttonPhase === "confirm" || (buttonPhase === "transitioning" && !isConfirmed) ? (
                <motion.div
                  key="confirm-btn"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                >
                  <Button
                    onClick={handleConfirm}
                    disabled={!selectedEntity}
                    style={{
                      height: "var(--size-button-lg)",
                      borderRadius: "var(--radius-darrow-md)",
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-semibold)",
                      gap: "var(--spacing-md)",
                      paddingLeft: "var(--spacing-2xl)",
                      paddingRight: "var(--spacing-2xl)",
                      boxShadow: selectedEntity ? "var(--shadow-brand-sm)" : "none",
                    }}
                  >
                    {isNoneSelected ? (
                      <>
                        <AlertTriangle size={16} />
                        Confirm Selection
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} />
                        Confirm Entity
                      </>
                    )}
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="continue-btn"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                >
                  <Button
                    onClick={handleContinue}
                    style={{
                      height: "var(--size-button-lg)",
                      borderRadius: "var(--radius-darrow-md)",
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-semibold)",
                      gap: "var(--spacing-md)",
                      paddingLeft: "var(--spacing-2xl)",
                      paddingRight: "var(--spacing-2xl)",
                      boxShadow: "var(--shadow-brand-sm)",
                    }}
                  >
                    {isNoneSelected ? (
                      <>
                        Re-submit
                        <ArrowRight size={16} />
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight size={16} />
                      </>
                    )}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
