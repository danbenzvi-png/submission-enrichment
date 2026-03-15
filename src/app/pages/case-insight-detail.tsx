import { useParams, useNavigate } from "react-router";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  FileText,
  Scale,
  Building2,
  MapPin,
  Calendar,
  ExternalLink,
} from "lucide-react";
import { Button } from "../components/ui/button";

/* ------------------------------------------------------------------ */
/*  Check detail mock data registry                                    */
/* ------------------------------------------------------------------ */

interface CheckDetail {
  id: string;
  label: string;
  radarName: string;
  detail: string;
  plaintiffs: number;
  estimatedExposure: number;
  likelihood: "High" | "Medium" | "Low";
  jurisdiction: string;
  causeOfAction: string;
  filingDate: string;
  status: string;
  summary: string;
  keyFindings: string[];
  recommendation: string;
}

const CHECK_DETAILS: Record<string, CheckDetail> = {
  c1: {
    id: "c1",
    label: "CCPA Opt-Out Mechanism",
    radarName: "Privacy",
    detail: "No visible opt-out link found on acme.com checkout flow",
    plaintiffs: 100000,
    estimatedExposure: 5000000,
    likelihood: "High",
    jurisdiction: "California",
    causeOfAction: "CCPA",
    filingDate: "Jul 8, 2024",
    status: "Pending",
    summary:
      "Analysis of Acme Corporation's website revealed that the checkout flow does not include a conspicuous 'Do Not Sell My Personal Information' link as required under CCPA \u00a71798.120. The opt-out mechanism is buried three levels deep in the footer privacy settings, which does not meet the 'clear and conspicuous' standard established by the California Attorney General's regulations.",
    keyFindings: [
      "No opt-out link present in checkout flow or cart pages",
      "Privacy settings require 3+ clicks to reach from any product page",
      "Session data is shared with 7 third-party trackers before opt-out is possible",
      "Mobile experience lacks any opt-out mechanism entirely",
      "Estimated 100,000 California consumers affected in past 12 months",
    ],
    recommendation:
      "Implement a persistent, conspicuous opt-out link in the site footer and checkout flow. Deploy a cookie consent management platform (CMP) with California-specific configuration. Conduct a full data mapping exercise to identify all third-party data sharing relationships.",
  },
  c2: {
    id: "c2",
    label: "CIPA (Pen-Register)",
    radarName: "Privacy",
    detail: "Session replay scripts detected without consent disclosure",
    plaintiffs: 250000,
    estimatedExposure: 12500000,
    likelihood: "High",
    jurisdiction: "California",
    causeOfAction: "CIPA (Pen-Register)",
    filingDate: "Sep 14, 2024",
    status: "Ongoing",
    summary:
      "Acme Corporation deploys multiple session replay technologies (Hotjar, FullStory) across its e-commerce platform without adequate disclosure or user consent. Under California's Invasion of Privacy Act \u00a7631, this may constitute illegal wiretapping, as session replay tools capture user keystrokes, mouse movements, and form inputs in real-time \u2014 functionally equivalent to a pen-register device.",
    keyFindings: [
      "Hotjar and FullStory session replay scripts active on all pages",
      "No disclosure in privacy policy about session replay data collection",
      "Keystroke data including partial credit card entries are captured",
      "Estimated 250,000 unique users recorded without consent",
      "Similar cases have resulted in settlements of $5,000\u2013$10,000 per plaintiff class",
    ],
    recommendation:
      "Immediately disable session replay scripts pending legal review. If reinstated, implement explicit opt-in consent with clear disclosure. Add session replay disclosure to the privacy policy and provide an accessible mechanism for users to request deletion of recorded sessions.",
  },
  c5: {
    id: "c5",
    label: "Third-Party Data Sharing",
    radarName: "Privacy",
    detail: "Analytics data shared with 7 third-party trackers",
    plaintiffs: 180000,
    estimatedExposure: 8200000,
    likelihood: "Medium",
    jurisdiction: "Federal",
    causeOfAction: "CCPA",
    filingDate: "Nov 2, 2024",
    status: "Pending",
    summary:
      "Acme Corporation's website shares user behavioral data \u2014 including browsing history, purchase patterns, and device fingerprints \u2014 with seven identified third-party analytics and advertising partners without obtaining explicit consent or providing a conspicuous opt-out mechanism as required under CCPA.",
    keyFindings: [
      "7 third-party trackers identified: Google Analytics, Meta Pixel, TikTok Pixel, Criteo, The Trade Desk, LiveRamp, Oracle Data Cloud",
      "User purchase data is shared with advertising platforms within 24 hours",
      "No data processing agreements (DPAs) found for 3 of 7 partners",
      "Data sharing occurs before users can access privacy settings",
    ],
    recommendation:
      "Audit all third-party data sharing relationships and execute DPAs where missing. Implement a consent management platform to gate third-party scripts. Review and update the privacy policy to accurately reflect all data sharing practices.",
  },
  e1: {
    id: "e1",
    label: "ERISA Plan Compliance",
    radarName: "Employment",
    detail: "401(k) fee structure flagged as potentially excessive",
    plaintiffs: 15000,
    estimatedExposure: 34500000,
    likelihood: "High",
    jurisdiction: "Federal",
    causeOfAction: "ERISA",
    filingDate: "Mar 12, 2024",
    status: "Pending",
    summary:
      "Acme Corporation's 401(k) retirement plan charges total plan expenses of 1.82% of assets, significantly above the industry median of 0.89% for similarly sized plans. The plan's investment menu includes several proprietary fund options with expense ratios exceeding comparable index fund alternatives by 0.5\u20131.2%, suggesting potential breaches of fiduciary duty under ERISA \u00a7404.",
    keyFindings: [
      "Total plan expenses at 1.82% \u2014 more than double the industry median",
      "4 of 12 investment options are proprietary funds with above-market fees",
      "Plan recordkeeper fees have not been competitively bid in 7+ years",
      "Revenue sharing arrangements benefit the plan sponsor, not participants",
      "Approximately 15,000 current and former employees are affected",
    ],
    recommendation:
      "Conduct an immediate fiduciary review of all plan investments and service provider fees. Issue an RFP for recordkeeping services. Replace high-cost proprietary funds with low-cost index alternatives. Engage an independent investment consultant to review the plan's investment policy statement.",
  },
  e5: {
    id: "e5",
    label: "Worker Classification",
    radarName: "Employment",
    detail: "Gig worker classification under review in CA, NY",
    plaintiffs: 8500,
    estimatedExposure: 4100000,
    likelihood: "Medium",
    jurisdiction: "California",
    causeOfAction: "FLSA",
    filingDate: "Jan 18, 2025",
    status: "Ongoing",
    summary:
      "Acme Corporation's use of independent contractors for last-mile delivery and warehouse staffing is under regulatory scrutiny in California and New York. Under California's ABC test (AB5) and New York's proposed freelance protection laws, many of these workers may be misclassified, entitling them to benefits, overtime, and other protections.",
    keyFindings: [
      "Approximately 8,500 workers classified as independent contractors",
      "Workers are required to wear Acme-branded uniforms and follow Acme schedules",
      "Acme provides all equipment and sets delivery routes",
      "Workers cannot sub-contract or work for competitors during shifts",
      "Similar misclassification cases have resulted in per-worker awards of $2,000\u2013$8,000",
    ],
    recommendation:
      "Engage employment counsel to conduct a comprehensive worker classification audit. Consider reclassifying affected workers or restructuring engagement terms to meet independent contractor standards. Establish a compliance monitoring program for ongoing classification decisions.",
  },
  cp3: {
    id: "cp3",
    label: "False Advertising",
    radarName: "Consumer Protection",
    detail: "Two advertising claims under NAD review",
    plaintiffs: 45000,
    estimatedExposure: 2800000,
    likelihood: "Medium",
    jurisdiction: "Federal",
    causeOfAction: "FTC Act \u00a75",
    filingDate: "Oct 5, 2024",
    status: "Pending",
    summary:
      'Two advertising claims made by Acme Corporation are currently under review by the National Advertising Division (NAD). The challenged claims relate to product durability ("lasts 10x longer than competitors") and environmental impact ("100% carbon-neutral manufacturing"), both of which may lack adequate substantiation.',
    keyFindings: [
      '"10x longer" durability claim based on single internal test, not peer-reviewed',
      '"Carbon-neutral" claim does not account for Scope 3 emissions',
      "Competitor NAD referral initiated the review process",
      "Advertising appeared across TV, digital, and social media channels",
      "Estimated 45,000 consumers purchased based on challenged claims",
    ],
    recommendation:
      "Suspend the challenged advertising claims pending NAD resolution. Commission independent testing to substantiate durability claims. Engage a third-party sustainability auditor to validate environmental claims. Establish an advertising review committee to pre-clear future claims.",
  },
  s1: {
    id: "s1",
    label: "SDA \u2013 Stockholder",
    radarName: "Securities",
    detail: "Board compensation under shareholder challenge",
    plaintiffs: 12000,
    estimatedExposure: 22000000,
    likelihood: "Medium",
    jurisdiction: "Delaware",
    causeOfAction: "SDA \u2013 Stockholder",
    filingDate: "Nov 3, 2025",
    status: "Pending",
    summary:
      "A stockholder derivative action has been filed in the Delaware Court of Chancery challenging the Acme Corporation Board of Directors' compensation packages. The complaint alleges that total board compensation \u2014 including equity awards, cash retainers, and perquisites \u2014 exceeds peer median by approximately 340%, constituting corporate waste and breach of fiduciary duty.",
    keyFindings: [
      "Average board member compensation: $1.8M vs. peer median of $420K",
      "CEO compensation package includes $45M in unvested equity awards",
      "Compensation committee lacks fully independent members",
      "No shareholder advisory vote (say-on-pay) conducted in past 3 years",
      "12,000 registered shareholders may be eligible for derivative standing",
    ],
    recommendation:
      "Engage an independent compensation consultant to benchmark board pay. Schedule a shareholder advisory vote on executive compensation. Consider reforming the compensation committee to ensure full independence. Review and potentially restructure equity award vesting schedules.",
  },
  cy1: {
    id: "cy1",
    label: "TOS Arbitration Clause",
    radarName: "Cyber Liability",
    detail: "Arbitration clause may not be enforceable in CA",
    plaintiffs: 320000,
    estimatedExposure: 15800000,
    likelihood: "High",
    jurisdiction: "California",
    causeOfAction: "CIPA (Pen-Register)",
    filingDate: "Aug 22, 2024",
    status: "Ongoing",
    summary:
      "Acme Corporation's Terms of Service contain a mandatory arbitration clause that may not be enforceable under California law. The clause lacks several elements required by the California Supreme Court's Discover Bank test, including mutuality of obligation and adequate consideration. If invalidated, this could expose the company to class action litigation for claims currently subject to individual arbitration.",
    keyFindings: [
      "Arbitration clause is a click-wrap agreement buried in 47-page TOS",
      "No separate opt-out mechanism provided to consumers",
      "Clause lacks mutuality \u2014 Acme retains right to litigate but consumers cannot",
      "California courts have invalidated similar clauses in recent rulings",
      "320,000 California users signed up under the current TOS version",
    ],
    recommendation:
      "Engage consumer litigation counsel to review and revise the arbitration clause. Add a conspicuous opt-out mechanism with a 30-day window. Ensure mutuality of obligation. Consider implementing a standalone arbitration agreement separate from the main TOS.",
  },
  cy2: {
    id: "cy2",
    label: "Data Breach History",
    radarName: "Cyber Liability",
    detail: "2 reported breaches in past 5 years",
    plaintiffs: 450000,
    estimatedExposure: 28000000,
    likelihood: "High",
    jurisdiction: "Federal",
    causeOfAction: "CCPA",
    filingDate: "Feb 14, 2025",
    status: "Ongoing",
    summary:
      "Acme Corporation has experienced two significant data breaches in the past five years, exposing personal information of approximately 450,000 customers. The 2022 breach involved unauthorized access to payment card data through a compromised third-party vendor. The 2024 breach resulted from a phishing attack that compromised employee credentials, leading to exfiltration of customer PII including names, addresses, and Social Security numbers.",
    keyFindings: [
      "2022 breach: 180,000 payment card records exposed via vendor compromise",
      "2024 breach: 270,000 customer PII records exfiltrated via phishing attack",
      "Average notification delay: 72 days (exceeds many state notification requirements)",
      "No multi-factor authentication was in place for compromised systems",
      "Estimated per-record cost: $62 (industry average for retail sector breaches)",
    ],
    recommendation:
      "Implement mandatory multi-factor authentication across all systems. Conduct a comprehensive third-party vendor security assessment. Deploy advanced email security and phishing prevention tools. Establish a 24-hour incident response capability and reduce notification timelines to meet all applicable state requirements.",
  },
  cy5: {
    id: "cy5",
    label: "Sensitive Data Handling",
    radarName: "Cyber Liability",
    detail: "PCI compliance audit overdue by 4 months",
    plaintiffs: 200000,
    estimatedExposure: 9500000,
    likelihood: "Medium",
    jurisdiction: "Federal",
    causeOfAction: "PCI DSS",
    filingDate: "Dec 1, 2024",
    status: "Pending",
    summary:
      "Acme Corporation's PCI DSS compliance audit is overdue by four months, creating both regulatory risk and potential liability exposure. The company processes approximately 2.3 million credit card transactions annually and is classified as a Level 1 merchant, requiring annual on-site assessment by a Qualified Security Assessor (QSA). The lapsed compliance status may trigger penalties from payment card networks and increases exposure in the event of a future breach.",
    keyFindings: [
      "PCI DSS Level 1 compliance certification expired Oct 1, 2024",
      "Last QSA assessment identified 3 critical findings that remain unresolved",
      "Payment card data is stored in environments not meeting PCI requirements",
      "Self-assessment questionnaire submitted in lieu of required QSA audit",
      "200,000 cardholders' data potentially at risk due to compliance gaps",
    ],
    recommendation:
      "Immediately engage a Qualified Security Assessor to conduct the overdue PCI audit. Remediate the 3 outstanding critical findings as a priority. Implement tokenization for payment card storage. Establish a compliance calendar with automated reminders for all regulatory deadlines.",
  },
};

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

const LIKELIHOOD_STYLES: Record<string, { bg: string; border: string; text: string }> = {
  High: { bg: "var(--status-error-bg)", border: "var(--status-error-border)", text: "var(--status-error-text)" },
  Medium: { bg: "var(--status-warning-bg)", border: "var(--status-warning-border)", text: "var(--status-warning-text)" },
  Low: { bg: "var(--status-success-bg)", border: "var(--status-success-border)", text: "var(--status-success-text)" },
};

const STATUS_STYLES: Record<string, { bg: string; border: string; text: string }> = {
  Pending: { bg: "var(--status-pending-bg)", border: "var(--status-pending-border)", text: "var(--status-pending-text)" },
  Ongoing: { bg: "var(--status-info-bg)", border: "var(--status-info-border)", text: "var(--status-info-text)" },
  Settled: { bg: "var(--status-success-bg)", border: "var(--status-success-border)", text: "var(--status-success-text)" },
  Dismissed: { bg: "var(--status-neutral-bg)", border: "var(--status-neutral-border)", text: "var(--status-neutral-text)" },
};

const FONT_INTER = "var(--font-family-base)";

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
/*  Section Label                                                      */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontFamily: FONT_INTER,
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

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export function CaseInsightDetail() {
  const { checkId } = useParams();
  const navigate = useNavigate();

  const check = checkId ? CHECK_DETAILS[checkId] : null;

  if (!check) {
    return (
      <div
        className="flex flex-col items-center justify-center"
        style={{
          minHeight: "400px",
          gap: "var(--spacing-xl)",
          padding: "var(--spacing-4xl)",
        }}
      >
        <AlertTriangle size={48} style={{ color: "var(--fg-quaternary)" }} />
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-base)",
            fontWeight: "var(--font-weight-semibold)",
            color: "var(--text-primary)",
            lineHeight: "var(--line-height-md)",
          }}
        >
          Case Insight Not Found
        </span>
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-normal)",
            color: "var(--text-tertiary)",
            lineHeight: "var(--line-height-sm)",
          }}
        >
          The requested case insight report could not be found.
        </span>
        <Button variant="secondary" onClick={() => navigate("/model-output")}>
          <ArrowLeft size={14} />
          Back to Model Output
        </Button>
      </div>
    );
  }

  const likelihoodStyle = LIKELIHOOD_STYLES[check.likelihood];
  const statusStyle = STATUS_STYLES[check.status] || STATUS_STYLES.Pending;

  return (
    <motion.div
      className="flex flex-col"
      style={{
        maxWidth: "var(--content-max-width-xl)",
        margin: "0 auto",
        width: "100%",
        padding: "var(--spacing-4xl) var(--container-padding-desktop)",
        gap: "var(--spacing-3xl)",
      }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* Back navigation */}
      <button
        className="inline-flex items-center"
        onClick={() => navigate("/model-output")}
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-sm)",
          fontWeight: "var(--font-weight-medium)",
          color: "var(--text-brand-tertiary)",
          lineHeight: "var(--line-height-sm)",
          gap: "var(--spacing-md)",
          backgroundColor: "transparent",
          border: "none",
          cursor: "pointer",
          padding: 0,
          width: "fit-content",
          outline: "none",
        }}
        aria-label="Back to Company Overview"
        onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
        onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
      >
        <ArrowLeft size={16} />
        Back to Company Overview
      </button>

      {/* Page header */}
      <div
        className="flex flex-col"
        style={{
          gap: "var(--spacing-xl)",
          padding: "var(--spacing-3xl)",
          backgroundColor: "var(--bg-primary)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-darrow-xl)",
        }}
      >
        <div className="flex items-start justify-between">
          <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
            <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
              <SectionLabel>{check.radarName} Radar</SectionLabel>
              <span
                style={{
                  width: "4px",
                  height: "4px",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: "var(--fg-quaternary)",
                }}
              />
              <span
                className="inline-flex items-center"
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-medium)",
                  color: statusStyle.text,
                  backgroundColor: statusStyle.bg,
                  border: `1px solid ${statusStyle.border}`,
                  padding: "var(--spacing-xxs) var(--spacing-sm)",
                  borderRadius: "var(--radius-full)",
                  lineHeight: "var(--line-height-xs)",
                }}
              >
                {check.status}
              </span>
            </div>
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xl)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-primary)",
                lineHeight: "var(--line-height-display-xs)",
              }}
            >
              {check.label}
            </span>
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-tertiary)",
                lineHeight: "var(--line-height-sm)",
                maxWidth: "var(--paragraph-max-width)",
              }}
            >
              {check.detail}
            </span>
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-4" style={{ gap: "var(--spacing-lg)" }}>
          {/* Potential Plaintiffs */}
          <div
            className="flex flex-col"
            style={{
              gap: "var(--spacing-xs)",
              padding: "var(--spacing-xl)",
              backgroundColor: "var(--bg-secondary)",
              borderRadius: "var(--radius-darrow-md)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
              <Users size={12} style={{ color: "var(--fg-tertiary)" }} />
              <SectionLabel>Potential Plaintiffs</SectionLabel>
            </div>
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xl)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-primary)",
                lineHeight: "var(--line-height-xl)",
              }}
            >
              {formatPlaintiffs(check.plaintiffs)}
            </span>
          </div>

          {/* Estimated Exposure */}
          <div
            className="flex flex-col"
            style={{
              gap: "var(--spacing-xs)",
              padding: "var(--spacing-xl)",
              backgroundColor: "var(--status-error-bg)",
              borderRadius: "var(--radius-darrow-md)",
              border: "1px solid var(--status-error-border)",
            }}
          >
            <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
              <DollarSign size={12} style={{ color: "var(--fg-error-primary)" }} />
              <SectionLabel>Est. Exposure</SectionLabel>
            </div>
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xl)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-error-primary)",
                lineHeight: "var(--line-height-xl)",
              }}
            >
              Est. {formatExposure(check.estimatedExposure)}
            </span>
          </div>

          {/* Likelihood */}
          <div
            className="flex flex-col"
            style={{
              gap: "var(--spacing-xs)",
              padding: "var(--spacing-xl)",
              backgroundColor: "var(--bg-secondary)",
              borderRadius: "var(--radius-darrow-md)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
              <TrendingUp size={12} style={{ color: "var(--fg-tertiary)" }} />
              <SectionLabel>Likelihood</SectionLabel>
            </div>
            <span
              className="inline-flex items-center"
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: likelihoodStyle.text,
                backgroundColor: likelihoodStyle.bg,
                border: `1px solid ${likelihoodStyle.border}`,
                padding: "var(--spacing-xxs) var(--spacing-sm)",
                borderRadius: "var(--radius-full)",
                lineHeight: "var(--line-height-xs)",
                width: "fit-content",
                marginTop: "var(--spacing-xs)",
              }}
            >
              {check.likelihood}
            </span>
          </div>

          {/* Jurisdiction & Cause */}
          <div
            className="flex flex-col"
            style={{
              gap: "var(--spacing-xs)",
              padding: "var(--spacing-xl)",
              backgroundColor: "var(--bg-secondary)",
              borderRadius: "var(--radius-darrow-md)",
              border: "1px solid var(--border-primary)",
            }}
          >
            <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
              <Scale size={12} style={{ color: "var(--fg-tertiary)" }} />
              <SectionLabel>Jurisdiction</SectionLabel>
            </div>
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-primary)",
                lineHeight: "var(--line-height-sm)",
              }}
            >
              {check.jurisdiction}
            </span>
            <span
              className="inline-flex items-center"
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--status-info-text)",
                backgroundColor: "var(--status-info-bg)",
                border: "1px solid var(--status-info-border)",
                padding: "var(--spacing-xxs) var(--spacing-sm)",
                borderRadius: "var(--radius-full)",
                lineHeight: "var(--line-height-xs)",
                width: "fit-content",
              }}
            >
              {check.causeOfAction}
            </span>
          </div>
        </div>
      </div>

      {/* Case Summary */}
      <motion.div
        className="flex flex-col"
        style={{
          gap: "var(--spacing-xl)",
          padding: "var(--spacing-3xl)",
          backgroundColor: "var(--bg-primary)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-darrow-xl)",
        }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
      >
        <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
          <FileText size={16} style={{ color: "var(--fg-brand-primary)" }} />
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-base)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--text-primary)",
              lineHeight: "var(--line-height-md)",
            }}
          >
            Case Summary
          </span>
        </div>
        <p
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-normal)",
            color: "var(--text-secondary)",
            lineHeight: "var(--line-height-sm)",
            maxWidth: "var(--paragraph-max-width)",
            margin: 0,
          }}
        >
          {check.summary}
        </p>

        {/* Filing metadata */}
        <div className="flex items-center" style={{ gap: "var(--spacing-3xl)" }}>
          <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
            <Calendar size={14} style={{ color: "var(--fg-quaternary)" }} />
            <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)", color: "var(--text-tertiary)", lineHeight: "var(--line-height-xs)" }}>
              Filed {check.filingDate}
            </span>
          </div>
          <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
            <MapPin size={14} style={{ color: "var(--fg-quaternary)" }} />
            <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)", color: "var(--text-tertiary)", lineHeight: "var(--line-height-xs)" }}>
              {check.jurisdiction}
            </span>
          </div>
          <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
            <Building2 size={14} style={{ color: "var(--fg-quaternary)" }} />
            <span style={{ fontFamily: "var(--font-family-base)", fontSize: "var(--text-xs)", fontWeight: "var(--font-weight-normal)", color: "var(--text-tertiary)", lineHeight: "var(--line-height-xs)" }}>
              Acme Corporation
            </span>
          </div>
          <a
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center"
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--text-brand-tertiary)",
              gap: "var(--spacing-xs)",
              textDecoration: "none",
              lineHeight: "var(--line-height-xs)",
            }}
          >
            View Docket <ExternalLink size={12} />
          </a>
        </div>
      </motion.div>

      {/* Key Findings */}
      <motion.div
        className="flex flex-col"
        style={{
          gap: "var(--spacing-xl)",
          padding: "var(--spacing-3xl)",
          backgroundColor: "var(--bg-primary)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-darrow-xl)",
        }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15 }}
      >
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-base)",
            fontWeight: "var(--font-weight-semibold)",
            color: "var(--text-primary)",
            lineHeight: "var(--line-height-md)",
          }}
        >
          Key Findings
        </span>
        <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
          {check.keyFindings.map((finding, idx) => (
            <motion.div
              key={finding}
              className="flex items-start"
              style={{
                padding: "var(--spacing-lg) var(--spacing-xl)",
                backgroundColor: "var(--bg-secondary)",
                border: "1px solid var(--border-primary)",
                borderRadius: "var(--radius-darrow-sm)",
                gap: "var(--spacing-lg)",
              }}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: 0.2 + idx * 0.05 }}
            >
              <div
                className="flex items-center justify-center shrink-0"
                style={{
                  width: "20px",
                  height: "20px",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: "var(--bg-brand-primary)",
                  marginTop: "1px",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-tiny)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-brand-tertiary)",
                    lineHeight: 1,
                  }}
                >
                  {idx + 1}
                </span>
              </div>
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-secondary)",
                  lineHeight: "var(--line-height-sm)",
                }}
              >
                {finding}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Recommendation */}
      <motion.div
        className="flex flex-col"
        style={{
          gap: "var(--spacing-xl)",
          padding: "var(--spacing-3xl)",
          backgroundColor: "var(--bg-brand-primary)",
          border: "1px solid var(--bg-brand-secondary)",
          borderRadius: "var(--radius-darrow-xl)",
        }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2 }}
      >
        <span
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-base)",
            fontWeight: "var(--font-weight-semibold)",
            color: "var(--text-brand-secondary)",
            lineHeight: "var(--line-height-md)",
          }}
        >
          Recommendation
        </span>
        <p
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-normal)",
            color: "var(--text-secondary)",
            lineHeight: "var(--line-height-sm)",
            maxWidth: "var(--paragraph-max-width)",
            margin: 0,
          }}
        >
          {check.recommendation}
        </p>
      </motion.div>
    </motion.div>
  );
}