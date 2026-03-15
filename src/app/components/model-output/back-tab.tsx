/* ------------------------------------------------------------------ */
/*  Back Tab — Company Loss History with Sub-tabs                      */
/*                                                                      */
/*  Sub-tabs:                                                           */
/*  - Company Level: All loss history content                          */
/*  - Peer Comparative: Peer comparison data                           */
/* ------------------------------------------------------------------ */

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ResponsiveLine } from "@nivo/line";
import { ResponsivePie } from "@nivo/pie";
import { ResponsiveBar } from "@nivo/bar";
import { ExternalLink } from "lucide-react";
import { PeerComparison } from "./peer-comparison";
import type { LegalDomainId, EntityId } from "../../pages/model-output";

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
/*  Shared card style                                                  */
/* ------------------------------------------------------------------ */

const CARD_BASE: React.CSSProperties = {
  backgroundColor: "var(--bg-primary)",
  border: "1px solid var(--border-primary)",
  borderRadius: "var(--radius-darrow-xl)",
  boxShadow: "var(--shadow-xs)",
  transition: `border-color var(--transition-fast), box-shadow var(--transition-fast)`,
};

/* ------------------------------------------------------------------ */
/*  Mock: Loss History Data                                            */
/* ------------------------------------------------------------------ */

const YEARS = ["2019", "2020", "2021", "2022", "2023", "2024", "2025"];

/* Per-entity case volume data */
const ENTITY_VOLUME: Record<string, { label: string; shortLabel: string; color: string; data: number[] }> = {
  "parent-1": { label: "Acme Global Holdings", shortLabel: "Global",      color: "var(--chart-2)", data: [3, 2, 3, 2, 2, 2, 1] },
  "named-1":  { label: "Acme Corporation",     shortLabel: "Corporation", color: "var(--chart-3)", data: [2, 1, 3, 1, 2, 2, 1] },
  "sub-1":    { label: "Acme Manufacturing",   shortLabel: "Manufacturing",color: "var(--chart-4)", data: [2, 2, 3, 2, 2, 2, 2] },
  "sub-2":    { label: "Acme Materials",        shortLabel: "Materials",   color: "var(--chart-5)", data: [1, 1, 2, 1, 2, 1, 1] },
  "sub-4":    { label: "Acme Logistics",        shortLabel: "Logistics",   color: "var(--chart-6)", data: [1, 1, 1, 1, 1, 1, 1] },
  "sub-5":    { label: "Acme Tech Solutions",   shortLabel: "Tech",        color: "var(--chart-7)", data: [2, 1, 1, 1, 1, 1, 1] },
  "sub-6":    { label: "Acme Retail",           shortLabel: "Retail",      color: "var(--chart-8)", data: [1, 1, 1, 0, 1, 1, 0] },
};

const TOTAL_LABEL = "Total (All Entities)";
const TOTAL_COLOR = "var(--chart-1)";

/* Compute aggregated total per year */
const TOTAL_DATA = YEARS.map((_, yi) =>
  Object.values(ENTITY_VOLUME).reduce((sum, e) => sum + e.data[yi], 0)
);

/* ------------------------------------------------------------------ */
/*  Multi-series Legal Volume Chart                                    */
/* ------------------------------------------------------------------ */

const NIVO_CHART_THEME = {
  axis: {
    ticks: {
      text: {
        fontFamily: "var(--font-family-base)",
        fontSize: 11,
        fill: "var(--text-tertiary)",
      },
    },
  },
  grid: {
    line: {
      stroke: "var(--border-primary)",
      strokeDasharray: "3 3",
    },
  },
  tooltip: {
    container: {
      background: "var(--bg-primary)",
      border: "1px solid var(--border-primary)",
      borderRadius: "var(--radius-darrow-md)",
      padding: "var(--spacing-md) var(--spacing-lg)",
      boxShadow: "var(--shadow-sm)",
      fontFamily: "var(--font-family-base)",
      fontSize: "var(--text-xs)",
      color: "var(--text-primary)",
    },
  },
};

type EntitySeriesId = keyof typeof ENTITY_VOLUME | "__total__";

function LegalVolumeChart({ selectedEntity }: { selectedEntity: EntityId }) {
  /* When aggregated: all series visible by default. When a specific entity
     is selected from the outer filter, show only that entity + total. */
  const isAggregated = selectedEntity === "aggregated";

  const defaultVisible = (): Set<EntitySeriesId> => {
    if (isAggregated) {
      const s = new Set<EntitySeriesId>(["__total__"]);
      Object.keys(ENTITY_VOLUME).forEach(k => s.add(k as EntitySeriesId));
      return s;
    }
    return new Set<EntitySeriesId>(["__total__", selectedEntity as EntitySeriesId]);
  };

  const [visible, setVisible] = useState<Set<EntitySeriesId>>(defaultVisible);

  // Reset when outer filter changes
  const [prevEntity, setPrevEntity] = useState(selectedEntity);
  if (prevEntity !== selectedEntity) {
    setPrevEntity(selectedEntity);
    setVisible(defaultVisible());
  }

  const toggle = (id: EntitySeriesId) => {
    setVisible(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size > 1) next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  /* Build nivo data array — total first (drawn on top) */
  const nivoData = [
    ...(visible.has("__total__")
      ? [{
          id: TOTAL_LABEL,
          color: TOTAL_COLOR,
          data: YEARS.map((y, i) => ({ x: y, y: TOTAL_DATA[i] })),
        }]
      : []),
    ...Object.entries(ENTITY_VOLUME)
      .filter(([key]) => {
        if (!isAggregated && key !== selectedEntity) return false;
        return visible.has(key as EntitySeriesId);
      })
      .map(([key, entity]) => ({
        id: entity.label,
        color: entity.color,
        data: YEARS.map((y, i) => ({ x: y, y: entity.data[i] })),
      })),
  ];

  const colorMap: Record<string, string> = {
    [TOTAL_LABEL]: TOTAL_COLOR,
    ...Object.fromEntries(Object.values(ENTITY_VOLUME).map(e => [e.label, e.color])),
  };

  /* Legend entries to show */
  const legendEntries: { id: EntitySeriesId; label: string; shortLabel: string; color: string }[] = [
    { id: "__total__", label: TOTAL_LABEL, shortLabel: "Total", color: TOTAL_COLOR },
    ...Object.entries(ENTITY_VOLUME)
      .filter(([key]) => isAggregated || key === selectedEntity)
      .map(([key, entity]) => ({
        id: key as EntitySeriesId,
        label: entity.label,
        shortLabel: entity.shortLabel,
        color: entity.color,
      })),
  ];

  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
      {/* Toggleable legend chips */}
      <div className="flex flex-wrap items-center" style={{ gap: "var(--spacing-sm)" }}>
        {legendEntries.map(entry => {
          const isOn = visible.has(entry.id);
          const isTotal = entry.id === "__total__";
          return (
            <button
              key={entry.id}
              onClick={() => toggle(entry.id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "var(--spacing-xs)",
                padding: "var(--spacing-xxs) var(--spacing-sm)",
                borderRadius: "var(--radius-full)",
                border: `1px solid ${isOn ? entry.color : "var(--border-secondary)"}`,
                backgroundColor: isOn ? "var(--bg-primary-alt)" : "transparent",
                cursor: "pointer",
                opacity: isOn ? 1 : 0.4,
                transition: `opacity var(--transition-fast), border-color var(--transition-fast), background-color var(--transition-fast)`,
                outline: "none",
              }}
              onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
              onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
              aria-pressed={isOn}
              aria-label={`${isOn ? "Hide" : "Show"} ${entry.label}`}
            >
              {/* Color swatch */}
              <span
                style={{
                  display: "inline-block",
                  width: isTotal ? "20px" : "8px",
                  height: isTotal ? "3px" : "8px",
                  borderRadius: isTotal ? "2px" : "var(--radius-full)",
                  backgroundColor: entry.color,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-tiny)",
                  fontWeight: isTotal ? "var(--font-weight-semibold)" : "var(--font-weight-medium)",
                  color: isOn ? "var(--text-secondary)" : "var(--text-quaternary)",
                  lineHeight: "var(--line-height-tiny)",
                  whiteSpace: "nowrap",
                }}
              >
                {isTotal ? "Total" : entry.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Chart */}
      <div style={{ width: "100%", height: 220 }}>
        <ResponsiveLine
          data={nivoData}
          margin={{ top: 10, right: 20, bottom: 40, left: 40 }}
          xScale={{ type: "point" }}
          yScale={{ type: "linear", min: 0, max: "auto" }}
          curve="monotoneX"
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 0,
            tickPadding: 10,
            tickRotation: 0,
          }}
          axisLeft={{
            tickSize: 0,
            tickPadding: 10,
            tickRotation: 0,
            tickValues: 4,
          }}
          enableGridX={false}
          enableGridY={true}
          gridYValues={4}
          colors={(series) => colorMap[series.id as string] ?? "var(--chart-1)"}
          lineWidth={(series) => series.id === TOTAL_LABEL ? 3 : 1.5}
          pointSize={(series) => series.id === TOTAL_LABEL ? 7 : 5}
          pointColor={{ from: "color" }}
          pointBorderWidth={2}
          pointBorderColor={{ from: "color", modifiers: [["brighter", 0.4]] }}
          enableArea={(series) => series.id === TOTAL_LABEL}
          areaOpacity={0.08}
          useMesh={true}
          enableSlices="x"
          sliceTooltip={({ slice }) => (
            <div
              style={{
                background: "var(--bg-primary)",
                border: "1px solid var(--border-primary)",
                borderRadius: "var(--radius-darrow-md)",
                padding: "var(--spacing-md) var(--spacing-lg)",
                boxShadow: "var(--shadow-sm)",
                display: "flex",
                flexDirection: "column",
                gap: "var(--spacing-xs)",
                minWidth: "140px",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-tiny)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-quaternary)",
                  letterSpacing: "var(--letter-spacing-wide)",
                  textTransform: "uppercase",
                }}
              >
                {slice.points[0]?.data.x as string}
              </span>
              {slice.points.map((p) => (
                <div key={p.id} className="flex items-center justify-between" style={{ gap: "var(--spacing-lg)" }}>
                  <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
                    <span
                      style={{
                        display: "inline-block",
                        width: "8px",
                        height: "8px",
                        borderRadius: "var(--radius-full)",
                        backgroundColor: p.seriesColor,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-xs)",
                        fontWeight: String(p.seriesId) === TOTAL_LABEL ? "var(--font-weight-semibold)" : "var(--font-weight-normal)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {String(p.seriesId) === TOTAL_LABEL ? "Total" : String(p.seriesId)}
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: "var(--text-primary)",
                    }}
                  >
                    {String(p.data.y)}
                  </span>
                </div>
              ))}
            </div>
          )}
          theme={NIVO_CHART_THEME}
        />
      </div>
    </div>
  );
}

const LOSS_HISTORY_LAWSUITS = [
  { id: "case-001", name: "Anderson v. Acme Corp", type: "Class Action", causeOfAction: "ERISA", jurisdiction: "Federal", year: "2023", status: "Pending", estimatedCost: "$34.5M", source: "https://www.courtlistener.com/case-001" },
  { id: "case-002", name: "Baker Class Action", type: "Class Action", causeOfAction: "FLSA Overtime", jurisdiction: "Federal", year: "2022", status: "Settled", estimatedCost: "$8.2M", source: "https://www.courtlistener.com/case-002" },
  { id: "case-003", name: "Chen v. Acme Manufacturing", type: "Contractual Lawsuit", causeOfAction: "ADA Violation", jurisdiction: "California", year: "2024", status: "Pending", estimatedCost: "$2.1M", source: "https://www.courtlistener.com/case-003" },
  { id: "case-004", name: "Davis Collective Action", type: "Class Action", causeOfAction: "Wage & Hour", jurisdiction: "New York", year: "2021", status: "Settled", estimatedCost: "$5.7M", source: "https://www.courtlistener.com/case-004" },
  { id: "case-005", name: "Edwards v. Acme Logistics", type: "Contractual Lawsuit", causeOfAction: "FMLA Retaliation", jurisdiction: "Federal", year: "2023", status: "Dismissed", estimatedCost: "$1.3M", source: "https://www.courtlistener.com/case-005" },
  { id: "case-006", name: "FDA Inspection Findings", type: "Regulatory Investigation", causeOfAction: "Regulatory Action", jurisdiction: "Federal", year: "2024", status: "Ongoing", estimatedCost: "$3.8M", source: "https://www.fda.gov/case-006" },
  { id: "case-007", name: "Garcia Discrimination Suit", type: "Contractual Lawsuit", causeOfAction: "Title VII", jurisdiction: "Texas", year: "2022", status: "Settled", estimatedCost: "$4.2M", source: "https://www.courtlistener.com/case-007" },
  { id: "case-008", name: "Harris Privacy Class Action", type: "Class Action", causeOfAction: "CCPA", jurisdiction: "California", year: "2023", status: "Pending", estimatedCost: "$12.5M", source: "https://www.courtlistener.com/case-008" },
  { id: "case-009", name: "EEOC Investigation", type: "Regulatory Investigation", causeOfAction: "Regulatory Action", jurisdiction: "Federal", year: "2021", status: "Settled", estimatedCost: "$2.9M", source: "https://www.eeoc.gov/case-009" },
  { id: "case-010", name: "Johnson Securities Lawsuit", type: "Class Action", causeOfAction: "Securities Fraud", jurisdiction: "Federal", year: "2020", status: "Settled", estimatedCost: "$18.4M", source: "https://www.sec.gov/case-010" },
];

const CASE_DETAILS: Record<string, {
  factPattern: string;
  legalTheory: string[];
  severityDrivers: { label: string; value: string }[];
  underwritingActions: { type: "ASK BROKER" | "RECOMMEND"; text: string }[];
  projectedSeverity: string;
}> = {
  "case-001": {
    projectedSeverity: "$25M - $45M",
    factPattern: "Anderson filed a class action alleging ERISA fiduciary breaches related to the company's 401(k) plan. Plaintiffs claim the plan included high-fee investment options, failed to monitor performance, and made improper revenue-sharing arrangements with service providers, resulting in excessive administrative costs passed to participants.",
    legalTheory: [
      "Violation of ERISA § 404(a) — breach of fiduciary duty of prudence",
      "Violation of ERISA § 405(a) — failure to monitor fiduciaries",
      "Prohibited transactions under ERISA § 406 — revenue sharing with service providers",
      "Failure to act solely in the interest of plan participants",
    ],
    severityDrivers: [
      { label: "Class Size:", value: "~15,000 plan participants" },
      { label: "Plan Assets:", value: "$850M under management" },
      { label: "Duration of Practice:", value: "6 years" },
      { label: "Excess Fees:", value: "Est. $34.5M in damages" },
    ],
    underwritingActions: [
      { type: "ASK BROKER", text: "Has the company engaged an independent fiduciary to review plan investments?" },
      { type: "ASK BROKER", text: "What changes have been made to fee structures and investment menu?" },
      { type: "RECOMMEND", text: "Require D&O carrier confirmation of ERISA coverage and retentions" },
      { type: "RECOMMEND", text: "Request quarterly investment committee meeting minutes demonstrating oversight" },
    ],
  },
  "case-002": {
    projectedSeverity: "$6M - $10M",
    factPattern: "Plaintiffs allege that warehouse employees were not compensated for time spent in mandatory security screenings at shift end, donning and doffing protective equipment, and waiting in lines to clock out. The alleged unpaid time ranged from 15-30 minutes per shift across 3 distribution centers over a 4-year period.",
    legalTheory: [
      "Violation of Fair Labor Standards Act (FLSA) — failure to pay for compensable work time",
      "Violation of state wage and hour laws in CA, TX, and FL",
      "Breach of employment contract — implied obligation to pay for all work performed",
      "Unjust enrichment — company benefited from unpaid labor",
    ],
    severityDrivers: [
      { label: "Class Size:", value: "~2,400 employees" },
      { label: "Avg Unpaid Time:", value: "22 minutes/day" },
      { label: "Duration of Practice:", value: "4 years" },
      { label: "Estimated Back Pay:", value: "$8.2M + penalties" },
    ],
    underwritingActions: [
      { type: "ASK BROKER", text: "Has the company revised timekeeping policies to capture all compensable work activities?" },
      { type: "ASK BROKER", text: "Were wage and hour audits conducted at other facilities?" },
      { type: "RECOMMEND", text: "Require EPL carrier to confirm FLSA coverage and sub-limits" },
      { type: "RECOMMEND", text: "Request attestation that security screening time is now included in paid hours" },
    ],
  },
  "case-008": {
    projectedSeverity: "$10M - $25M",
    factPattern: "TechCorp deployed session-replay software on its e-commerce platform that captured user keystrokes, mouse movements, and form data without explicit consent. The software recorded partial credit card numbers and personal health information entered by users during checkout, potentially violating the California Invasion of Privacy Act (CIPA) Pen-Register provisions.",
    legalTheory: [
      "Violation of CIPA § 631(a) — unauthorized wiretapping of electronic communications",
      "Violation of CIPA § 632.7 — recording confidential communications without consent",
      "Breach of implied contract — privacy policy did not disclose session recording",
      "Violation of California Consumer Privacy Act (CCPA) — inadequate data collection notice",
    ],
    severityDrivers: [
      { label: "Class Size:", value: "~100,000 users" },
      { label: "Statutory Damages:", value: "$5,000 per violation" },
      { label: "Duration of Practice:", value: "18 months" },
      { label: "Data Sensitivity:", value: "PII + Financial Data" },
    ],
    underwritingActions: [
      { type: "ASK BROKER", text: "What remediation steps have been implemented to disable session-replay recording of sensitive fields?" },
      { type: "ASK BROKER", text: "Has the company conducted a third-party privacy audit of all tracking technologies?" },
      { type: "RECOMMEND", text: "Deploy $1M Class-Action Sub-limit with 20% co-insurance for cyber-privacy exposure" },
      { type: "RECOMMEND", text: "Require quarterly vendor due diligence reports for all third-party tracking tools" },
    ],
  },
};

const PROCEDURAL_NATURE = [
  { name: "Federal", value: 58.1, color: "var(--chart-1)", id: "proc-federal" },
  { name: "State", value: 31.4, color: "var(--chart-2)", id: "proc-state" },
  { name: "Regulatory", value: 10.5, color: "var(--chart-4)", id: "proc-regulatory" },
];

const LEGAL_DOMAIN = [
  { name: "Employment & Labor", value: 34.2, color: "var(--chart-1)", id: "domain-employment" },
  { name: "Consumer Protection", value: 22.8, color: "var(--chart-2)", id: "domain-consumer" },
  { name: "Privacy & Data", value: 17.1, color: "var(--chart-3)", id: "domain-privacy" },
  { name: "Securities", value: 14.3, color: "var(--chart-4)", id: "domain-securities" },
  { name: "Other", value: 11.6, color: "var(--chart-5)", id: "domain-other" },
];

const FINANCIAL_BY_DOMAIN = [
  { id: "fin-employment", domain: "Employment & Labor", amount: 28.6 },
  { id: "fin-privacy", domain: "Privacy & Data", amount: 24.3 },
  { id: "fin-consumer", domain: "Consumer Protection", amount: 18.7 },
  { id: "fin-securities", domain: "Securities", amount: 12.1 },
  { id: "fin-other", domain: "Other", amount: 7.4 },
];

const PLAINTIFF_TYPES = [
  { type: "Individuals", pct: "42.0%" },
  { type: "Regulatory / Administrative Agencies", pct: "28.6%" },
  { type: "Business Entities", pct: "16.2%" },
  { type: "Government Entities", pct: "8.4%" },
  { type: "Mixed (Business acting for individuals)", pct: "4.8%" },
];

const PENDING_CASES = [
  { name: "ERISA Benefits Class Action", jurisdiction: "Federal", cause: "ERISA", filingDate: "Mar 12, 2024" },
  { name: "CCPA Consumer Privacy", jurisdiction: "California", cause: "CCPA", filingDate: "Jul 8, 2024" },
  { name: "Wage & Hour Collective", jurisdiction: "New York", cause: "FLSA", filingDate: "Sep 22, 2024" },
  { name: "Shareholder Derivative Suit", jurisdiction: "Delaware", cause: "SDA – Stockholder", filingDate: "Nov 3, 2025" },
];

const REGULATORY_FINES = [
  { agency: "FTC", reason: "Deceptive advertising practices", amount: "$2.1M", year: "2023" },
  { agency: "OSHA", reason: "Workplace safety violations — distribution center", amount: "$850K", year: "2021" },
  { agency: "California AG", reason: "CCPA compliance failure", amount: "$1.8M", year: "2024" },
];

/* ------------------------------------------------------------------ */
/*  Section Label Helper                                               */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <span style={sectionLabelStyle()}>{children}</span>;
}

/* ------------------------------------------------------------------ */
/*  Pie Chart Card — Figma-spec layout                                 */
/*  [Card] > Title + [Donut 90px | Legend rows]                       */
/* ------------------------------------------------------------------ */

interface PieChartDatum {
  name: string;
  value: number;
  color: string;
  id?: string;
}

const PIE_TOOLTIP_THEME = {
  tooltip: {
    container: {
      background: "var(--bg-primary)",
      border: "1px solid var(--border-primary)",
      borderRadius: "8px",
      padding: "8px 12px",
      boxShadow: "var(--shadow-sm)",
      fontFamily: "var(--font-family-base)",
      fontSize: "var(--text-xs)",
      color: "var(--text-primary)",
    },
  },
};

function PieChartCard({ title, data }: { title: string; data: PieChartDatum[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        padding: "24px",
        gap: "16px",
        backgroundColor: "#FDFDFC",
        border: "1px solid #D7D3D0",
        borderRadius: "12px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04)",
      }}
    >
      {/* Title */}
      <span
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "14px",
          fontWeight: "var(--font-weight-semibold)",
          lineHeight: "20px",
          color: "var(--text-primary)",
        }}
      >
        {title}
      </span>

      {/* Donut + Legend row */}
      <div className="flex items-center" style={{ gap: "20px" }}>
        {/* Donut — 90×90px, no labels */}
        <div style={{ width: "90px", height: "90px", flexShrink: 0 }}>
          <ResponsivePie
            data={data.map(d => ({ id: d.name, label: d.name, value: d.value, color: d.color }))}
            margin={{ top: 4, right: 4, bottom: 4, left: 4 }}
            innerRadius={0.58}
            padAngle={1.5}
            cornerRadius={2}
            activeOuterRadiusOffset={4}
            colors={{ datum: "data.color" }}
            borderWidth={0}
            enableArcLabels={false}
            enableArcLinkLabels={false}
            theme={PIE_TOOLTIP_THEME}
          />
        </div>

        {/* Legend */}
        <div className="flex flex-col" style={{ gap: "6px", flex: 1, minWidth: 0 }}>
          {data.map(d => (
            <div
              key={d.id ?? d.name}
              className="flex items-center"
              style={{ gap: "8px" }}
            >
              {/* Color dot */}
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "2px",
                  backgroundColor: d.color,
                  border: "0.5px solid rgba(0,0,0,0.10)",
                  flexShrink: 0,
                  marginTop: "1px",
                }}
              />
              {/* Label — grows to fill */}
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: 500,
                  color: "#535862",
                  lineHeight: "18px",
                  flex: 1,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  minWidth: 0,
                }}
              >
                {d.name}
              </span>
              {/* Value — right-aligned, semibold */}
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "#252B37",
                  lineHeight: "18px",
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                }}
              >
                {d.value.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Loss History KPI Cards                                             */
/* ------------------------------------------------------------------ */

function LossKpiCards() {
  const [showDrawer, setShowDrawer] = useState(false);
  const [selectedCase, setSelectedCase] = useState<string | null>(null);
  
  const cards = [
    { label: "Total Matters", value: "71", sub: "(Federal & State Cases, Regulatory Actions)" },
    { label: "Avg Cost / Year", value: "$18.2M", sub: "(Across the past 5 years)" },
    { label: "Peak Single Exposure", value: "$34.5M", sub: "(ERISA Class Action — Pending)" },
  ];

  // Helper function to get status badge styling
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return badgeStyle("var(--status-pending-bg)", "var(--status-pending-border)", "var(--status-pending-text)");
      case "Settled":
        return badgeStyle("var(--status-success-bg)", "var(--status-success-border)", "var(--status-success-text)");
      case "Dismissed":
        return badgeStyle("var(--status-neutral-bg)", "var(--status-neutral-border)", "var(--status-neutral-text)");
      case "Ongoing":
        return badgeStyle("var(--status-warning-bg)", "var(--status-warning-border)", "var(--status-warning-text)");
      default:
        return badgeStyle("var(--status-neutral-bg)", "var(--status-neutral-border)", "var(--status-neutral-text)");
    }
  };

  const handleRowClick = (caseId: string) => {
    if (CASE_DETAILS[caseId]) {
      setSelectedCase(caseId);
    }
  };

  const selectedLawsuit = selectedCase ? LOSS_HISTORY_LAWSUITS.find(l => l.id === selectedCase) : null;
  const selectedDetails = selectedCase ? CASE_DETAILS[selectedCase] : null;

  return (
    <>
      <motion.div
        onClick={() => setShowDrawer(true)}
        className="flex flex-col"
        style={{
          border: "2px solid var(--border-secondary)",
          borderRadius: "var(--radius-darrow-xl)",
          padding: "var(--spacing-2xl)",
          cursor: "pointer",
          transition: `border-color var(--transition-fast), box-shadow var(--transition-fast)`,
          backgroundColor: "var(--bg-primary)",
        }}
        whileHover={{
          borderColor: "var(--border-brand)",
          boxShadow: "var(--shadow-sm)",
        }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        role="button"
        aria-label="Show detailed lawsuits table"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setShowDrawer(true);
          }
        }}
      >
        <div
          className="grid grid-cols-3"
          style={{ gap: "var(--spacing-xl)" }}
        >
          {cards.map((c, i) => (
            <div
              key={c.label}
              className="flex flex-col items-center"
              style={{
                padding: "var(--spacing-2xl)",
                backgroundColor: "var(--bg-brand-primary)",
                borderRadius: "var(--radius-darrow-md)",
                gap: "var(--spacing-xs)",
              }}
            >
              <span
                style={{
                  ...sectionLabelStyle(),
                  color: "var(--text-brand-tertiary)",
                }}
              >
                {c.label}
              </span>
              <span style={textStyle("xl", "semibold", "text-brand-secondary", "xl")}>
                {c.value}
              </span>
              <span
                style={{
                  ...textStyle("xs", "normal", "text-tertiary", "xs"),
                  textAlign: "center",
                }}
              >
                {c.sub}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Bottom Drawer */}
      <AnimatePresence>
        {showDrawer && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setShowDrawer(false)}
              style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.4)",
                zIndex: 999,
                cursor: "pointer",
              }}
              aria-label="Close drawer"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              style={{
                position: "fixed",
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: "var(--bg-primary)",
                borderTopLeftRadius: "var(--radius-darrow-2xl)",
                borderTopRightRadius: "var(--radius-darrow-2xl)",
                boxShadow: "var(--shadow-2xl)",
                zIndex: 1000,
                maxHeight: "80vh",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Drawer Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "var(--spacing-3xl) var(--spacing-4xl)",
                  borderBottom: "1px solid var(--border-primary)",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-xs)" }}>
                  <span style={textStyle("lg", "semibold", "text-primary", "lg")}>
                    Prior Legal Matters
                  </span>
                  <span style={textStyle("sm", "normal", "text-tertiary", "sm")}>
                    {LOSS_HISTORY_LAWSUITS.length} matters across all jurisdictions and legal domains
                  </span>
                </div>
                <button
                  onClick={() => setShowDrawer(false)}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "var(--radius-darrow-md)",
                    border: "1px solid var(--border-secondary)",
                    backgroundColor: "var(--bg-primary)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: `all var(--transition-fast)`,
                    outline: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-brand)";
                    e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-secondary)";
                    e.currentTarget.style.backgroundColor = "var(--bg-primary)";
                  }}
                  onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                  onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                  aria-label="Close drawer"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    style={{ color: "var(--fg-tertiary)" }}
                  >
                    <path
                      d="M12 4L4 12M4 4L12 12"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* Drawer Content */}
              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "var(--spacing-3xl) var(--spacing-4xl)",
                }}
              >
                <div
                  style={{
                    borderRadius: "var(--radius-darrow-md)",
                    border: "1px solid var(--border-primary)",
                    overflow: "hidden",
                  }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead style={{ position: "sticky", top: 0, zIndex: 1 }}>
                      <tr style={{ backgroundColor: "var(--bg-primary-alt)" }}>
                        {["Matter Name", "Type", "Cause of Action", "Jurisdiction", "Year", "Status", "Est. Cost", "Source"].map((h) => (
                          <th
                            key={h}
                            style={{
                              ...textStyle("xs", "semibold", "text-quaternary", "xs"),
                              textAlign: "left",
                              padding: "var(--spacing-lg) var(--spacing-xl)",
                              borderBottom: "1px solid var(--border-secondary)",
                              whiteSpace: "nowrap",
                              letterSpacing: "0.04em",
                              textTransform: "uppercase",
                            }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {LOSS_HISTORY_LAWSUITS.map((lawsuit, idx) => (
                        <tr
                          key={lawsuit.id}
                          style={{
                            transition: `background-color 0.1s ease`,
                            backgroundColor: "var(--bg-primary)",
                            cursor: CASE_DETAILS[lawsuit.id] ? "pointer" : "default",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "var(--bg-brand-primary)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "var(--bg-primary)";
                          }}
                          onClick={() => handleRowClick(lawsuit.id)}
                        >
                          <td
                            style={{
                              ...textStyle("sm", "medium", "text-primary", "sm"),
                              padding: "var(--spacing-lg) var(--spacing-xl)",
                              borderBottom:
                                idx < LOSS_HISTORY_LAWSUITS.length - 1
                                  ? "1px solid var(--border-tertiary)"
                                  : "none",
                            }}
                          >
                            {lawsuit.name}
                          </td>
                          <td
                            style={{
                              ...textStyle("sm", "normal", "text-secondary", "sm"),
                              padding: "var(--spacing-lg) var(--spacing-xl)",
                              borderBottom:
                                idx < LOSS_HISTORY_LAWSUITS.length - 1
                                  ? "1px solid var(--border-tertiary)"
                                  : "none",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {lawsuit.type}
                          </td>
                          <td
                            style={{
                              ...textStyle("sm", "normal", "text-secondary", "sm"),
                              padding: "var(--spacing-lg) var(--spacing-xl)",
                              borderBottom:
                                idx < LOSS_HISTORY_LAWSUITS.length - 1
                                  ? "1px solid var(--border-tertiary)"
                                  : "none",
                            }}
                          >
                            {lawsuit.causeOfAction}
                          </td>
                          <td
                            style={{
                              ...textStyle("sm", "normal", "text-secondary", "sm"),
                              padding: "var(--spacing-lg) var(--spacing-xl)",
                              borderBottom:
                                idx < LOSS_HISTORY_LAWSUITS.length - 1
                                  ? "1px solid var(--border-tertiary)"
                                  : "none",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {lawsuit.jurisdiction}
                          </td>
                          <td
                            style={{
                              ...textStyle("sm", "normal", "text-tertiary", "sm"),
                              padding: "var(--spacing-lg) var(--spacing-xl)",
                              borderBottom:
                                idx < LOSS_HISTORY_LAWSUITS.length - 1
                                  ? "1px solid var(--border-tertiary)"
                                  : "none",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {lawsuit.year}
                          </td>
                          <td
                            style={{
                              padding: "var(--spacing-lg) var(--spacing-xl)",
                              borderBottom:
                                idx < LOSS_HISTORY_LAWSUITS.length - 1
                                  ? "1px solid var(--border-tertiary)"
                                  : "none",
                            }}
                          >
                            <span style={getStatusBadge(lawsuit.status)}>{lawsuit.status}</span>
                          </td>
                          <td
                            style={{
                              ...textStyle("sm", "semibold", "text-primary", "sm"),
                              padding: "var(--spacing-lg) var(--spacing-xl)",
                              borderBottom:
                                idx < LOSS_HISTORY_LAWSUITS.length - 1
                                  ? "1px solid var(--border-tertiary)"
                                  : "none",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {lawsuit.estimatedCost}
                          </td>
                          <td
                            style={{
                              padding: "var(--spacing-lg) var(--spacing-xl)",
                              borderBottom:
                                idx < LOSS_HISTORY_LAWSUITS.length - 1
                                  ? "1px solid var(--border-tertiary)"
                                  : "none",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <a
                              href={lawsuit.source}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center"
                              style={{
                                ...textStyle("sm", "medium", "text-brand-tertiary", "sm"),
                                gap: "var(--spacing-xs)",
                                textDecoration: "none",
                                transition: `color var(--transition-fast)`,
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color = "var(--text-brand-secondary)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = "var(--text-brand-tertiary)";
                              }}
                            >
                              <span>View</span>
                              <ExternalLink size={12} />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Case Detail Drawer - Nested */}
      <AnimatePresence>
        {selectedCase && selectedLawsuit && selectedDetails && (
          <>
            {/* Backdrop for Detail Drawer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedCase(null)}
              style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                zIndex: 1001,
                cursor: "pointer",
              }}
              aria-label="Close case detail"
            />
            
            {/* Case Detail Drawer */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              style={{
                position: "fixed",
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: "var(--bg-primary)",
                borderTopLeftRadius: "var(--radius-darrow-2xl)",
                borderTopRightRadius: "var(--radius-darrow-2xl)",
                boxShadow: "var(--shadow-2xl)",
                zIndex: 1002,
                maxHeight: "85vh",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Case Detail Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  padding: "var(--spacing-3xl) var(--spacing-4xl)",
                  borderBottom: "1px solid var(--border-primary)",
                  gap: "var(--spacing-3xl)",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-lg)", flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-lg)", flexWrap: "wrap" }}>
                    <span style={textStyle("lg", "semibold", "text-primary", "lg")}>
                      {selectedLawsuit.name}
                    </span>
                    <span style={badgeStyle("var(--bg-brand-primary)", "var(--bg-brand-secondary)", "var(--text-brand-tertiary)")}>
                      {selectedLawsuit.causeOfAction}
                    </span>
                    <span style={getStatusBadge(selectedLawsuit.status)}>
                      {selectedLawsuit.status}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-xl)" }}>
                    <span style={textStyle("md", "semibold", "text-error-primary", "md")}>
                      Projected Severity: {selectedDetails.projectedSeverity}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCase(null)}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "var(--radius-darrow-md)",
                    border: "1px solid var(--border-secondary)",
                    backgroundColor: "var(--bg-primary)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: `all var(--transition-fast)`,
                    flexShrink: 0,
                    outline: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-brand)";
                    e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-secondary)";
                    e.currentTarget.style.backgroundColor = "var(--bg-primary)";
                  }}
                  onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                  onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                  aria-label="Close case detail"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    style={{ color: "var(--fg-tertiary)" }}
                  >
                    <path
                      d="M12 4L4 12M4 4L12 12"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* Case Detail Content */}
              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "var(--spacing-4xl)",
                }}
              >
                <div className="grid grid-cols-2" style={{ gap: "var(--spacing-4xl)" }}>
                  {/* Left Column */}
                  <div className="flex flex-col" style={{ gap: "var(--spacing-3xl)" }}>
                    {/* Fact Pattern */}
                    <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
                      <SectionLabel>Fact Pattern</SectionLabel>
                      <p
                        style={{
                          ...textStyle("sm", "normal", "text-secondary", "sm"),
                          margin: 0,
                        }}
                      >
                        {selectedDetails.factPattern}
                      </p>
                    </div>

                    {/* Legal Theory */}
                    <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
                      <SectionLabel>Legal Theory</SectionLabel>
                      <ul
                        style={{
                          margin: 0,
                          padding: 0,
                          listStyle: "none",
                          display: "flex",
                          flexDirection: "column",
                          gap: "var(--spacing-md)",
                        }}
                      >
                        {selectedDetails.legalTheory.map((theory, idx) => (
                          <li
                            key={idx}
                            style={{
                              ...textStyle("sm", "normal", "text-secondary", "sm"),
                              paddingLeft: "var(--spacing-xl)",
                              position: "relative",
                            }}
                          >
                            <span
                              style={{
                                position: "absolute",
                                left: 0,
                                color: "var(--text-brand-tertiary)",
                              }}
                            >
                              •
                            </span>
                            {theory}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="flex flex-col" style={{ gap: "var(--spacing-3xl)" }}>
                    {/* Severity Drivers */}
                    <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
                      <SectionLabel>Severity Drivers</SectionLabel>
                      <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
                        {selectedDetails.severityDrivers.map((driver, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between"
                            style={{
                              padding: "var(--spacing-md) var(--spacing-lg)",
                              backgroundColor: "var(--bg-secondary)",
                              borderRadius: "var(--radius-darrow-sm)",
                            }}
                          >
                            <span style={textStyle("sm", "medium", "text-tertiary", "sm")}>
                              {driver.label}
                            </span>
                            <span style={textStyle("sm", "semibold", "text-primary", "sm")}>
                              {driver.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Underwriting Actions */}
                    <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
                      <SectionLabel>Underwriting Actions</SectionLabel>
                      <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
                        {selectedDetails.underwritingActions.map((action, idx) => (
                          <div
                            key={idx}
                            className="flex"
                            style={{ gap: "var(--spacing-md)", alignItems: "flex-start" }}
                          >
                            <span
                              style={
                                action.type === "ASK BROKER"
                                  ? badgeStyle("var(--bg-brand-primary)", "var(--bg-brand-secondary)", "var(--text-brand-tertiary)")
                                  : badgeStyle("var(--status-warning-bg)", "var(--status-warning-border)", "var(--status-warning-text)")
                              }
                            >
                              {action.type}
                            </span>
                            <span
                              style={{
                                ...textStyle("sm", "normal", "text-secondary", "sm"),
                                flex: 1,
                              }}
                            >
                              {action.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Pending Litigation Card                                            */
/* ------------------------------------------------------------------ */

function PendingCaseCard({ c, index }: { c: typeof PENDING_CASES[number]; index: number }) {
  return (
    <motion.div
      className="flex flex-col"
      style={{
        padding: "var(--spacing-xl)",
        backgroundColor: "var(--bg-primary)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--radius-darrow-md)",
        gap: "var(--spacing-md)",
        transition: `border-color var(--transition-fast), box-shadow var(--transition-fast)`,
        cursor: "default",
        boxShadow: "var(--shadow-xs)",
      }}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: 0.04 * index }}
      whileHover={{
        borderColor: "var(--border-brand)",
        boxShadow: "var(--shadow-card-hover)",
      }}
    >
      <div className="flex items-center justify-between" style={{ gap: "var(--spacing-md)" }}>
        <span
          style={{
            ...textStyle("sm", "semibold", "text-primary", "sm"),
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            minWidth: 0,
            flex: 1,
          }}
        >
          {c.name}
        </span>
        <a
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center shrink-0"
          style={{
            ...textStyle("xs", "medium", "text-brand-tertiary", "xs"),
            gap: "var(--spacing-xs)",
            textDecoration: "none",
          }}
          aria-label={`View docket for ${c.name}`}
        >
          Docket <ExternalLink size={12} />
        </a>
      </div>
      <div className="flex items-center flex-wrap" style={{ gap: "var(--spacing-lg)" }}>
        <span style={textStyle("xs", "normal", "text-tertiary", "xs")}>
          {c.jurisdiction}
        </span>
        <span style={badgeStyle("var(--status-info-bg)", "var(--status-info-border)", "var(--status-info-text)")}>
          {c.cause}
        </span>
        <span style={textStyle("xs", "normal", "text-quaternary", "xs")}>
          Filed {c.filingDate}
        </span>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Loss History Dashboard                                             */
/* ------------------------------------------------------------------ */

function CompanyLevelContent({ selectedEntity }: { selectedEntity: EntityId }) {
  return (
    <>
      <LossKpiCards />

      {/* Charts Row: Volume + Distribution */}
      <div className="grid grid-cols-2" style={{ gap: "var(--spacing-xl)" }}>
        {/* Volume Chart */}
        <motion.div
          className="flex flex-col"
          style={{ gap: "var(--spacing-lg)" }}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
        >
          <div className="flex items-center justify-between">
            <SectionLabel>Legal Procedures Volume</SectionLabel>
            {selectedEntity === "aggregated" && (
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-tiny)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-tiny)",
                }}
              >
                Click series to toggle
              </span>
            )}
          </div>
          <LegalVolumeChart selectedEntity={selectedEntity} />
          <span
            style={{
              ...textStyle("xs", "normal", "text-tertiary", "xs"),
              maxWidth: "var(--paragraph-max-width)",
            }}
          >
            Peak litigation years: 2019 and 2021 with 12 and 14 procedures each, driven by ERISA class actions and CCPA enforcement.
          </span>
        </motion.div>

        {/* Distribution Pie Charts */}
        <motion.div
          className="flex flex-col"
          style={{ gap: "var(--spacing-lg)" }}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
        >
          <SectionLabel>Legal Procedures Distribution</SectionLabel>
          <div className="grid grid-cols-2" style={{ gap: "var(--spacing-lg)" }}>
            <PieChartCard title="By Procedural Nature" data={PROCEDURAL_NATURE} />
            <PieChartCard title="By Legal Domain" data={LEGAL_DOMAIN} />
          </div>
        </motion.div>
      </div>

      {/* Row: Geographic + Financial */}
      <div className="grid grid-cols-2" style={{ gap: "var(--spacing-xl)" }}>
        {/* Geographic & Plaintiff */}
        <motion.div
          className="flex flex-col"
          style={{ gap: "var(--spacing-lg)" }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.25 }}
        >
          <SectionLabel>Geographic & Plaintiff Patterns</SectionLabel>
          <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
            <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
              <span style={textStyle("sm", "semibold", "text-primary", "sm")}>
                Top Jurisdictions:
              </span>
              <span style={textStyle("sm", "normal", "text-secondary", "sm")}>
                CA (18), NY (12), FL (8), TX (6), DE (4). Remaining states show isolated, product-specific exposure.
              </span>
            </div>
            <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
              <span style={textStyle("sm", "semibold", "text-primary", "sm")}>
                Plaintiff Composition:
              </span>
              <span style={textStyle("sm", "normal", "text-secondary", "sm")}>
                Litigation is driven primarily by individuals and regulatory agencies, reflecting a strong concentration of employment-practice and consumer-privacy risk.
              </span>
            </div>
            {/* Plaintiff table */}
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th
                    style={{
                      ...textStyle("xs", "semibold", "text-tertiary", "xs"),
                      textAlign: "left",
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      borderBottom: "1px solid var(--border-primary)",
                    }}
                  >
                    Plaintiff Type
                  </th>
                  <th
                    style={{
                      ...textStyle("xs", "semibold", "text-tertiary", "xs"),
                      textAlign: "right",
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      borderBottom: "1px solid var(--border-primary)",
                    }}
                  >
                    % of Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {PLAINTIFF_TYPES.map((p) => (
                  <tr key={p.type}>
                    <td
                      style={{
                        ...textStyle("sm", "normal", "text-secondary", "sm"),
                        padding: "var(--spacing-md) var(--spacing-lg)",
                        borderBottom: "1px solid var(--border-tertiary)",
                      }}
                    >
                      {p.type}
                    </td>
                    <td
                      style={{
                        ...textStyle("sm", "semibold", "text-primary", "sm"),
                        textAlign: "right",
                        padding: "var(--spacing-md) var(--spacing-lg)",
                        borderBottom: "1px solid var(--border-tertiary)",
                      }}
                    >
                      {p.pct}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Financial by Domain */}
        <motion.div
          className="flex flex-col"
          style={{ gap: "var(--spacing-lg)" }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.3 }}
        >
          <SectionLabel>Financial Analysis by Legal Domain</SectionLabel>
          <div style={{ width: "100%", height: 200 }}>
            <ResponsiveBar
              data={FINANCIAL_BY_DOMAIN}
              keys={["amount"]}
              indexBy="domain"
              layout="horizontal"
              margin={{ top: 5, right: 30, bottom: 40, left: 140 }}
              padding={0.3}
              valueScale={{ type: "linear" }}
              indexScale={{ type: "band", round: true }}
              colors={["var(--chart-1)"]}
              borderRadius={4}
              axisTop={null}
              axisRight={null}
              axisBottom={{
                tickSize: 5,
                tickPadding: 5,
                tickRotation: 0,
                tickValues: 5,
                format: (value) => `$${value}M`,
              }}
              axisLeft={{
                tickSize: 0,
                tickPadding: 5,
                tickRotation: 0,
              }}
              labelSkipWidth={12}
              labelSkipHeight={12}
              labelTextColor={{
                from: "color",
                modifiers: [["darker", 1.6]],
              }}
              role="application"
              ariaLabel="Financial analysis chart"
              theme={{
                axis: {
                  ticks: {
                    text: {
                      fontFamily: "var(--font-family-base)",
                      fontSize: 11,
                      fill: "var(--text-tertiary)",
                    },
                  },
                },
                grid: {
                  line: {
                    stroke: "var(--border-primary)",
                    strokeDasharray: "3 3",
                  },
                },
                tooltip: {
                  container: {
                    background: "var(--bg-primary)",
                    border: "1px solid var(--border-primary)",
                    borderRadius: "var(--radius-darrow-md)",
                    padding: "var(--spacing-md) var(--spacing-lg)",
                    boxShadow: "var(--shadow-sm)",
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    color: "var(--text-primary)",
                  },
                },
              }}
            />
          </div>
          <span
            style={{
              ...textStyle("xs", "normal", "text-tertiary", "xs"),
              maxWidth: "var(--paragraph-max-width)",
            }}
          >
            Employment & Labor and Privacy & Data account for disproportionate financial exposure, totaling $52.9M or 58% of quantified damages.
          </span>
        </motion.div>
      </div>

      {/* Pending Litigation */}
      <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
        <SectionLabel>Pending Litigation</SectionLabel>
        <div className="grid grid-cols-2" style={{ gap: "var(--spacing-md)" }}>
          {PENDING_CASES.map((c, i) => (
            <PendingCaseCard key={c.name} c={c} index={i} />
          ))}
        </div>
      </div>

      {/* Regulatory Fines */}
      <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
        <SectionLabel>Regulatory Fines & Actions</SectionLabel>
        <div
          style={{
            borderRadius: "var(--radius-darrow-md)",
            border: "1px solid var(--border-primary)",
            overflow: "hidden",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--bg-secondary)" }}>
                {["Agency", "Reason", "Amount", "Year"].map((h) => (
                  <th
                    key={h}
                    style={{
                      ...textStyle("xs", "semibold", "text-tertiary", "xs"),
                      textAlign: "left",
                      padding: "var(--spacing-lg) var(--spacing-xl)",
                      borderBottom: "1px solid var(--border-primary)",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REGULATORY_FINES.map((f, idx) => (
                <tr
                  key={`${f.agency}-${f.year}`}
                  style={{
                    transition: `background-color 0.1s ease`,
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--bg-secondary)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
                >
                  <td
                    style={{
                      ...textStyle("sm", "semibold", "text-primary", "sm"),
                      padding: "var(--spacing-lg) var(--spacing-xl)",
                      borderBottom: idx < REGULATORY_FINES.length - 1 ? "1px solid var(--border-tertiary)" : "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {f.agency}
                  </td>
                  <td
                    style={{
                      ...textStyle("sm", "normal", "text-secondary", "sm"),
                      padding: "var(--spacing-lg) var(--spacing-xl)",
                      borderBottom: idx < REGULATORY_FINES.length - 1 ? "1px solid var(--border-tertiary)" : "none",
                    }}
                  >
                    {f.reason}
                  </td>
                  <td
                    style={{
                      ...textStyle("sm", "semibold", "text-error-primary", "sm"),
                      padding: "var(--spacing-lg) var(--spacing-xl)",
                      borderBottom: idx < REGULATORY_FINES.length - 1 ? "1px solid var(--border-tertiary)" : "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {f.amount}
                  </td>
                  <td
                    style={{
                      ...textStyle("sm", "normal", "text-tertiary", "sm"),
                      padding: "var(--spacing-lg) var(--spacing-xl)",
                      borderBottom: idx < REGULATORY_FINES.length - 1 ? "1px solid var(--border-tertiary)" : "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {f.year}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Potential Future Exposure */}
      <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
        <SectionLabel>Potential Future Exposure & Emerging Risks</SectionLabel>
        <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
          <div className="flex items-center flex-wrap" style={{ gap: "var(--spacing-md)" }}>
            <span style={textStyle("xs", "medium", "text-tertiary", "xs")}>
              Exposure based on Signals:
            </span>
            {["ERISA", "Employment", "Data Privacy", "Consumer Protection"].map((tag) => (
              <span
                key={tag}
                style={badgeStyle(
                  "var(--bg-brand-primary)",
                  "var(--bg-brand-secondary)",
                  "var(--text-brand-tertiary)",
                )}
              >
                {tag}
              </span>
            ))}
          </div>
          <div
            style={{
              padding: "var(--spacing-xl)",
              backgroundColor: "var(--bg-secondary)",
              borderRadius: "var(--radius-darrow-md)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <span style={textStyle("sm", "semibold", "text-primary", "sm")}>
              Prediction based on past litigation:
            </span>
            <p
              style={{
                ...textStyle("sm", "normal", "text-tertiary", "sm"),
                marginTop: "var(--spacing-md)",
                marginBottom: 0,
                maxWidth: "var(--paragraph-max-width)",
              }}
            >
              Drawing on historical patterns — and acknowledging confidentiality limits and arbitration blind spots — we estimate 5 cases next year, including approximately 35–40% in employment issues, 25% in privacy/data disputes, and the rest in consumer-protection or miscellaneous matters. We expect individuals and regulatory agencies to remain the primary plaintiffs. Last, legacy ERISA claims, unresolved disputes, and ongoing shareholder inquiry will continue to shape exposure.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export function BackTab({ selectedDomain, selectedEntity }: { selectedDomain: LegalDomainId; selectedEntity: EntityId }) {
  const [activeSubTab, setActiveSubTab] = useState<"company" | "peer">("company");

  const SUB_TABS = [
    { id: "company" as const, label: "Company Level" },
    { id: "peer" as const, label: "Peer Comparative" },
  ];

  return (
    <motion.div
      className="flex flex-col"
      style={{
        gap: "var(--spacing-3xl)",
      }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      {/* Sub-tab navigation */}
      <div className="flex w-full border-b" style={{ borderColor: "var(--border-primary)" }}>
        {SUB_TABS.map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = "var(--text-secondary)";
                  e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = "var(--text-quaternary)";
                  e.currentTarget.style.backgroundColor = "transparent";
                }
              }}
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: isActive
                  ? "var(--font-weight-semibold)"
                  : "var(--font-weight-medium)",
                color: isActive
                  ? "var(--text-brand-secondary)"
                  : "var(--text-quaternary)",
                padding: "var(--spacing-lg) var(--spacing-xl)",
                backgroundColor: "transparent",
                border: "none",
                borderBottom: isActive
                  ? "2px solid var(--border-brand-alt)"
                  : "2px solid transparent",
                cursor: "pointer",
                transition: `all var(--transition-fast)`,
                lineHeight: "var(--line-height-sm)",
                letterSpacing: "-0.01em",
                outline: "none",
              }}
              onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
              onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeSubTab === "company" && (
          <motion.div
            key="company-content"
            className="flex flex-col"
            style={{
              ...CARD_BASE,
              padding: "var(--spacing-3xl)",
              gap: "var(--spacing-3xl)",
            }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <CompanyLevelContent selectedEntity={selectedEntity} />
          </motion.div>
        )}
        {activeSubTab === "peer" && (
          <motion.div
            key="peer-content"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <PeerComparison selectedDomain={selectedDomain} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}