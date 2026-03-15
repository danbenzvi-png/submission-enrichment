import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  MapPin,
  Building2,
  Calendar,
  DollarSign,
  AlertTriangle,
  Shield,
  CheckCircle2,
} from "lucide-react";
import { motion } from "motion/react";
import type { LegalDomainId } from "../../pages/model-output";

/* ------------------------------------------------------------------ */
/*  Domain-Specific Data                                               */
/* ------------------------------------------------------------------ */

const DOMAIN_DATA = {
  general: {
    riskScore: 72,
    company: {
      name: "Acme Corporation",
      ticker: "ACME",
      exchange: "NYSE",
      incorporated: "Delaware",
      hq: "New York, NY",
      founded: "1998",
      revenue: "$2.4B",
      employees: "~12,400",
      industry: "Manufacturing & Distribution",
      description:
        "Acme Corporation is a diversified manufacturer and distributor of industrial components and consumer goods, operating across North America, Europe, and Asia-Pacific. The company completed a strategic merger in 2022, expanding its footprint in precision hardware and e-commerce logistics.",
      subsidiaries: [
        "Acme Industrial Components",
        "Acme Logistics Group",
        "Precision Parts Co.",
        "RetailDirect LLC",
      ],
    },
    summary:
      "Acme faces elevated litigation risk driven by ERISA and securities class action exposure. Above-average CIPA wiretapping vulnerability from its online retail presence, and employment practices claims trending upward relative to peer group median.",
    criticalFindings: [
      {
        text: "ERISA concentration: 4 active matters represent an estimated",
        highlight: "$68M combined exposure",
        suffix: ", significantly above the peer median of $22M.",
      },
      {
        text: "CIPA session-recording practices flagged across",
        highlight: "3 digital properties",
        suffix: "; two peer companies with similar practices faced class actions within 18 months.",
      },
      {
        text: "Jurisdictional concentration:",
        highlight: "68% of active cases",
        suffix: " filed in California and New York — both plaintiff-friendly environments with elevated defense costs.",
      },
    ],
    kpis: [
      { label: "Est. Total Exposure", value: "$91.1M", subtext: "18% above peer avg", trend: "up" as const },
      { label: "Avg Cost / Year", value: "$18.2M", subtext: "Past 5 years" },
      { label: "Peak Single Exposure", value: "$34.5M", subtext: "ERISA — Pending", trend: "up" as const },
    ],
    totalMatters: 44,
    activeMatters: 16,
    resolvedMatters: 28,
    geographic: [
      { jurisdiction: "California", count: 18, pct: 41 },
      { jurisdiction: "New York", count: 12, pct: 27 },
      { jurisdiction: "Federal (Multi-district)", count: 7, pct: 16 },
      { jurisdiction: "Texas", count: 4, pct: 9 },
      { jurisdiction: "Other", count: 3, pct: 7 },
    ],
    plaintiffTypes: [
      { type: "Class Action (Employees)", pct: 38 },
      { type: "Institutional / Pension Fund", pct: 24 },
      { type: "Individual Consumers", pct: 21 },
      { type: "Regulatory / Government", pct: 10 },
      { type: "Competitors / Trade", pct: 7 },
    ],
    emergingRisks: [
      { label: "ERISA", color: "error" as const },
      { label: "CIPA / Session Replay", color: "warning" as const },
      { label: "Securities Disclosure", color: "error" as const },
      { label: "Data Privacy", color: "warning" as const },
      { label: "Employment", color: "pending" as const },
    ],
    emergingRiskNarrative:
      "Darrow's predictive signals indicate a 60–70% probability of at least one new ERISA-related class action within 12 months, based on pension fund restructuring activity and peer litigation patterns. CIPA exposure is expected to crystallize without modification to session-recording consent flows.",
    insights: [
      {
        title: "ERISA concentration risk",
        desc: "4 of 6 active matters relate to ERISA benefit claims — significantly above the peer median of 1.2 cases. Recommend loading premium by 15–20% for this sub-line.",
        variant: "default" as const,
      },
      {
        title: "CIPA exposure trending",
        desc: "Online session-recording practices on acme.com are flagged by Darrow's privacy radar. Two peer companies with similar practices faced class actions in the past 18 months.",
        variant: "default" as const,
      },
      {
        title: "Jurisdictional concentration",
        desc: "68% of active cases are filed in California and New York. Both states have plaintiff-friendly environments which materially increase expected defense costs.",
        variant: "default" as const,
      },
      {
        title: "Positive signal — Employment practices",
        desc: "Wage & hour claims are 30% below peer median, suggesting effective HR compliance. Consider this a mitigating factor in employment-practices pricing.",
        variant: "success" as const,
      },
    ],
  },
  privacy: {
    riskScore: 78,
    company: {
      name: "Acme Corporation",
      ticker: "ACME",
      exchange: "NYSE",
      incorporated: "Delaware",
      hq: "New York, NY",
      founded: "1998",
      revenue: "$2.4B",
      employees: "~12,400",
      industry: "Manufacturing & Distribution",
      description:
        "Acme Corporation is a diversified manufacturer and distributor of industrial components and consumer goods, operating across North America, Europe, and Asia-Pacific.",
      subsidiaries: [
        "Acme Industrial Components",
        "Acme Logistics Group",
        "Precision Parts Co.",
        "RetailDirect LLC",
      ],
    },
    summary:
      "Privacy-related litigation risk is elevated, driven by CIPA wiretapping exposure from session-recording technology and pending CCPA class actions. Digital footprint and data collection practices create significant vulnerability in California and Illinois.",
    criticalFindings: [
      {
        text: "Session-recording tools on Acme's website triggered",
        highlight: "12 comparable class actions",
        suffix: " in the industry over the past 24 months.",
      },
      {
        text: "CCPA response time averages",
        highlight: "18 days vs. 10-day standard",
        suffix: " — creating compounding regulatory and class action risk.",
      },
      {
        text: "Mobile app biometric data collection mirrors patterns that led to",
        highlight: "$12M–$25M BIPA settlements",
        suffix: " at peer companies.",
      },
    ],
    kpis: [
      { label: "Est. Total Exposure", value: "$42.3M", subtext: "32% above peer avg", trend: "up" as const },
      { label: "Avg Cost / Year", value: "$8.5M", subtext: "Privacy matters only" },
      { label: "Peak Single Exposure", value: "$18.7M", subtext: "CIPA — Active", trend: "up" as const },
    ],
    totalMatters: 19,
    activeMatters: 9,
    resolvedMatters: 10,
    geographic: [
      { jurisdiction: "California", count: 9, pct: 47 },
      { jurisdiction: "Illinois", count: 5, pct: 26 },
      { jurisdiction: "Federal", count: 3, pct: 16 },
      { jurisdiction: "Other", count: 2, pct: 11 },
    ],
    plaintiffTypes: [
      { type: "Individual Consumers", pct: 52 },
      { type: "Class Action (Users)", pct: 31 },
      { type: "Regulatory / Government", pct: 17 },
    ],
    emergingRisks: [
      { label: "CIPA / Session Replay", color: "error" as const },
      { label: "BIPA / Biometrics", color: "error" as const },
      { label: "CCPA Compliance", color: "warning" as const },
      { label: "Data Breach", color: "pending" as const },
    ],
    emergingRiskNarrative:
      "Darrow's privacy radar detects active session-replay scripts on acme.com and the mobile app's biometric authentication module. Based on enforcement trends, probability of a class action filing within 9 months is estimated at 55–65% without remediation.",
    insights: [
      {
        title: "CIPA session-recording exposure",
        desc: "Acme's website uses session-replay tools that capture user interactions without explicit consent. This practice has triggered 12 class actions against similar companies in the past 24 months.",
        variant: "default" as const,
      },
      {
        title: "CCPA compliance gaps",
        desc: "Data subject access requests show 18-day average response time, exceeding California's recommended 10-day standard. This creates regulatory risk and class action vulnerability.",
        variant: "default" as const,
      },
      {
        title: "Biometric data collection flagged",
        desc: "Mobile app collects facial recognition data for authentication. Illinois BIPA class actions against similar features have resulted in settlements averaging $12M–$25M.",
        variant: "default" as const,
      },
      {
        title: "Positive signal — Data breach history",
        desc: "No material data breaches reported in past 5 years. Strong cybersecurity posture reduces secondary privacy litigation risk.",
        variant: "success" as const,
      },
    ],
  },
  finance: {
    riskScore: 68,
    company: {
      name: "Acme Corporation",
      ticker: "ACME",
      exchange: "NYSE",
      incorporated: "Delaware",
      hq: "New York, NY",
      founded: "1998",
      revenue: "$2.4B",
      employees: "~12,400",
      industry: "Manufacturing & Distribution",
      description:
        "Acme Corporation is a diversified manufacturer and distributor of industrial components and consumer goods, operating across North America, Europe, and Asia-Pacific.",
      subsidiaries: [
        "Acme Industrial Components",
        "Acme Logistics Group",
        "Precision Parts Co.",
        "RetailDirect LLC",
      ],
    },
    summary:
      "Financial litigation risk centers on ERISA benefit claims and shareholder derivative actions. Recent stock volatility and pension fund restructuring create elevated exposure in securities and employee benefits domains.",
    criticalFindings: [
      {
        text: "Pension fund restructuring in 2024 triggered 3 participant complaints; peer companies with similar actions faced settlements averaging",
        highlight: "$22M",
        suffix: ".",
      },
      {
        text: "Q3 2025 earnings restatement — filed 4 weeks late — increased shareholder derivative action likelihood by",
        highlight: "40%",
        suffix: " based on peer comparisons.",
      },
      {
        text: "28% stock price decline in Q4 2025 correlates with patterns that preceded",
        highlight: "65% of peer class actions",
        suffix: " in the securities domain.",
      },
    ],
    kpis: [
      { label: "Est. Total Exposure", value: "$56.8M", subtext: "24% above peer avg", trend: "up" as const },
      { label: "Avg Cost / Year", value: "$11.4M", subtext: "Finance matters only" },
      { label: "Peak Single Exposure", value: "$34.5M", subtext: "ERISA — Pending", trend: "up" as const },
    ],
    totalMatters: 29,
    activeMatters: 11,
    resolvedMatters: 18,
    geographic: [
      { jurisdiction: "New York", count: 14, pct: 48 },
      { jurisdiction: "Federal (SDNY)", count: 8, pct: 28 },
      { jurisdiction: "Delaware", count: 5, pct: 17 },
      { jurisdiction: "Other", count: 2, pct: 7 },
    ],
    plaintiffTypes: [
      { type: "Institutional / Pension Fund", pct: 44 },
      { type: "Shareholder Class", pct: 33 },
      { type: "Regulatory / SEC", pct: 15 },
      { type: "Individual Investor", pct: 8 },
    ],
    emergingRisks: [
      { label: "ERISA Fiduciary", color: "error" as const },
      { label: "Securities Disclosure", color: "error" as const },
      { label: "Shareholder Derivative", color: "warning" as const },
      { label: "SOX Compliance", color: "pending" as const },
    ],
    emergingRiskNarrative:
      "Predictive modeling places an ERISA class action filing probability at 50–60% within 12 months. The Q3 2025 restatement and coincident stock decline are among the strongest leading indicators in Darrow's securities litigation signal model.",
    insights: [
      {
        title: "ERISA fiduciary breach exposure",
        desc: "Pension fund restructuring in 2024 triggered 3 participant complaints. Peer companies with similar restructurings faced class actions averaging $22M in settlements.",
        variant: "default" as const,
      },
      {
        title: "Securities disclosure timing",
        desc: "Q3 2025 earnings restatement came 4 weeks after initial filing. Shareholder derivative action likelihood increased 40% based on peer comparisons.",
        variant: "default" as const,
      },
      {
        title: "Stock volatility correlation",
        desc: "28% stock price decline in Q4 2025 correlates with increased securities litigation risk. Similar patterns preceded 65% of peer company class actions.",
        variant: "default" as const,
      },
      {
        title: "Positive signal — Audit controls",
        desc: "No material weaknesses reported in internal controls over financial reporting. Strong SOX compliance reduces securities litigation vulnerability.",
        variant: "success" as const,
      },
    ],
  },
  "consumer-protection": {
    riskScore: 64,
    company: {
      name: "Acme Corporation",
      ticker: "ACME",
      exchange: "NYSE",
      incorporated: "Delaware",
      hq: "New York, NY",
      founded: "1998",
      revenue: "$2.4B",
      employees: "~12,400",
      industry: "Manufacturing & Distribution",
      description:
        "Acme Corporation is a diversified manufacturer and distributor of industrial components and consumer goods, operating across North America, Europe, and Asia-Pacific.",
      subsidiaries: [
        "Acme Industrial Components",
        "Acme Logistics Group",
        "Precision Parts Co.",
        "RetailDirect LLC",
      ],
    },
    summary:
      "Consumer protection litigation risk is moderate, driven by product labeling claims and false advertising allegations. The consumer-facing business model creates exposure to state consumer protection statutes and FTC enforcement.",
    criticalFindings: [
      {
        text: '"Natural" and "eco-friendly" marketing claims lack substantiation across 4 product lines; peer settlements for similar claims range',
        highlight: "$8M–$15M",
        suffix: ".",
      },
      {
        text: "Dynamic pricing algorithm flagged for potential discrimination; California and Massachusetts enforcement in this area has risen",
        highlight: "45% year-over-year",
        suffix: ".",
      },
      {
        text: "Subscription cancellation averages 3.2 steps vs. 1.5 industry standard — FTC's Click-to-Cancel rule creates",
        highlight: "elevated enforcement risk",
        suffix: ".",
      },
    ],
    kpis: [
      { label: "Est. Total Exposure", value: "$28.6M", subtext: "12% above peer avg", trend: "up" as const },
      { label: "Avg Cost / Year", value: "$5.7M", subtext: "Consumer matters only" },
      { label: "Peak Single Exposure", value: "$12.3M", subtext: "False advertising — Pending", trend: "up" as const },
    ],
    totalMatters: 22,
    activeMatters: 8,
    resolvedMatters: 14,
    geographic: [
      { jurisdiction: "California", count: 10, pct: 45 },
      { jurisdiction: "Massachusetts", count: 5, pct: 23 },
      { jurisdiction: "Federal", count: 4, pct: 18 },
      { jurisdiction: "Other", count: 3, pct: 14 },
    ],
    plaintiffTypes: [
      { type: "Individual Consumers", pct: 58 },
      { type: "Class Action (Consumers)", pct: 27 },
      { type: "Regulatory / FTC", pct: 15 },
    ],
    emergingRisks: [
      { label: "False Advertising", color: "warning" as const },
      { label: "FTC Click-to-Cancel", color: "error" as const },
      { label: "Pricing Discrimination", color: "warning" as const },
      { label: "Product Labeling", color: "pending" as const },
    ],
    emergingRiskNarrative:
      "FTC's expanded enforcement posture on subscription practices creates near-term risk. Darrow's pattern matching identifies 3 comparable companies that faced enforcement actions within 6 months of exhibiting similar cancellation flow characteristics.",
    insights: [
      {
        title: "Product labeling vulnerability",
        desc: '"Natural" and "eco-friendly" marketing claims lack substantiation in 4 product categories. Peer companies with similar claims faced class actions settling for $8M–$15M.',
        variant: "default" as const,
      },
      {
        title: "Pricing practices scrutiny",
        desc: "Dynamic pricing algorithm flagged for potential discrimination. California and Massachusetts regulators have increased enforcement in this area by 45% year-over-year.",
        variant: "default" as const,
      },
      {
        title: "Subscription cancellation friction",
        desc: 'Average cancellation process requires 3.2 steps vs. industry standard of 1.5. FTC\'s "Click-to-Cancel" rule creates elevated enforcement risk.',
        variant: "default" as const,
      },
      {
        title: "Positive signal — Warranty claims",
        desc: "Product warranty claims 22% below peer median. Strong quality control reduces product defect litigation exposure.",
        variant: "success" as const,
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/*  Shared token helpers                                               */
/* ------------------------------------------------------------------ */

type RiskColor = "error" | "warning" | "pending" | "success";

function getRiskTokens(color: RiskColor) {
  return {
    error: { bg: "var(--status-error-bg)", border: "var(--status-error-border)", text: "var(--status-error-text)", fg: "var(--fg-error-primary)" },
    warning: { bg: "var(--status-warning-bg)", border: "var(--status-warning-border)", text: "var(--status-warning-text)", fg: "var(--fg-warning-primary)" },
    pending: { bg: "var(--status-pending-bg)", border: "var(--status-pending-border)", text: "var(--status-pending-text)", fg: "var(--fg-warning-primary)" },
    success: { bg: "var(--status-success-bg)", border: "var(--status-success-border)", text: "var(--status-success-text)", fg: "var(--fg-success-primary)" },
  }[color];
}

/* ------------------------------------------------------------------ */
/*  Shared sub-components                                              */
/* ------------------------------------------------------------------ */

/** ALL-CAPS overline label — used consistently for every section header */
function Overline({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        display: "block",
        fontFamily: "var(--font-family-base)",
        fontSize: "var(--text-tiny)",
        fontWeight: "var(--font-weight-semibold)",
        color: "var(--text-quaternary)",
        textTransform: "uppercase",
        letterSpacing: "var(--letter-spacing-wide)",
        lineHeight: "var(--line-height-tiny)",
      }}
    >
      {children}
    </span>
  );
}

/** Animated horizontal bar — jurisdiction / plaintiff charts */
function BarRow({
  label,
  sublabel,
  pct,
  barColor,
  delay = 0,
}: {
  label: string;
  sublabel: string;
  pct: number;
  barColor: string;
  delay?: number;
}) {
  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
      <div className="flex items-center justify-between" style={{ gap: "var(--spacing-md)" }}>
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-secondary)",
            lineHeight: "var(--line-height-sm)",
            flex: 1,
            minWidth: 0,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-quaternary)",
            lineHeight: "var(--line-height-xs)",
            flexShrink: 0,
          }}
        >
          {sublabel}
        </span>
      </div>
      <div
        style={{
          height: "4px",
          borderRadius: "var(--radius-full)",
          backgroundColor: "var(--border-primary)",
          overflow: "hidden",
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.65, ease: "easeOut", delay }}
          style={{
            height: "100%",
            borderRadius: "var(--radius-full)",
            backgroundColor: barColor,
          }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Block 1 — Company Identity                                         */
/* ------------------------------------------------------------------ */

function CompanyCard({ company }: { company: typeof DOMAIN_DATA["general"]["company"] }) {
  const meta = [
    { icon: <MapPin size={12} />, value: company.hq },
    { icon: <Calendar size={12} />, value: `Est. ${company.founded}` },
    { icon: <DollarSign size={12} />, value: company.revenue },
    { icon: <Building2 size={12} />, value: company.employees },
  ];

  return (
    <motion.div
      className="flex flex-col"
      style={{
        backgroundColor: "var(--bg-primary)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--radius-darrow-xl)",
        boxShadow: "var(--shadow-xs)",
        overflow: "hidden",
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.04 }}
    >
      {/* Header band */}
      <div
        style={{
          padding: "var(--spacing-3xl) var(--spacing-4xl) var(--spacing-2xl)",
          borderBottom: "1px solid var(--border-primary)",
          background: "linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-brand-primary) 100%)",
        }}
      >
        {/* Name row */}
        <div className="flex items-center" style={{ gap: "var(--spacing-lg)", marginBottom: "var(--spacing-lg)" }}>
          {/* Logo mark */}
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "var(--radius-darrow-lg)",
              backgroundColor: "var(--bg-brand-solid)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-bold)",
                color: "var(--text-white)",
                letterSpacing: "0.03em",
              }}
            >
              {company.ticker.slice(0, 2)}
            </span>
          </div>

          <div className="flex flex-col" style={{ gap: "var(--spacing-xxs)", flex: 1, minWidth: 0 }}>
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-lg)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-primary)",
                lineHeight: "var(--line-height-lg)",
                letterSpacing: "-0.01em",
              }}
            >
              {company.name}
            </span>
            <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
              {/* Exchange badge */}
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "10px",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--status-brand-text)",
                  backgroundColor: "var(--status-brand-bg)",
                  border: "1px solid var(--status-brand-border)",
                  padding: "1px var(--spacing-md)",
                  borderRadius: "var(--radius-full)",
                  letterSpacing: "0.05em",
                  lineHeight: "16px",
                }}
              >
                {company.exchange}: {company.ticker}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "10px",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-quaternary)",
                  backgroundColor: "var(--bg-tertiary)",
                  border: "1px solid var(--border-primary)",
                  padding: "1px var(--spacing-md)",
                  borderRadius: "var(--radius-full)",
                  lineHeight: "16px",
                }}
              >
                Inc. {company.incorporated}
              </span>
            </div>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex items-center flex-wrap" style={{ gap: "var(--spacing-xl)" }}>
          {meta.map((m) => (
            <div
              key={String(m.value)}
              className="flex items-center"
              style={{ gap: "var(--spacing-xs)" }}
            >
              <span style={{ color: "var(--fg-quaternary)", display: "flex", lineHeight: 0 }}>{m.icon}</span>
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-tertiary)",
                  lineHeight: "var(--line-height-xs)",
                }}
              >
                {m.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Body: description + subsidiaries side-by-side */}
      <div
        className="grid grid-cols-2"
        style={{
          padding: "var(--spacing-3xl) var(--spacing-4xl)",
          gap: "var(--spacing-4xl)",
        }}
      >
        {/* About */}
        <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
          <Overline>About</Overline>
          <p
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-secondary)",
              lineHeight: 1.65,
              margin: 0,
            }}
          >
            {company.description}
          </p>
        </div>

        {/* Subsidiaries */}
        <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
          <Overline>Key Subsidiaries</Overline>
          <div className="flex flex-col" style={{ gap: "var(--spacing-sm)" }}>
            {company.subsidiaries.map((sub) => (
              <div key={sub} className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
                <div
                  style={{
                    width: "4px",
                    height: "4px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--bg-brand-solid)",
                    flexShrink: 0,
                    opacity: 0.6,
                  }}
                />
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-sm)",
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--text-secondary)",
                    lineHeight: "var(--line-height-sm)",
                  }}
                >
                  {sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Block 2 — KPI row                                                  */
/* ------------------------------------------------------------------ */

function KpiRow({
  kpis,
  totalMatters,
  activeMatters,
  resolvedMatters,
}: {
  kpis: typeof DOMAIN_DATA["general"]["kpis"];
  totalMatters: number;
  activeMatters: number;
  resolvedMatters: number;
}) {
  return (
    <div className="grid grid-cols-3" style={{ gap: "var(--spacing-xl)" }}>
      {kpis.map((kpi, i) => (
        <motion.div
          key={kpi.label}
          className="flex flex-col"
          style={{
            padding: "var(--spacing-3xl)",
            backgroundColor: "var(--bg-primary)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--radius-darrow-xl)",
            boxShadow: "var(--shadow-xs)",
            gap: "var(--spacing-xxs)",
            transition: `box-shadow var(--transition-normal), border-color var(--transition-normal)`,
          }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 + i * 0.06 }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--shadow-card-hover)";
            (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-brand-alt)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--shadow-xs)";
            (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-primary)";
          }}
        >
          {/* Overline label */}
          <Overline>{kpi.label}</Overline>

          {/* Main value */}
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-display-xs)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--text-brand-secondary)",
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              marginTop: "var(--spacing-md)",
            }}
          >
            {kpi.value}
          </span>

          {/* Subtext with optional trend */}
          <div className="flex items-center" style={{ gap: "var(--spacing-xs)", marginTop: "var(--spacing-xs)" }}>
            {kpi.trend === "up" && (
              <TrendingUp size={12} style={{ color: "var(--fg-error-primary)", flexShrink: 0 }} />
            )}
            {kpi.trend === "down" && (
              <TrendingDown size={12} style={{ color: "var(--fg-success-primary)", flexShrink: 0 }} />
            )}
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color:
                  kpi.trend === "up"
                    ? "var(--fg-error-primary)"
                    : kpi.trend === "down"
                    ? "var(--fg-success-primary)"
                    : "var(--text-quaternary)",
                lineHeight: "var(--line-height-xs)",
              }}
            >
              {kpi.subtext}
            </span>
          </div>

          {/* Bottom divider + matter count for first card */}
          {i === 0 && (
            <>
              <div
                style={{
                  height: "1px",
                  backgroundColor: "var(--border-primary)",
                  margin: "var(--spacing-xl) calc(-1 * var(--spacing-3xl)) 0",
                }}
              />
              <div
                className="flex items-center justify-between"
                style={{ paddingTop: "var(--spacing-lg)", gap: "var(--spacing-md)" }}
              >
                {[
                  { n: totalMatters, label: "Total", color: "var(--text-quaternary)" },
                  { n: activeMatters, label: "Active", color: "var(--fg-error-primary)" },
                  { n: resolvedMatters, label: "Resolved", color: "var(--fg-success-primary)" },
                ].map((s) => (
                  <div key={s.label} className="flex flex-col items-center" style={{ flex: 1, gap: "var(--spacing-xxs)" }}>
                    <span
                      style={{
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-base)",
                        fontWeight: "var(--font-weight-semibold)",
                        color: s.color,
                        lineHeight: 1.2,
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {s.n}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-tiny)",
                        fontWeight: "var(--font-weight-medium)",
                        color: "var(--text-quaternary)",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        lineHeight: "var(--line-height-tiny)",
                      }}
                    >
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Block 3 — Litigation Exposure / Narrative + Critical Findings      */
/* ------------------------------------------------------------------ */

function ExposureCard({
  summary,
  criticalFindings,
}: {
  summary: string;
  criticalFindings: typeof DOMAIN_DATA["general"]["criticalFindings"];
}) {
  return (
    <motion.div
      className="flex flex-col"
      style={{
        backgroundColor: "var(--bg-primary)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--radius-darrow-xl)",
        boxShadow: "var(--shadow-xs)",
        overflow: "hidden",
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.2 }}
    >
      {/* Section header */}
      <div
        style={{
          padding: "var(--spacing-2xl) var(--spacing-4xl)",
          borderBottom: "1px solid var(--border-primary)",
        }}
      >
        <Overline>Litigation Exposure Overview</Overline>
      </div>

      {/* AI summary */}
      <div
        style={{
          padding: "var(--spacing-3xl) var(--spacing-4xl)",
          borderBottom: "1px solid var(--border-primary)",
          backgroundColor: "var(--bg-brand-primary)",
        }}
      >
        <div className="flex items-start" style={{ gap: "var(--spacing-lg)" }}>
          <Sparkles
            size={14}
            style={{ color: "var(--fg-brand-primary)", flexShrink: 0, marginTop: "3px" }}
          />
          <p
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-secondary)",
              lineHeight: 1.65,
              margin: 0,
            }}
          >
            {summary}
          </p>
        </div>
      </div>

      {/* Critical findings list */}
      <div
        style={{
          padding: "var(--spacing-3xl) var(--spacing-4xl)",
        }}
      >
        <div style={{ marginBottom: "var(--spacing-xl)" }}>
          <Overline>Critical Findings</Overline>
        </div>
        <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
          {criticalFindings.map((f, i) => (
            <motion.div
              key={i}
              className="flex items-start"
              style={{ gap: "var(--spacing-lg)" }}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: 0.28 + i * 0.07 }}
            >
              {/* Red dot */}
              <div
                style={{
                  width: "5px",
                  height: "5px",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: "var(--fg-error-primary)",
                  flexShrink: 0,
                  marginTop: "8px",
                }}
              />
              <p
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-secondary)",
                  lineHeight: 1.65,
                  margin: 0,
                }}
              >
                {f.text}{" "}
                <strong
                  style={{
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--fg-error-primary)",
                  }}
                >
                  {f.highlight}
                </strong>
                {f.suffix}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Block 4 — Geographic & Plaintiff — 2-column                        */
/* ------------------------------------------------------------------ */

function PatternCards({
  geographic,
  plaintiffTypes,
}: {
  geographic: typeof DOMAIN_DATA["general"]["geographic"];
  plaintiffTypes: typeof DOMAIN_DATA["general"]["plaintiffTypes"];
}) {
  return (
    <motion.div
      className="grid grid-cols-2"
      style={{ gap: "var(--spacing-xl)" }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.3 }}
    >
      {/* Jurisdictions */}
      <div
        style={{
          backgroundColor: "var(--bg-primary)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-darrow-xl)",
          boxShadow: "var(--shadow-xs)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "var(--spacing-2xl) var(--spacing-3xl)",
            borderBottom: "1px solid var(--border-primary)",
            display: "flex",
            alignItems: "center",
            gap: "var(--spacing-sm)",
          }}
        >
          <MapPin size={12} style={{ color: "var(--fg-quaternary)" }} />
          <Overline>Top Jurisdictions</Overline>
        </div>
        <div
          className="flex flex-col"
          style={{
            padding: "var(--spacing-3xl)",
            gap: "var(--spacing-xl)",
          }}
        >
          {geographic.map((row, i) => (
            <BarRow
              key={row.jurisdiction}
              label={row.jurisdiction}
              sublabel={`${row.count} · ${row.pct}%`}
              pct={row.pct}
              barColor={
                i === 0
                  ? "var(--fg-error-primary)"
                  : i === 1
                  ? "var(--fg-warning-primary)"
                  : "var(--bg-brand-solid)"
              }
              delay={0.35 + i * 0.06}
            />
          ))}
        </div>
      </div>

      {/* Plaintiff composition */}
      <div
        style={{
          backgroundColor: "var(--bg-primary)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-darrow-xl)",
          boxShadow: "var(--shadow-xs)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "var(--spacing-2xl) var(--spacing-3xl)",
            borderBottom: "1px solid var(--border-primary)",
            display: "flex",
            alignItems: "center",
            gap: "var(--spacing-sm)",
          }}
        >
          <AlertTriangle size={12} style={{ color: "var(--fg-quaternary)" }} />
          <Overline>Plaintiff Composition</Overline>
        </div>
        <div
          className="flex flex-col"
          style={{
            padding: "var(--spacing-3xl)",
            gap: "var(--spacing-xl)",
          }}
        >
          {plaintiffTypes.map((row, i) => (
            <BarRow
              key={row.type}
              label={row.type}
              sublabel={`${row.pct}%`}
              pct={row.pct}
              barColor="var(--bg-brand-solid)"
              delay={0.35 + i * 0.06}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Block 5 — Emerging Risk Signals                                    */
/* ------------------------------------------------------------------ */

function SignalsCard({
  emergingRisks,
  emergingRiskNarrative,
}: {
  emergingRisks: typeof DOMAIN_DATA["general"]["emergingRisks"];
  emergingRiskNarrative: string;
}) {
  return (
    <motion.div
      style={{
        backgroundColor: "var(--bg-primary)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--radius-darrow-xl)",
        boxShadow: "var(--shadow-xs)",
        overflow: "hidden",
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.38 }}
    >
      {/* Header */}
      <div
        style={{
          padding: "var(--spacing-2xl) var(--spacing-4xl)",
          borderBottom: "1px solid var(--border-primary)",
          display: "flex",
          alignItems: "center",
          gap: "var(--spacing-sm)",
        }}
      >
        <Shield size={12} style={{ color: "var(--fg-quaternary)" }} />
        <Overline>Emerging Risk Signals</Overline>
      </div>

      <div
        style={{
          padding: "var(--spacing-3xl) var(--spacing-4xl)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--spacing-2xl)",
        }}
      >
        {/* Tag pills */}
        <div className="flex items-center flex-wrap" style={{ gap: "var(--spacing-sm)" }}>
          {emergingRisks.map((risk) => {
            const t = getRiskTokens(risk.color);
            return (
              <span
                key={risk.label}
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: t.text,
                  backgroundColor: t.bg,
                  border: `1px solid ${t.border}`,
                  padding: "var(--spacing-xs) var(--spacing-lg)",
                  borderRadius: "var(--radius-full)",
                  letterSpacing: "0.01em",
                  lineHeight: "var(--line-height-xs)",
                }}
              >
                {risk.label}
              </span>
            );
          })}
        </div>

        {/* Predictive narrative — warning tint */}
        <div
          className="flex items-start"
          style={{
            padding: "var(--spacing-xl)",
            backgroundColor: "var(--status-warning-bg)",
            border: "1px solid var(--status-warning-border)",
            borderRadius: "var(--radius-darrow-md)",
            gap: "var(--spacing-lg)",
          }}
        >
          <Sparkles
            size={14}
            style={{ color: "var(--fg-warning-primary)", flexShrink: 0, marginTop: "2px" }}
          />
          <p
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-secondary)",
              lineHeight: 1.65,
              margin: 0,
            }}
          >
            {emergingRiskNarrative}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Block 6 — AI Insights & Recommendations                            */
/* ------------------------------------------------------------------ */

function InsightsCard({ insights }: { insights: typeof DOMAIN_DATA["general"]["insights"] }) {
  return (
    <motion.div
      style={{
        backgroundColor: "var(--bg-primary)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--radius-darrow-xl)",
        boxShadow: "var(--shadow-xs)",
        overflow: "hidden",
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.46 }}
    >
      {/* Header */}
      <div
        style={{
          padding: "var(--spacing-2xl) var(--spacing-4xl)",
          borderBottom: "1px solid var(--border-primary)",
          display: "flex",
          alignItems: "center",
          gap: "var(--spacing-sm)",
        }}
      >
        <Sparkles size={12} style={{ color: "var(--fg-quaternary)" }} />
        <Overline>AI Insights &amp; Recommendations</Overline>
      </div>

      <div className="flex flex-col">
        {insights.map((insight, idx) => {
          const isSuccess = insight.variant === "success";
          return (
            <motion.div
              key={insight.title}
              className="flex items-start"
              style={{
                padding: "var(--spacing-2xl) var(--spacing-4xl)",
                gap: "var(--spacing-xl)",
                borderBottom:
                  idx < insights.length - 1 ? "1px solid var(--border-primary)" : "none",
                borderLeft: isSuccess
                  ? "3px solid var(--border-success)"
                  : "3px solid var(--bg-brand-secondary)",
                backgroundColor: isSuccess ? "var(--bg-success-primary)" : "var(--bg-primary)",
              }}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: 0.5 + idx * 0.06 }}
            >
              {/* Icon */}
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "var(--radius-darrow-sm)",
                  backgroundColor: isSuccess ? "var(--status-success-bg)" : "var(--bg-brand-primary)",
                  border: `1px solid ${isSuccess ? "var(--status-success-border)" : "var(--bg-brand-secondary)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: "var(--spacing-xxs)",
                }}
              >
                {isSuccess ? (
                  <CheckCircle2 size={14} style={{ color: "var(--fg-success-primary)" }} />
                ) : (
                  <Sparkles size={14} style={{ color: "var(--fg-brand-primary)" }} />
                )}
              </div>

              {/* Text */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-xs)", flex: 1, minWidth: 0 }}>
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-sm)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-primary)",
                    lineHeight: "var(--line-height-sm)",
                  }}
                >
                  {insight.title}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-sm)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-tertiary)",
                    lineHeight: 1.6,
                  }}
                >
                  {insight.desc}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Root export                                                         */
/* ------------------------------------------------------------------ */

export function BottomLines({ domain }: { domain: LegalDomainId }) {
  const data = DOMAIN_DATA[domain] || DOMAIN_DATA.general;

  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-xl)" }}>
      <CompanyCard company={data.company} />
      <KpiRow
        kpis={data.kpis}
        totalMatters={data.totalMatters}
        activeMatters={data.activeMatters}
        resolvedMatters={data.resolvedMatters}
      />
      <ExposureCard summary={data.summary} criticalFindings={data.criticalFindings} />
      <PatternCards geographic={data.geographic} plaintiffTypes={data.plaintiffTypes} />
      <SignalsCard emergingRisks={data.emergingRisks} emergingRiskNarrative={data.emergingRiskNarrative} />
      <InsightsCard insights={data.insights} />
    </div>
  );
}
