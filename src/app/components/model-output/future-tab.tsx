/* ------------------------------------------------------------------ */
/*  Future Tab — Filtered Exposure Data Map                            */
/*                                                                      */
/*  Features:                                                           */
/*  - Shows Exposure Data Map with legal domain filtering              */
/*  - Privacy filter: Shows only Privacy radar                         */
/*  - Finance filter: Shows only ERISA radar (Employment/ERISA)        */
/*  - General filter: Shows all radars                                 */
/* ------------------------------------------------------------------ */

import { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  Users,
  DollarSign,
  TrendingUp,
  ArrowRight,
  ChevronsUp,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { LegalDomainId } from "../../pages/model-output";

/* ------------------------------------------------------------------ */
/*  Shared typography style factories (DRY)                            */
/* ------------------------------------------------------------------ */

const FONT_INTER = "var(--font-family-base)";

function sectionLabelStyle(): React.CSSProperties {
  return {
    fontFamily: FONT_INTER,
    fontSize: "var(--text-tiny)",
    fontWeight: "var(--font-weight-semibold)",
    color: "var(--text-quaternary)",
    textTransform: "uppercase",
    letterSpacing: "var(--letter-spacing-wide)",
    lineHeight: "var(--line-height-tiny)",
  };
}

function textStyle(
  size: string,
  weight: string,
  color: string,
  lineHeight: string,
  extra?: React.CSSProperties,
): React.CSSProperties {
  return {
    fontFamily: FONT_INTER,
    fontSize: `var(--text-${size})`,
    fontWeight: `var(--font-weight-${weight})`,
    color: `var(--${color})`,
    lineHeight: `var(--line-height-${lineHeight})`,
    ...extra,
  };
}

function badgeStyle(bg: string, border: string, color: string): React.CSSProperties {
  return {
    fontFamily: FONT_INTER,
    fontSize: "var(--text-xs)",
    fontWeight: "var(--font-weight-medium)",
    color,
    backgroundColor: bg,
    border: `1px solid ${border}`,
    padding: "var(--spacing-xxs) var(--spacing-sm)",
    borderRadius: "var(--radius-full)",
    lineHeight: "var(--line-height-xs)",
    whiteSpace: "nowrap",
  };
}

/* ------------------------------------------------------------------ */
/*  Exposure Data Types                                                */
/* ------------------------------------------------------------------ */

type RiskLevel = "high" | "medium" | "emerging" | "low";
type Likelihood = "High" | "Medium" | "Low";

interface RadarCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
  plaintiffs?: number;
  estimatedExposure?: number;
  likelihood?: Likelihood;
}

interface ExposureRadar {
  id: string;
  label: string;
  riskLevel: RiskLevel;
  description: string;
  checks: RadarCheck[];
}

const RISK_STYLES: Record<RiskLevel, { bg: string; border: string; text: string; label: string }> = {
  high: {
    bg: "var(--status-error-bg)",
    border: "var(--status-error-border)",
    text: "var(--status-error-text)",
    label: "HIGH RISK",
  },
  medium: {
    bg: "var(--status-warning-bg)",
    border: "var(--status-warning-border)",
    text: "var(--status-warning-text)",
    label: "MEDIUM RISK",
  },
  emerging: {
    bg: "var(--status-pending-bg)",
    border: "var(--status-pending-border)",
    text: "var(--status-pending-text)",
    label: "EMERGING RISK",
  },
  low: {
    bg: "var(--status-success-bg)",
    border: "var(--status-success-border)",
    text: "var(--status-success-text)",
    label: "LOW RISK",
  },
};

/* ------------------------------------------------------------------ */
/*  Mock: All Exposure Radars                                          */
/* ------------------------------------------------------------------ */

const ALL_EXPOSURE_RADARS: ExposureRadar[] = [
  {
    id: "privacy",
    label: "PRIVACY",
    riskLevel: "high",
    description: "Privacy & data-handling compliance across online retail presence",
    checks: [
      { id: "c1", label: "CCPA Opt-Out Mechanism", passed: false, detail: "No visible opt-out link found on acme.com checkout flow", plaintiffs: 100000, estimatedExposure: 5000000, likelihood: "High" },
      { id: "c2", label: "CIPA (Pen-Register)", passed: false, detail: "Session replay scripts detected without consent disclosure", plaintiffs: 250000, estimatedExposure: 12500000, likelihood: "High" },
      { id: "c3", label: "VPPA Compliance", passed: true, detail: "No video streaming content identified" },
      { id: "c4", label: "Cookie Banner", passed: true, detail: "Cookie consent banner present on all pages" },
      { id: "c5", label: "Third-Party Data Sharing", passed: false, detail: "Analytics data shared with 7 third-party trackers", plaintiffs: 180000, estimatedExposure: 8200000, likelihood: "Medium" },
      { id: "c6", label: "Privacy Policy Updated", passed: true, detail: "Policy last updated Jan 15, 2026" },
    ],
  },
  {
    id: "employment",
    label: "ERISA",
    riskLevel: "high",
    description: "ERISA plan compliance and retirement benefits",
    checks: [
      { id: "e1", label: "ERISA Plan Compliance", passed: false, detail: "401(k) fee structure flagged as potentially excessive", plaintiffs: 15000, estimatedExposure: 34500000, likelihood: "High" },
      { id: "e2", label: "Fiduciary Duty", passed: false, detail: "Investment options may not meet prudent investor standard", plaintiffs: 12000, estimatedExposure: 28000000, likelihood: "High" },
      { id: "e3", label: "Fee Disclosure", passed: true, detail: "Fee disclosure documents provided to participants" },
      { id: "e4", label: "Plan Administration", passed: true, detail: "Plan administrator properly designated" },
    ],
  },
  {
    id: "consumer",
    label: "CONSUMER\nPROTECTION",
    riskLevel: "emerging",
    description: "Consumer protection and deceptive practices exposure",
    checks: [
      { id: "cp1", label: "Deceptive Pricing", passed: true, detail: "Pricing practices comply with FTC guidelines" },
      { id: "cp2", label: "Product Liability", passed: true, detail: "Product recall rate within industry norms" },
      { id: "cp3", label: "False Advertising", passed: false, detail: "Two advertising claims under NAD review", plaintiffs: 45000, estimatedExposure: 2800000, likelihood: "Medium" },
      { id: "cp4", label: "Return Policy Compliance", passed: true, detail: "Return policies meet state requirements" },
    ],
  },
  {
    id: "securities",
    label: "SECURITIES",
    riskLevel: "medium",
    description: "Securities litigation and shareholder action risk",
    checks: [
      { id: "s1", label: "SDA – Stockholder", passed: false, detail: "Board compensation under shareholder challenge", plaintiffs: 12000, estimatedExposure: 22000000, likelihood: "Medium" },
      { id: "s2", label: "Securities Fraud", passed: true, detail: "No material misstatement flags" },
      { id: "s3", label: "Insider Trading", passed: true, detail: "SEC Form 4 filings timely" },
      { id: "s4", label: "Proxy Statement Compliance", passed: true, detail: "Proxy filings meet all disclosure requirements" },
    ],
  },
  {
    id: "cyber",
    label: "CYBER\nLIABILITY",
    riskLevel: "high",
    description: "Cybersecurity posture and data breach risk assessment",
    checks: [
      { id: "cy1", label: "TOS Arbitration Clause", passed: false, detail: "Arbitration clause may not be enforceable in CA", plaintiffs: 320000, estimatedExposure: 15800000, likelihood: "High" },
      { id: "cy2", label: "Data Breach History", passed: false, detail: "2 reported breaches in past 5 years", plaintiffs: 450000, estimatedExposure: 28000000, likelihood: "High" },
      { id: "cy3", label: "Encryption Standards", passed: true, detail: "TLS 1.3 across all customer-facing endpoints" },
      { id: "cy4", label: "Incident Response Plan", passed: true, detail: "IR plan documented and tested annually" },
      { id: "cy5", label: "Sensitive Data Handling", passed: false, detail: "PCI compliance audit overdue by 4 months", plaintiffs: 200000, estimatedExposure: 9500000, likelihood: "Medium" },
    ],
  },
  {
    id: "antitrust",
    label: "ANTITRUST",
    riskLevel: "low",
    description: "Antitrust and competition law exposure",
    checks: [
      { id: "a1", label: "Price Fixing", passed: true, detail: "No DOJ inquiries" },
      { id: "a2", label: "Market Dominance", passed: true, detail: "Market share below concentration thresholds" },
      { id: "a3", label: "Vertical Restraints", passed: true, detail: "Distribution agreements reviewed and compliant" },
    ],
  },
  {
    id: "patent",
    label: "PATENT\nINFRINGEMENT",
    riskLevel: "low",
    description: "Intellectual property and patent infringement risk",
    checks: [
      { id: "p1", label: "Active Patent Disputes", passed: true, detail: "No pending patent litigation" },
      { id: "p2", label: "IP Portfolio Review", passed: true, detail: "Patent portfolio adequately maintained" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatPlaintiffs(n: number): string {
  return n.toLocaleString("en-US");
}

function formatExposure(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return `$${n}`;
}

const LIKELIHOOD_STYLES: Record<Likelihood, { bg: string; border: string; text: string }> = {
  High: { bg: "var(--status-error-bg)", border: "var(--status-error-border)", text: "var(--status-error-text)" },
  Medium: { bg: "var(--status-warning-bg)", border: "var(--status-warning-border)", text: "var(--status-warning-text)" },
  Low: { bg: "var(--status-success-bg)", border: "var(--status-success-border)", text: "var(--status-success-text)" },
};

/* ------------------------------------------------------------------ */
/*  Shared card style                                                  */
/* ------------------------------------------------------------------ */

const CARD_BASE: React.CSSProperties = {
  backgroundColor: "var(--bg-primary)",
  border: "1px solid var(--border-primary)",
  borderRadius: "var(--radius-darrow-xl)",
  transition: `border-color var(--transition-fast), box-shadow var(--transition-fast)`,
};

/* ------------------------------------------------------------------ */
/*  Section Label Helper                                               */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <span style={sectionLabelStyle()}>{children}</span>;
}

/* ------------------------------------------------------------------ */
/*  Aggregate Exposure Summary                                         */
/* ------------------------------------------------------------------ */

function AggregateSummary({ radar }: { radar: ExposureRadar }) {
  const failedChecks = radar.checks.filter((c) => !c.passed && c.plaintiffs != null);
  if (failedChecks.length === 0) return null;

  const totalPlaintiffs = failedChecks.reduce((sum, c) => sum + (c.plaintiffs || 0), 0);
  const totalExposure = failedChecks.reduce((sum, c) => sum + (c.estimatedExposure || 0), 0);
  const highCount = failedChecks.filter((c) => c.likelihood === "High").length;
  const mediumCount = failedChecks.filter((c) => c.likelihood === "Medium").length;
  const lowCount = failedChecks.filter((c) => c.likelihood === "Low").length;

  const kpiCard: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "var(--spacing-xs)",
    padding: "var(--spacing-xl)",
    borderRadius: "var(--radius-darrow-md)",
    border: "1px solid var(--border-primary)",
    backgroundColor: "var(--bg-primary)",
    boxShadow: "var(--shadow-xs)",
    transition: `box-shadow var(--transition-normal), border-color var(--transition-normal)`,
  };

  return (
    <motion.div
      className="grid"
      style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--spacing-lg)" }}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: 0.05 }}
    >
      {/* Total Plaintiffs */}
      <div style={kpiCard}>
        <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
          <Users size={12} style={{ color: "var(--fg-tertiary)", flexShrink: 0 }} />
          <SectionLabel>Total Potential Plaintiffs</SectionLabel>
        </div>
        <span style={{ ...textStyle("2xl", "semibold", "text-brand-secondary", "2xl"), letterSpacing: "-0.02em" }}>
          {formatPlaintiffs(totalPlaintiffs)}
        </span>
        <span style={textStyle("xs", "normal", "text-tertiary", "xs")}>
          Across {failedChecks.length} failed {failedChecks.length === 1 ? "test" : "tests"}
        </span>
      </div>

      {/* Total Exposure */}
      <div
        style={{
          ...kpiCard,
          backgroundColor: "var(--status-error-bg)",
          border: "1px solid var(--status-error-border)",
        }}
      >
        <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
          <DollarSign size={12} style={{ color: "var(--fg-error-primary)", flexShrink: 0 }} />
          <SectionLabel>Total Est. Exposure</SectionLabel>
        </div>
        <span style={{ ...textStyle("2xl", "semibold", "text-error-primary", "2xl"), letterSpacing: "-0.02em" }}>
          Est. {formatExposure(totalExposure)}
        </span>
        <span style={textStyle("xs", "normal", "text-tertiary", "xs")}>
          Combined across all flagged areas
        </span>
      </div>

      {/* Risk Breakdown */}
      <div style={kpiCard}>
        <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
          <AlertCircle size={12} style={{ color: "var(--fg-tertiary)", flexShrink: 0 }} />
          <SectionLabel>Risk Breakdown</SectionLabel>
        </div>
        <div className="flex items-center flex-wrap" style={{ gap: "var(--spacing-md)" }}>
          {highCount > 0 && (
            <span style={badgeStyle("var(--status-error-bg)", "var(--status-error-border)", "var(--status-error-text)")}>
              {highCount} High
            </span>
          )}
          {mediumCount > 0 && (
            <span style={badgeStyle("var(--status-warning-bg)", "var(--status-warning-border)", "var(--status-warning-text)")}>
              {mediumCount} Medium
            </span>
          )}
          {lowCount > 0 && (
            <span style={badgeStyle("var(--status-success-bg)", "var(--status-success-border)", "var(--status-success-text)")}>
              {lowCount} Low
            </span>
          )}
        </div>
        <span style={textStyle("xs", "normal", "text-tertiary", "xs")}>
          {failedChecks.length} of {radar.checks.length} tests failed
        </span>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Single Check Row                                                   */
/* ------------------------------------------------------------------ */

function CheckRow({
  check,
  index,
  isExpanded,
  onToggle,
  onNavigate,
}: {
  check: RadarCheck;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  onNavigate: (id: string) => void;
}) {
  const hasExposureData = !check.passed && check.plaintiffs != null;

  return (
    <motion.div
      className="flex flex-col"
      style={{
        backgroundColor: "var(--bg-primary)",
        border: `1px solid ${isExpanded ? "var(--border-brand)" : "var(--border-primary)"}`,
        borderRadius: "var(--radius-darrow-sm)",
        overflow: "hidden",
        transition: `border-color var(--transition-fast), box-shadow var(--transition-fast)`,
        boxShadow: isExpanded ? "var(--shadow-sm)" : "var(--shadow-xs)",
      }}
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: index * 0.04 }}
    >
      {/* Row header */}
      <div
        className="flex items-center"
        style={{
          padding: "var(--spacing-lg) var(--spacing-xl)",
          gap: "var(--spacing-lg)",
          cursor: hasExposureData ? "pointer" : "default",
        }}
        onClick={() => { if (hasExposureData) onToggle(); }}
        onKeyDown={(e) => { if (hasExposureData && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onToggle(); } }}
        role={hasExposureData ? "button" : undefined}
        tabIndex={hasExposureData ? 0 : undefined}
        aria-expanded={hasExposureData ? isExpanded : undefined}
        aria-label={hasExposureData ? `Expand details for ${check.label}` : undefined}
      >
        {check.passed ? (
          <CheckCircle2 size={16} style={{ color: "var(--fg-success-primary)", flexShrink: 0 }} />
        ) : (
          <XCircle size={16} style={{ color: "var(--fg-error-primary)", flexShrink: 0 }} />
        )}
        <div className="flex flex-col flex-1" style={{ gap: "var(--spacing-xxs)", minWidth: 0 }}>
          <span
            style={{
              ...textStyle("sm", "medium", "text-primary", "sm"),
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {check.label}
          </span>
          <span
            style={{
              ...textStyle("xs", "normal", "text-tertiary", "xs"),
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {check.detail}
          </span>
        </div>
      </div>

      {/* Expandable detail */}
      <AnimatePresence>
        {isExpanded && hasExposureData && (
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
                gridTemplateColumns: "1fr 1fr 1fr 1fr",
                gap: "var(--spacing-xl)",
                padding: "0 var(--spacing-xl) var(--spacing-xl)",
                borderTop: "1px solid var(--border-primary)",
                paddingTop: "var(--spacing-xl)",
              }}
            >
              {/* Potential Plaintiffs */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
                <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
                  <Users size={12} style={{ color: "var(--fg-tertiary)", flexShrink: 0 }} />
                  <SectionLabel>Potential Plaintiffs</SectionLabel>
                </div>
                <span style={textStyle("sm", "semibold", "text-primary", "sm")}>
                  {formatPlaintiffs(check.plaintiffs!)}
                </span>
              </div>

              {/* Estimated Exposure */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
                <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
                  <DollarSign size={12} style={{ color: "var(--fg-tertiary)", flexShrink: 0 }} />
                  <SectionLabel>Est. Exposure</SectionLabel>
                </div>
                <span style={textStyle("sm", "semibold", "text-error-primary", "sm")}>
                  Est. {formatExposure(check.estimatedExposure!)}
                </span>
              </div>

              {/* Likelihood */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
                <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
                  <TrendingUp size={12} style={{ color: "var(--fg-tertiary)", flexShrink: 0 }} />
                  <SectionLabel>Likelihood</SectionLabel>
                </div>
                <span
                  className="inline-flex items-center"
                  style={{
                    ...badgeStyle(
                      LIKELIHOOD_STYLES[check.likelihood!].bg,
                      LIKELIHOOD_STYLES[check.likelihood!].border,
                      LIKELIHOOD_STYLES[check.likelihood!].text,
                    ),
                    width: "fit-content",
                  }}
                >
                  {check.likelihood}
                </span>
              </div>

              {/* Read More */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
                <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
                  <ExternalLink size={12} style={{ color: "var(--fg-tertiary)", flexShrink: 0 }} />
                  <SectionLabel>Case Insight</SectionLabel>
                </div>
                <button
                  className="inline-flex items-center"
                  onClick={(e) => { e.stopPropagation(); onNavigate(check.id); }}
                  style={{
                    ...textStyle("xs", "medium", "text-brand-tertiary", "xs"),
                    gap: "var(--spacing-xs)",
                    backgroundColor: "transparent",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                    textDecoration: "none",
                    transition: `color var(--transition-fast)`,
                    outline: "none",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.textDecoration = "underline"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.textDecoration = "none"; }}
                  onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                  onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                  aria-label={`Read more about ${check.label} in Case Insight Report`}
                >
                  Read more <ArrowRight size={12} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Filtered Exposure Data Map                                         */
/* ------------------------------------------------------------------ */

function getRadarsForDomain(domain: LegalDomainId) {
  switch (domain) {
    case "privacy":
      return ALL_EXPOSURE_RADARS.filter(r => r.id === "privacy");
    case "finance":
      return ALL_EXPOSURE_RADARS.filter(r => r.id === "employment");
    case "consumer-protection":
      return ALL_EXPOSURE_RADARS.filter(r => r.id === "consumer");
    case "general":
    default:
      return ALL_EXPOSURE_RADARS;
  }
}

function FilteredExposureDataMap({ selectedDomain }: { selectedDomain: LegalDomainId }) {
  const EXPOSURE_RADARS = getRadarsForDomain(selectedDomain);
  // Initialize to the first radar immediately — no flash of null state
  const [expandedRadar, setExpandedRadar] = useState<string | null>(
    () => EXPOSURE_RADARS[0]?.id ?? null
  );
  const [expandedChecks, setExpandedChecks] = useState<Set<string>>(new Set());
  const navigate = useNavigate();

  const toggleCheck = useCallback((id: string) => {
    setExpandedChecks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const collapseAllChecks = useCallback(() => setExpandedChecks(new Set()), []);

  const handleRadarClick = useCallback((radarId: string, isExpanded: boolean) => {
    setExpandedRadar(isExpanded ? null : radarId);
    setExpandedChecks(new Set());
  }, []);

  const handleCheckNavigate = useCallback((checkId: string) => {
    navigate(`/case-insight/${checkId}`);
  }, [navigate]);

  return (
    <motion.div
      className="flex flex-col"
      style={{
        ...CARD_BASE,
        padding: "var(--spacing-3xl)",
        gap: "var(--spacing-xl)",
      }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      key={`exposure-map-${selectedDomain}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <span style={textStyle("base", "semibold", "text-primary", "md")}>
          Exposure Data Map
        </span>
        <span style={textStyle("xs", "medium", "text-quaternary", "xs")}>
          {EXPOSURE_RADARS.length} radar{EXPOSURE_RADARS.length !== 1 ? "s" : ""} scanned
        </span>
      </div>

      {/* Radar cards grid */}
      <div className="flex flex-wrap" style={{ gap: "var(--spacing-lg)" }}>
        {EXPOSURE_RADARS.map((radar, i) => {
          const style = RISK_STYLES[radar.riskLevel];
          const isExpanded = expandedRadar === radar.id;
          const failedCount = radar.checks.filter((c) => !c.passed).length;

          return (
            <motion.button
              key={radar.id}
              onClick={() => handleRadarClick(radar.id, isExpanded)}
              className="flex flex-col items-center justify-center"
              style={{
                minWidth: "120px",
                minHeight: "72px",
                padding: "var(--spacing-xl) var(--spacing-2xl)",
                backgroundColor: isExpanded ? "var(--bg-brand-primary)" : style.bg,
                border: isExpanded
                  ? "2px solid var(--border-brand-alt)"
                  : `1.5px solid ${style.border}`,
                borderRadius: "var(--radius-darrow-md)",
                cursor: "pointer",
                position: "relative",
                transition: `all var(--transition-fast)`,
                gap: "var(--spacing-xs)",
                outline: "none",
                boxShadow: isExpanded ? "var(--shadow-sm)" : "none",
              }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, delay: 0.05 * i }}
              whileHover={{
                scale: 1.03,
                boxShadow: "var(--shadow-sm)",
              }}
              whileFocus={{
                boxShadow: "var(--focus-ring)",
              }}
              aria-pressed={isExpanded}
              aria-label={`${radar.label.replace("\n", " ")} radar — ${style.label} — ${failedCount} failed`}
            >
              {failedCount > 0 && (
                <div
                  className="flex items-center justify-center"
                  style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-6px",
                    width: "18px",
                    height: "18px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: style.text,
                    zIndex: 1,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_INTER,
                      fontSize: "var(--text-tiny)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: "var(--text-white)",
                      lineHeight: 1,
                    }}
                  >
                    {failedCount}
                  </span>
                </div>
              )}
              <span
                style={{
                  fontFamily: FONT_INTER,
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: isExpanded ? "var(--text-brand-secondary)" : style.text,
                  textTransform: "uppercase",
                  textAlign: "center",
                  lineHeight: "var(--line-height-xs)",
                  whiteSpace: "pre-line",
                }}
              >
                {radar.label}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center" style={{ gap: "var(--spacing-xl)" }}>
        {(["high", "medium", "emerging", "low"] as RiskLevel[]).map((level) => (
          <div key={level} className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                backgroundColor: RISK_STYLES[level].bg,
                border: `1px solid ${RISK_STYLES[level].border}`,
                borderRadius: "var(--radius-xxs)",
                flexShrink: 0,
              }}
            />
            <SectionLabel>{RISK_STYLES[level].label}</SectionLabel>
          </div>
        ))}
      </div>

      {/* Expanded Radar Detail */}
      <AnimatePresence>
        {expandedRadar && (() => {
          const radar = EXPOSURE_RADARS.find((r) => r.id === expandedRadar);
          if (!radar) return null;
          const style = RISK_STYLES[radar.riskLevel];
          const expandedInRadar = radar.checks.filter(
            (c) => !c.passed && c.plaintiffs != null && expandedChecks.has(c.id),
          );

          return (
            <motion.div
              key={expandedRadar}
              className="flex flex-col"
              style={{
                padding: "var(--spacing-xl)",
                backgroundColor: "var(--bg-secondary)",
                border: "1px solid var(--border-primary)",
                borderRadius: "var(--radius-darrow-md)",
                gap: "var(--spacing-xl)",
              }}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Radar header */}
              <div className="flex items-center justify-between" style={{ gap: "var(--spacing-xl)" }}>
                <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
                  <span style={textStyle("sm", "semibold", "text-primary", "sm")}>
                    {radar.label.replace("\n", " ")} Radar
                  </span>
                  <span style={badgeStyle(style.bg, style.border, style.text)}>
                    {style.label}
                  </span>
                </div>
                <span
                  style={{
                    ...textStyle("xs", "medium", "text-tertiary", "xs"),
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    minWidth: 0,
                  }}
                >
                  {radar.description}
                </span>
              </div>

              {/* Aggregate Exposure Summary */}
              <AggregateSummary radar={radar} />

              {/* Collapse All + Checks header */}
              <div className="flex items-center justify-between">
                <SectionLabel>Test Results</SectionLabel>
                <AnimatePresence>
                  {expandedInRadar.length >= 2 && (
                    <motion.button
                      className="inline-flex items-center"
                      onClick={collapseAllChecks}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        ...textStyle("xs", "medium", "text-brand-tertiary", "xs"),
                        gap: "var(--spacing-xs)",
                        backgroundColor: "transparent",
                        border: "none",
                        cursor: "pointer",
                        padding: "var(--spacing-xxs) var(--spacing-sm)",
                        borderRadius: "var(--radius-darrow-sm)",
                        transition: `background-color var(--transition-fast)`,
                        outline: "none",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--bg-brand-primary)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
                      onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                      onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                      aria-label="Collapse all expanded test details"
                    >
                      <ChevronsUp size={12} />
                      Collapse All
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              {/* Checks list */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
                {radar.checks.map((check, ci) => (
                  <CheckRow
                    key={check.id}
                    check={check}
                    index={ci}
                    isExpanded={expandedChecks.has(check.id)}
                    onToggle={() => toggleCheck(check.id)}
                    onNavigate={handleCheckNavigate}
                  />
                ))}
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Future Tab Component                                          */
/* ------------------------------------------------------------------ */

export function FutureTab({ selectedDomain }: { selectedDomain: LegalDomainId }) {
  return (
    <motion.div
      className="flex flex-col"
      style={{ gap: "var(--spacing-3xl)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <FilteredExposureDataMap key={`exposure-map-${selectedDomain}`} selectedDomain={selectedDomain} />
    </motion.div>
  );
}
