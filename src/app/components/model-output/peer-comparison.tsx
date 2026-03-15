import { useState } from "react";
import { motion } from "motion/react";
import { TrendingUp, Settings, CheckCircle2, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { ResponsiveBar } from "@nivo/bar";
import { ResponsiveRadar } from "@nivo/radar";
import { Button } from "../ui/button";
import { usePeerConfig } from "../peer-config-context";
import type { LegalDomainId } from "../../pages/model-output";

/* ------------------------------------------------------------------ */
/*  Types & Mock Data                                                  */
/* ------------------------------------------------------------------ */

interface PeerRow {
  company: string;
  isTarget: boolean;
  annualRevenue: string;
  regulatoryFines: number | "NA";
  totalFinesCost: string;
  finesOver10M: number | "NA";
  atRiskReviews: number | "NA";
  majorDisputes: number | "NA";
  paidMajorDisputes: string;
  disputeTermination: string;
}

const PEER_DATA: PeerRow[] = [
  { company: "Acme Corporation", isTarget: true, annualRevenue: "$185.2B", regulatoryFines: 28, totalFinesCost: "$4.7M", finesOver10M: 1, atRiskReviews: 89, majorDisputes: 3, paidMajorDisputes: "$52.3M", disputeTermination: "$18.4M" },
  { company: "Walmart Inc.", isTarget: false, annualRevenue: "$648.1B", regulatoryFines: 42, totalFinesCost: "$156.2M", finesOver10M: 6, atRiskReviews: 312, majorDisputes: 8, paidMajorDisputes: "$284.5M", disputeTermination: "$92.1M" },
  { company: "Target Corporation", isTarget: false, annualRevenue: "$107.6B", regulatoryFines: 18, totalFinesCost: "$12.8M", finesOver10M: 1, atRiskReviews: 67, majorDisputes: 2, paidMajorDisputes: "$38.9M", disputeTermination: "$14.2M" },
  { company: "Costco Wholesale", isTarget: false, annualRevenue: "$254.2B", regulatoryFines: 14, totalFinesCost: "$8.4M", finesOver10M: 0, atRiskReviews: 41, majorDisputes: 1, paidMajorDisputes: "$22.1M", disputeTermination: "$9.8M" },
  { company: "eBay Inc.", isTarget: false, annualRevenue: "$10.1B", regulatoryFines: 9, totalFinesCost: "$3.2M", finesOver10M: 0, atRiskReviews: 28, majorDisputes: 1, paidMajorDisputes: "$15.6M", disputeTermination: "NA" },
  { company: "The Home Depot", isTarget: false, annualRevenue: "$157.4B", regulatoryFines: 22, totalFinesCost: "$18.9M", finesOver10M: 2, atRiskReviews: 156, majorDisputes: 4, paidMajorDisputes: "$96.7M", disputeTermination: "$31.4M" },
  { company: "Best Buy Co.", isTarget: false, annualRevenue: "$43.5B", regulatoryFines: 8, totalFinesCost: "$2.1M", finesOver10M: 0, atRiskReviews: 34, majorDisputes: 1, paidMajorDisputes: "$11.2M", disputeTermination: "$5.6M" },
];

const DATAPOINT_LABELS: { key: keyof PeerRow; label: string }[] = [
  { key: "annualRevenue", label: "Annual Revenue" },
  { key: "regulatoryFines", label: "# of regulatory fines" },
  { key: "totalFinesCost", label: "Total fines cost" },
  { key: "finesOver10M", label: "# of fines exceeding $10M" },
  { key: "atRiskReviews", label: "# of at-risk reviews (22'–25')" },
  { key: "majorDisputes", label: "# of major disputes (> $10M)" },
  { key: "paidMajorDisputes", label: "Paid costs of major disputes" },
  { key: "disputeTermination", label: "Dispute-related termination costs" },
];

/* ------------------------------------------------------------------ */
/*  Distribution Data                                                  */
/* ------------------------------------------------------------------ */

interface DistributionEntry {
  company: string;
  "Employment & Labor": number;
  "Consumer Protection": number;
  "Privacy & Data": number;
  "Securities": number;
  "Other": number;
}

const DISTRIBUTION_DATA: DistributionEntry[] = [
  { company: "Acme Corp.", "Employment & Labor": 34.2, "Consumer Protection": 22.8, "Privacy & Data": 17.1, "Securities": 14.3, "Other": 11.6 },
  { company: "Walmart", "Employment & Labor": 42.1, "Consumer Protection": 18.4, "Privacy & Data": 12.3, "Securities": 15.8, "Other": 11.4 },
  { company: "Target", "Employment & Labor": 28.6, "Consumer Protection": 24.5, "Privacy & Data": 22.1, "Securities": 16.2, "Other": 8.6 },
  { company: "Costco", "Employment & Labor": 38.9, "Consumer Protection": 26.7, "Privacy & Data": 8.4, "Securities": 18.2, "Other": 7.8 },
  { company: "eBay", "Employment & Labor": 15.2, "Consumer Protection": 32.8, "Privacy & Data": 28.6, "Securities": 12.4, "Other": 11.0 },
  { company: "Home Depot", "Employment & Labor": 36.4, "Consumer Protection": 21.2, "Privacy & Data": 14.8, "Securities": 17.6, "Other": 10.0 },
  { company: "Best Buy", "Employment & Labor": 31.8, "Consumer Protection": 29.4, "Privacy & Data": 18.2, "Securities": 10.6, "Other": 10.0 },
];

// Use hex values — CSS vars don't resolve inside nivo SVG context
const DIST_COLORS: Record<string, string> = {
  "Employment & Labor": "#7F56D9",
  "Consumer Protection": "#9E77ED",
  "Privacy & Data": "#B692F6",
  "Securities": "#D0AEFF",
  "Other": "#E9D7FE",
};

/* ------------------------------------------------------------------ */
/*  Risk Scorecard Radar Data                                          */
/* ------------------------------------------------------------------ */

const RADAR_DATA = [
  { metric: "Litigation Density", acme: 72, peerAvg: 55 },
  { metric: "Regulatory Velocity", acme: 68, peerAvg: 48 },
  { metric: "Capital Adequacy", acme: 45, peerAvg: 62 },
  { metric: "Public Sentiment", acme: 58, peerAvg: 52 },
  { metric: "Recurrent Themes", acme: 78, peerAvg: 42 },
  { metric: "Resolution Cadence", acme: 42, peerAvg: 55 },
  { metric: "Contractual Risk", acme: 65, peerAvg: 50 },
  { metric: "Governance", acme: 38, peerAvg: 45 },
  { metric: "Network Activity", acme: 55, peerAvg: 48 },
  { metric: "Judicial Geography", acme: 70, peerAvg: 52 },
];

/* ------------------------------------------------------------------ */
/*  Incident Matrix Data                                               */
/* ------------------------------------------------------------------ */

interface IncidentRow {
  company: string;
  dataBreachMajor: boolean;
  classActionSettlement: boolean;
  regulatoryInvestigation: boolean;
}

const INCIDENT_DATA: IncidentRow[] = [
  { company: "Acme Corporation", dataBreachMajor: true, classActionSettlement: false, regulatoryInvestigation: true },
  { company: "Walmart Inc.", dataBreachMajor: true, classActionSettlement: true, regulatoryInvestigation: true },
  { company: "Target Corporation", dataBreachMajor: true, classActionSettlement: true, regulatoryInvestigation: false },
  { company: "Costco Wholesale", dataBreachMajor: false, classActionSettlement: false, regulatoryInvestigation: false },
  { company: "eBay Inc.", dataBreachMajor: true, classActionSettlement: false, regulatoryInvestigation: true },
  { company: "The Home Depot", dataBreachMajor: true, classActionSettlement: true, regulatoryInvestigation: true },
  { company: "Best Buy Co.", dataBreachMajor: false, classActionSettlement: false, regulatoryInvestigation: false },
];

const INCIDENT_DETAILS: Record<string, string> = {
  "Acme Corporation": "2022 data breach affecting 4.2M customer records; 2024 FTC inquiry into privacy practices.",
  "Walmart Inc.": "2020 OSHA violations settlement; 2023 wage & hour class action resolved for $65M; ongoing FTC investigation.",
  "Target Corporation": "2013 data breach (40M cards); 2017 $18.5M settlement with state AGs; no pending regulatory actions.",
  "eBay Inc.": "2021 data breach via third-party vendor; 2024 DOJ inquiry into marketplace practices.",
  "The Home Depot": "2014 data breach (56M cards); 2016 $25M settlement; 2023 OSHA citations at 3 distribution centers.",
};

/* ------------------------------------------------------------------ */
/*  Design helpers                                                     */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: "var(--text-tiny)",
        fontWeight: "var(--font-weight-semibold)",
        color: "var(--text-quaternary)",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        lineHeight: "var(--line-height-tiny)",
      }}
    >
      {children}
    </span>
  );
}

function CardShell({
  children,
  style,
  delay = 0,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  delay?: number;
}) {
  return (
    <motion.div
      className="flex flex-col"
      style={{
        padding: "var(--spacing-3xl)",
        backgroundColor: "var(--bg-primary)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--radius-darrow-xl)",
        boxShadow: "var(--shadow-xs)",
        gap: "var(--spacing-2xl)",
        ...style,
      }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
    >
      {children}
    </motion.div>
  );
}

function CardHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
      <span
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "var(--text-base)",
          fontWeight: "var(--font-weight-semibold)",
          color: "var(--text-primary)",
          lineHeight: "var(--line-height-md)",
        }}
      >
        {title}
      </span>
      {subtitle && (
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-normal)",
            color: "var(--text-tertiary)",
            lineHeight: "var(--line-height-sm)",
          }}
        >
          {subtitle}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Comparative Table                                                  */
/* ------------------------------------------------------------------ */

function ComparativeTable() {
  const peers = PEER_DATA.filter((p) => !p.isTarget);
  const target = PEER_DATA.find((p) => p.isTarget)!;

  function computeAvg(key: keyof PeerRow): string {
    const vals = peers.map((p) => p[key]).filter((v) => typeof v === "number") as number[];
    if (vals.length === 0) return "—";
    return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
  }

  function computeDistance(key: keyof PeerRow): { value: string; isAbove: boolean | null } {
    const avgStr = computeAvg(key);
    if (avgStr === "—") return { value: "—", isAbove: null };
    const avg = parseFloat(avgStr);
    const targetVal = target[key];
    if (typeof targetVal !== "number") return { value: "—", isAbove: null };
    const diff = targetVal - avg;
    return {
      value: diff > 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1),
      isAbove: diff > 0,
    };
  }

  const thStyle: React.CSSProperties = {
    fontFamily: "'Inter', sans-serif",
    fontSize: "var(--text-xs)",
    fontWeight: "var(--font-weight-semibold)",
    color: "var(--text-tertiary)",
    textAlign: "left",
    padding: "var(--spacing-md) var(--spacing-lg)",
    borderBottom: "1px solid var(--border-primary)",
    lineHeight: "var(--line-height-xs)",
    whiteSpace: "nowrap",
    backgroundColor: "var(--bg-secondary)",
  };

  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
      <div style={{ overflowX: "auto", borderRadius: "var(--radius-darrow-lg)", border: "1px solid var(--border-primary)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "860px" }}>
          <thead>
            <tr>
              <th style={{ ...thStyle, textAlign: "left", position: "sticky", left: 0, zIndex: 2, width: "200px" }}>
                Datapoint
              </th>
              {PEER_DATA.map((p) => (
                <th
                  key={p.company}
                  style={{
                    ...thStyle,
                    textAlign: "center",
                    color: p.isTarget ? "#4f3d7f" : "var(--text-tertiary)",
                    backgroundColor: p.isTarget ? "#ebe9f2" : "var(--bg-secondary)",
                    minWidth: "110px",
                  }}
                >
                  {p.isTarget ? (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      {p.company}
                      <span
                        style={{
                          fontSize: "9px",
                          fontWeight: "var(--font-weight-semibold)",
                          backgroundColor: "#4f3d7f",
                          color: "#fff",
                          padding: "1px 5px",
                          borderRadius: "9999px",
                          letterSpacing: "0.04em",
                          lineHeight: "14px",
                        }}
                      >
                        TARGET
                      </span>
                    </span>
                  ) : (
                    p.company
                  )}
                </th>
              ))}
              <th style={{ ...thStyle, textAlign: "center", minWidth: "80px" }}>Peer Avg.</th>
              <th style={{ ...thStyle, textAlign: "center", minWidth: "100px" }}>Distance</th>
            </tr>
          </thead>
          <tbody>
            {DATAPOINT_LABELS.map((dp, rowIdx) => {
              const dist = computeDistance(dp.key);
              const isEven = rowIdx % 2 === 0;
              const rowBg = isEven ? "var(--bg-primary)" : "var(--bg-secondary)";

              return (
                <tr key={dp.key}>
                  <td
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-secondary)",
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      borderBottom: "1px solid var(--border-tertiary)",
                      lineHeight: "var(--line-height-sm)",
                      position: "sticky",
                      left: 0,
                      backgroundColor: rowBg,
                      zIndex: 1,
                    }}
                  >
                    {dp.label}
                  </td>
                  {PEER_DATA.map((p) => (
                    <td
                      key={p.company}
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-sm)",
                        fontWeight: p.isTarget ? "var(--font-weight-semibold)" : "var(--font-weight-normal)",
                        color: p.isTarget ? "#4f3d7f" : "var(--text-secondary)",
                        textAlign: "center",
                        padding: "var(--spacing-md) var(--spacing-lg)",
                        borderBottom: "1px solid var(--border-tertiary)",
                        backgroundColor: p.isTarget ? "#f5f2fb" : rowBg,
                        lineHeight: "var(--line-height-sm)",
                      }}
                    >
                      {String(p[dp.key])}
                    </td>
                  ))}
                  <td
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-tertiary)",
                      textAlign: "center",
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      borderBottom: "1px solid var(--border-tertiary)",
                      lineHeight: "var(--line-height-sm)",
                      backgroundColor: rowBg,
                    }}
                  >
                    {computeAvg(dp.key)}
                  </td>
                  <td
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: "var(--font-weight-semibold)",
                      color:
                        dist.isAbove === true
                          ? "#d92d20"
                          : dist.isAbove === false
                          ? "#079455"
                          : "var(--text-quaternary)",
                      textAlign: "center",
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      borderBottom: "1px solid var(--border-tertiary)",
                      lineHeight: "var(--line-height-sm)",
                      backgroundColor: rowBg,
                    }}
                  >
                    {dist.value}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div
        className="flex items-center"
        style={{
          gap: "var(--spacing-xl)",
          padding: "var(--spacing-md) var(--spacing-lg)",
          backgroundColor: "var(--bg-secondary)",
          borderRadius: "var(--radius-darrow-md)",
          border: "1px solid var(--border-tertiary)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontFamily: "'Inter', sans-serif", fontSize: "var(--text-xs)", color: "var(--text-quaternary)", lineHeight: "var(--line-height-xs)" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#d92d20", display: "inline-block" }} />
          Above peer average (higher risk)
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontFamily: "'Inter', sans-serif", fontSize: "var(--text-xs)", color: "var(--text-quaternary)", lineHeight: "var(--line-height-xs)" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#079455", display: "inline-block" }} />
          Below peer average (lower risk)
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Distribution Stacked Bar Chart                                     */
/* ------------------------------------------------------------------ */

function DistributionChart() {
  const categories = Object.keys(DIST_COLORS);

  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
      {/* Legend */}
      <div className="flex items-center flex-wrap" style={{ gap: "var(--spacing-xl)" }}>
        {categories.map((cat) => (
          <span
            key={cat}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--spacing-xs)",
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--text-tertiary)",
              lineHeight: "var(--line-height-xs)",
            }}
          >
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "var(--radius-xxs)",
                backgroundColor: DIST_COLORS[cat],
                flexShrink: 0,
              }}
            />
            {cat}
          </span>
        ))}
      </div>

      <div style={{ width: "100%", height: 320 }}>
        <ResponsiveBar
          data={DISTRIBUTION_DATA}
          keys={categories}
          indexBy="company"
          layout="horizontal"
          margin={{ top: 4, right: 16, bottom: 40, left: 90 }}
          padding={0.35}
          valueScale={{ type: "linear" }}
          indexScale={{ type: "band", round: true }}
          colors={(bar) => DIST_COLORS[bar.id as string] || "#7F56D9"}
          borderRadius={2}
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 0,
            tickPadding: 8,
            tickRotation: 0,
            format: (value) => `${value}%`,
          }}
          axisLeft={{
            tickSize: 0,
            tickPadding: 8,
            tickRotation: 0,
          }}
          enableLabel={false}
          isInteractive={true}
          tooltip={({ id, value, color }) => (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e7e5e4",
                borderRadius: "8px",
                padding: "8px 12px",
                boxShadow: "0px 4px 8px rgba(10,13,18,0.1)",
                fontFamily: "'Inter', sans-serif",
                fontSize: "12px",
                color: "#181d27",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <span style={{ width: "8px", height: "8px", borderRadius: "2px", backgroundColor: color, display: "inline-block", flexShrink: 0 }} />
              <span style={{ color: "#535862" }}>{id}:</span>
              <span style={{ fontWeight: 600 }}>{value}%</span>
            </div>
          )}
          theme={{
            axis: {
              ticks: {
                text: {
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 12,
                  fill: "#717680",
                },
              },
            },
            grid: {
              line: {
                stroke: "#f5f5f5",
                strokeWidth: 1,
              },
            },
          }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Risk Scorecard Radar                                               */
/* ------------------------------------------------------------------ */

function RiskScorecard() {
  const scorecardMetrics = [
    { label: "Litigation Density", acme: 72, peer: 55, aboveAvg: true },
    { label: "Regulatory Velocity", acme: 68, peer: 48, aboveAvg: true },
    { label: "Recurrent Themes", acme: 78, peer: 42, aboveAvg: true },
    { label: "Judicial Geography", acme: 70, peer: 52, aboveAvg: true },
    { label: "Capital Adequacy", acme: 45, peer: 62, aboveAvg: false },
    { label: "Governance", acme: 38, peer: 45, aboveAvg: false },
  ];

  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-2xl)" }}>
      <div className="flex items-start" style={{ gap: "var(--spacing-3xl)" }}>
        {/* Radar chart */}
        <div style={{ flex: 1, minWidth: 0, height: 380 }}>
          <ResponsiveRadar
            data={RADAR_DATA}
            keys={["acme", "peerAvg"]}
            indexBy="metric"
            margin={{ top: 56, right: 60, bottom: 56, left: 60 }}
            maxValue="auto"
            curve="linearClosed"
            borderWidth={2}
            borderColor={{ from: "color" }}
            gridLevels={5}
            gridShape="circular"
            gridLabelOffset={14}
            enableDots={true}
            dotSize={7}
            dotColor={{ from: "color" }}
            dotBorderWidth={2}
            dotBorderColor={{ from: "color", modifiers: [["darker", 0.3]] }}
            enableDotLabel={false}
            colors={["#7F56D9", "#D0AEFF"]}
            fillOpacity={0.18}
            animate={true}
            isInteractive={true}
            sliceTooltip={({ index, data }) => (
              <div
                style={{
                  background: "#fff",
                  border: "1px solid #e7e5e4",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  boxShadow: "0px 4px 8px rgba(10,13,18,0.1)",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "12px",
                  color: "#181d27",
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: "4px", color: "#373a41" }}>{index}</div>
                {data.map((d) => (
                  <div key={d.id} style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: d.color, flexShrink: 0 }} />
                    <span style={{ color: "#535862" }}>{d.id === "acme" ? "Acme Corp." : "Peer Avg."}:</span>
                    <span style={{ fontWeight: 600 }}>{d.value}</span>
                  </div>
                ))}
              </div>
            )}
            theme={{
              axis: {
                ticks: {
                  text: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 11,
                    fill: "#717680",
                  },
                },
              },
              dots: {
                text: {
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 11,
                  fill: "#181d27",
                },
              },
            }}
          />
        </div>

        {/* Right panel */}
        <div className="flex flex-col" style={{ width: "240px", flexShrink: 0, gap: "var(--spacing-2xl)" }}>
          {/* Legend */}
          <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
            {[
              { color: "#7F56D9", label: "Acme Corporation" },
              { color: "#D0AEFF", label: "Peer Average" },
            ].map((l) => (
              <div key={l.label} className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
                <span style={{ width: "12px", height: "3px", borderRadius: "2px", backgroundColor: l.color, flexShrink: 0 }} />
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "var(--text-sm)",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--text-secondary)",
                    lineHeight: "var(--line-height-sm)",
                  }}
                >
                  {l.label}
                </span>
              </div>
            ))}
          </div>

          {/* Grade card */}
          <div
            className="flex flex-col"
            style={{
              padding: "var(--spacing-xl)",
              backgroundColor: "#fffaeb",
              border: "1px solid #ffd6ae",
              borderRadius: "var(--radius-darrow-lg)",
              gap: "var(--spacing-xs)",
            }}
          >
            <SectionLabel>Risk Grade</SectionLabel>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-2xl)",
                fontWeight: "var(--font-weight-semibold)",
                color: "#dc6803",
                lineHeight: "var(--line-height-display-xs)",
              }}
            >
              C
            </span>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: "#dc6803",
                lineHeight: "var(--line-height-xs)",
              }}
            >
              Elevated Exposure
            </span>
          </div>

          {/* Key signals */}
          <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
            <SectionLabel>Key Signals</SectionLabel>
            {scorecardMetrics.map((m) => (
              <div
                key={m.label}
                className="flex items-center justify-between"
                style={{ gap: "var(--spacing-md)" }}
              >
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-tertiary)",
                    lineHeight: "var(--line-height-xs)",
                    flex: 1,
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {m.label}
                </span>
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: m.aboveAvg ? "#d92d20" : "#079455",
                    lineHeight: "var(--line-height-xs)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {m.aboveAvg ? `↑ ${m.acme}` : `↓ ${m.acme}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Incident Matrix                                                    */
/* ------------------------------------------------------------------ */

function IncidentMatrix() {
  const [expandedCompany, setExpandedCompany] = useState<string | null>(null);

  const COLS = [
    { key: "dataBreachMajor" as const, label: "Data Breach (Major)" },
    { key: "classActionSettlement" as const, label: "Class Action Settlement" },
    { key: "regulatoryInvestigation" as const, label: "Regulatory Investigation" },
  ];

  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
      <div
        style={{
          borderRadius: "var(--radius-darrow-lg)",
          border: "1px solid var(--border-primary)",
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-tertiary)",
                  textAlign: "left",
                  padding: "var(--spacing-md) var(--spacing-lg)",
                  borderBottom: "1px solid var(--border-primary)",
                  backgroundColor: "var(--bg-secondary)",
                  lineHeight: "var(--line-height-xs)",
                  width: "30%",
                }}
              >
                Company
              </th>
              {COLS.map((col) => (
                <th
                  key={col.key}
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-tertiary)",
                    textAlign: "center",
                    padding: "var(--spacing-md) var(--spacing-lg)",
                    borderBottom: "1px solid var(--border-primary)",
                    backgroundColor: "var(--bg-secondary)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                >
                  {col.label}
                </th>
              ))}
              <th
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-tertiary)",
                  textAlign: "center",
                  padding: "var(--spacing-md) var(--spacing-lg)",
                  borderBottom: "1px solid var(--border-primary)",
                  backgroundColor: "var(--bg-secondary)",
                  lineHeight: "var(--line-height-xs)",
                  width: "40px",
                }}
              />
            </tr>
          </thead>
          <tbody>
            {INCIDENT_DATA.map((row, idx) => {
              const isTarget = row.company === "Acme Corporation";
              const hasDetails = !!INCIDENT_DETAILS[row.company];
              const isExpanded = expandedCompany === row.company;
              const isEven = idx % 2 === 0;

              return [
                <tr
                  key={row.company}
                  onClick={() => hasDetails && setExpandedCompany(isExpanded ? null : row.company)}
                  role={hasDetails ? "button" : undefined}
                  tabIndex={hasDetails ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (hasDetails && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      setExpandedCompany(isExpanded ? null : row.company);
                    }
                  }}
                  aria-expanded={hasDetails ? isExpanded : undefined}
                  style={{
                    cursor: hasDetails ? "pointer" : "default",
                    backgroundColor: isTarget ? "#f5f2fb" : isEven ? "var(--bg-primary)" : "var(--bg-secondary)",
                    transition: "background-color 0.12s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!isTarget && hasDetails) {
                      e.currentTarget.style.backgroundColor = "#ebe9f2";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isTarget) {
                      e.currentTarget.style.backgroundColor = isEven ? "var(--bg-primary)" : "var(--bg-secondary)";
                    }
                  }}
                >
                  <td
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-sm)",
                      fontWeight: isTarget ? "var(--font-weight-semibold)" : "var(--font-weight-normal)",
                      color: isTarget ? "#4f3d7f" : "var(--text-secondary)",
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      borderBottom: "1px solid var(--border-tertiary)",
                      lineHeight: "var(--line-height-sm)",
                    }}
                  >
                    <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
                      {row.company}
                      {isTarget && (
                        <span
                          style={{
                            fontSize: "9px",
                            fontWeight: "var(--font-weight-semibold)",
                            backgroundColor: "#4f3d7f",
                            color: "#fff",
                            padding: "1px 5px",
                            borderRadius: "9999px",
                            letterSpacing: "0.04em",
                            lineHeight: "14px",
                          }}
                        >
                          TARGET
                        </span>
                      )}
                    </div>
                  </td>
                  {COLS.map(({ key }) => {
                    const val = row[key];
                    return (
                      <td
                        key={key}
                        style={{
                          textAlign: "center",
                          padding: "var(--spacing-md) var(--spacing-lg)",
                          borderBottom: "1px solid var(--border-tertiary)",
                        }}
                      >
                        {val ? (
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              fontFamily: "'Inter', sans-serif",
                              fontSize: "var(--text-xs)",
                              fontWeight: "var(--font-weight-semibold)",
                              color: "#b42318",
                              backgroundColor: "#fef3f2",
                              border: "1px solid #fecdca",
                              borderRadius: "9999px",
                              padding: "2px 8px",
                              lineHeight: "var(--line-height-xs)",
                            }}
                          >
                            <AlertCircle size={10} />
                            Yes
                          </span>
                        ) : (
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              fontFamily: "'Inter', sans-serif",
                              fontSize: "var(--text-xs)",
                              fontWeight: "var(--font-weight-medium)",
                              color: "#067647",
                              backgroundColor: "#ecfdf3",
                              border: "1px solid #abefc6",
                              borderRadius: "9999px",
                              padding: "2px 8px",
                              lineHeight: "var(--line-height-xs)",
                            }}
                          >
                            <CheckCircle2 size={10} />
                            No
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td
                    style={{
                      textAlign: "center",
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      borderBottom: "1px solid var(--border-tertiary)",
                    }}
                  >
                    {hasDetails && (
                      isExpanded
                        ? <ChevronUp size={14} style={{ color: "var(--fg-quaternary)" }} />
                        : <ChevronDown size={14} style={{ color: "var(--fg-quaternary)" }} />
                    )}
                  </td>
                </tr>,
                isExpanded && hasDetails ? (
                  <tr key={`${row.company}-detail`}>
                    <td
                      colSpan={5}
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "var(--text-xs)",
                        fontWeight: "var(--font-weight-normal)",
                        color: "var(--text-tertiary)",
                        padding: "var(--spacing-md) var(--spacing-lg) var(--spacing-xl) calc(var(--spacing-lg) * 2)",
                        borderBottom: "1px solid var(--border-primary)",
                        backgroundColor: "#ebe9f2",
                        lineHeight: "1.6",
                      }}
                    >
                      <span style={{ fontWeight: "var(--font-weight-semibold)", color: "#4f3d7f" }}>{row.company}</span>
                      {" — "}
                      {INCIDENT_DETAILS[row.company]}
                    </td>
                  </tr>
                ) : null,
              ];
            }).flat().filter(Boolean)}
          </tbody>
        </table>
      </div>
      <div
        className="flex items-center"
        style={{
          gap: "var(--spacing-xl)",
          padding: "var(--spacing-md) var(--spacing-lg)",
          backgroundColor: "var(--bg-secondary)",
          borderRadius: "var(--radius-darrow-md)",
          border: "1px solid var(--border-tertiary)",
        }}
      >
        {[
          { icon: <AlertCircle size={10} />, color: "#b42318", bg: "#fef3f2", border: "#fecdca", label: "Incident occurred" },
          { icon: <CheckCircle2 size={10} />, color: "#067647", bg: "#ecfdf3", border: "#abefc6", label: "No incident" },
        ].map(({ icon, color, bg, border, label }) => (
          <span
            key={label}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontFamily: "'Inter', sans-serif", fontSize: "var(--text-xs)", color: "var(--text-quaternary)", lineHeight: "var(--line-height-xs)" }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "3px",
                color,
                backgroundColor: bg,
                border: `1px solid ${border}`,
                borderRadius: "9999px",
                padding: "1px 6px",
                fontSize: "10px",
                fontWeight: 600,
              }}
            >
              {icon} Yes/No
            </span>
            {label}
          </span>
        ))}
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "var(--text-xs)", color: "var(--text-quaternary)", lineHeight: "var(--line-height-xs)" }}>
          Click a row to expand incident details
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Peer Comparison Component                                     */
/* ------------------------------------------------------------------ */

export function PeerComparison({ selectedDomain: _selectedDomain }: { selectedDomain: LegalDomainId }) {
  const { isPeerConfigured, openPeerFlow } = usePeerConfig();

  // Empty state
  if (!isPeerConfigured) {
    return (
      <motion.div
        className="flex flex-col items-center justify-center"
        style={{
          padding: "var(--spacing-8xl) var(--spacing-6xl)",
          backgroundColor: "var(--bg-primary)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-darrow-xl)",
          boxShadow: "var(--shadow-xs)",
          gap: "var(--spacing-2xl)",
          minHeight: "420px",
          textAlign: "center",
        }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Icon container */}
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "var(--radius-darrow-xl)",
            backgroundColor: "#ebe9f2",
            border: "1px solid #dedae9",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TrendingUp size={28} style={{ color: "#634c9f" }} strokeWidth={1.5} />
        </div>

        <div className="flex flex-col items-center" style={{ gap: "var(--spacing-md)", maxWidth: "440px" }}>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-base)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--text-primary)",
              lineHeight: "var(--line-height-md)",
            }}
          >
            No Peer Analysis Configured
          </span>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-tertiary)",
              lineHeight: "var(--line-height-sm)",
            }}
          >
            Benchmark the target company against similar organizations to unlock comparative litigation exposure, risk scoring, and incident analysis.
          </span>
        </div>

        <Button
          onClick={openPeerFlow}
          style={{
            backgroundColor: "#4f3d7f",
            color: "#ffffff",
            gap: "var(--spacing-md)",
            height: "var(--size-button-lg)",
            borderRadius: "var(--radius-darrow-md)",
            paddingLeft: "var(--spacing-2xl)",
            paddingRight: "var(--spacing-2xl)",
            fontFamily: "'Inter', sans-serif",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-medium)",
            boxShadow: "var(--shadow-brand-sm)",
          }}
        >
          <Settings size={15} />
          Configure Peer Analysis
        </Button>
      </motion.div>
    );
  }

  // Configured state
  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-3xl)" }}>
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-lg)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--text-primary)",
              lineHeight: "var(--line-height-lg)",
            }}
          >
            Peer Comparative Analysis
          </span>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-tertiary)",
              lineHeight: "var(--line-height-sm)",
            }}
          >
            Acme Corporation benchmarked against 6 peer companies
          </span>
        </div>
        <Button
          onClick={openPeerFlow}
          style={{
            backgroundColor: "transparent",
            border: "1px solid var(--border-secondary)",
            color: "var(--text-secondary)",
            gap: "var(--spacing-md)",
            height: "var(--size-button-md)",
            borderRadius: "var(--radius-darrow-md)",
            paddingLeft: "var(--spacing-xl)",
            paddingRight: "var(--spacing-xl)",
            fontFamily: "'Inter', sans-serif",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-medium)",
          }}
        >
          <Settings size={14} />
          Reconfigure Peers
        </Button>
      </div>

      {/* Comparative Table */}
      <CardShell delay={0}>
        <CardHeader
          title="Comparative Overview"
          subtitle="Key litigation and financial metrics across the peer group"
        />
        <ComparativeTable />
      </CardShell>

      {/* Distribution Chart */}
      <CardShell delay={0.08}>
        <CardHeader
          title="Legal Area Distribution"
          subtitle="Share of litigation portfolio by legal category (%)"
        />
        <DistributionChart />
      </CardShell>

      {/* Risk Scorecard */}
      <CardShell delay={0.16}>
        <CardHeader
          title="Litigation Risk Scorecard"
          subtitle="Acme Corporation vs. peer average across 10 risk dimensions"
        />
        <RiskScorecard />
      </CardShell>

      {/* Incident Matrix */}
      <CardShell delay={0.24}>
        <CardHeader
          title="Significant Incident Matrix"
          subtitle="High-impact events across the peer group — click a row for details"
        />
        <IncidentMatrix />
      </CardShell>
    </div>
  );
}
