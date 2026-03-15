/* ------------------------------------------------------------------ */
/*  Company Overview — Model Output Block 6                            */
/*                                                                      */
/*  Features:                                                           */
/*  - Entity-level toggle: View aggregated data or individual entity   */
/*  - Parent/Subsidiary support: Shows findings for each entity        */
/*  - Mock data variations: Each entity has unique exposure patterns   */
/*  - Exposure Data Map: Interactive radar-based risk visualization    */
/*  - Loss History Dashboard: Historical litigation and compliance     */
/* ------------------------------------------------------------------ */

import { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  ChevronDown,
  Users,
  DollarSign,
  TrendingUp,
  ArrowRight,
  ChevronsUp,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ResponsiveLine } from "@nivo/line";
import { ResponsivePie } from "@nivo/pie";
import { ResponsiveBar } from "@nivo/bar";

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

/* ------------------------------------------------------------------ */
/*  Entity Selection Types                                             */
/* ------------------------------------------------------------------ */

type EntityId = "aggregated" | "parent-1" | "named-1" | "sub-1" | "sub-2" | "sub-4" | "sub-5" | "sub-6";

interface EntityOption {
  id: EntityId;
  name: string;
  shortName: string;
}

const ENTITY_OPTIONS: EntityOption[] = [
  { id: "aggregated", name: "Aggregated View", shortName: "Aggregated" },
  { id: "parent-1", name: "Acme Global Holdings Inc.", shortName: "Holdings" },
  { id: "named-1", name: "Acme Corporation Inc.", shortName: "Corporation" },
  { id: "sub-1", name: "Acme Manufacturing Co.", shortName: "Manufacturing" },
  { id: "sub-2", name: "Acme Materials Inc.", shortName: "Materials" },
  { id: "sub-4", name: "Acme Technologies Corp.", shortName: "Technologies" },
  { id: "sub-5", name: "Acme Industrial Solutions Ltd.", shortName: "Industrial" },
  { id: "sub-6", name: "Acme Asia-Pacific Pty Ltd.", shortName: "Asia-Pacific" },
];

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
/*  Mock: Exposure Radars                                              */
/* ------------------------------------------------------------------ */

// Aggregated data (current default)
const EXPOSURE_RADARS_AGGREGATED: ExposureRadar[] = [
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
    label: "EMPLOYMENT",
    riskLevel: "medium",
    description: "Employment practices and labor law compliance",
    checks: [
      { id: "e1", label: "ERISA Plan Compliance", passed: false, detail: "401(k) fee structure flagged as potentially excessive", plaintiffs: 15000, estimatedExposure: 34500000, likelihood: "High" },
      { id: "e2", label: "FLSA Wage & Hour", passed: true, detail: "Overtime policies compliant with federal standards" },
      { id: "e3", label: "OSHA Violations", passed: true, detail: "No open OSHA citations in past 3 years" },
      { id: "e4", label: "Discrimination Claims", passed: true, detail: "EEOC filings below industry average" },
      { id: "e5", label: "Worker Classification", passed: false, detail: "Gig worker classification under review in CA, NY", plaintiffs: 8500, estimatedExposure: 4100000, likelihood: "Medium" },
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
      { id: "s1", label: "SDA \u2013 Stockholder", passed: false, detail: "Board compensation under shareholder challenge", plaintiffs: 12000, estimatedExposure: 22000000, likelihood: "Medium" },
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

// Entity-specific exposure data
function getExposureRadarsForEntity(entityId: EntityId): ExposureRadar[] {
  // Return specific variations for each entity
  switch (entityId) {
    case "aggregated":
      return EXPOSURE_RADARS_AGGREGATED;
    
    case "parent-1": // Acme Global Holdings Inc.
      return [
        {
          id: "securities",
          label: "SECURITIES",
          riskLevel: "high",
          description: "Securities litigation and shareholder action risk",
          checks: [
            { id: "s1", label: "SDA – Stockholder", passed: false, detail: "Board compensation under shareholder challenge", plaintiffs: 8500, estimatedExposure: 18500000, likelihood: "High" },
            { id: "s2", label: "Securities Fraud", passed: false, detail: "Q3 earnings restatement flagged by institutional investors", plaintiffs: 12000, estimatedExposure: 42000000, likelihood: "High" },
            { id: "s3", label: "Insider Trading", passed: true, detail: "SEC Form 4 filings timely" },
            { id: "s4", label: "Proxy Statement Compliance", passed: true, detail: "Proxy filings meet all disclosure requirements" },
          ],
        },
        {
          id: "employment",
          label: "EMPLOYMENT",
          riskLevel: "medium",
          description: "Employment practices and labor law compliance",
          checks: [
            { id: "e1", label: "ERISA Plan Compliance", passed: false, detail: "401(k) fee structure flagged as potentially excessive", plaintiffs: 9200, estimatedExposure: 22000000, likelihood: "High" },
            { id: "e2", label: "FLSA Wage & Hour", passed: true, detail: "Overtime policies compliant with federal standards" },
            { id: "e4", label: "Discrimination Claims", passed: true, detail: "EEOC filings below industry average" },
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
          ],
        },
      ];
    
    case "named-1": // Acme Corporation Inc. (main entity)
      return [
        {
          id: "privacy",
          label: "PRIVACY",
          riskLevel: "high",
          description: "Privacy & data-handling compliance across online retail presence",
          checks: [
            { id: "c1", label: "CCPA Opt-Out Mechanism", passed: false, detail: "No visible opt-out link found on acme.com checkout flow", plaintiffs: 85000, estimatedExposure: 4200000, likelihood: "High" },
            { id: "c2", label: "CIPA (Pen-Register)", passed: false, detail: "Session replay scripts detected without consent disclosure", plaintiffs: 210000, estimatedExposure: 10500000, likelihood: "High" },
            { id: "c3", label: "VPPA Compliance", passed: true, detail: "No video streaming content identified" },
            { id: "c5", label: "Third-Party Data Sharing", passed: false, detail: "Analytics data shared with 7 third-party trackers", plaintiffs: 150000, estimatedExposure: 6800000, likelihood: "Medium" },
          ],
        },
        {
          id: "employment",
          label: "EMPLOYMENT",
          riskLevel: "medium",
          description: "Employment practices and labor law compliance",
          checks: [
            { id: "e1", label: "ERISA Plan Compliance", passed: false, detail: "401(k) fee structure flagged as potentially excessive", plaintiffs: 7800, estimatedExposure: 18200000, likelihood: "High" },
            { id: "e2", label: "FLSA Wage & Hour", passed: true, detail: "Overtime policies compliant with federal standards" },
            { id: "e5", label: "Worker Classification", passed: false, detail: "Gig worker classification under review in CA, NY", plaintiffs: 5200, estimatedExposure: 2500000, likelihood: "Medium" },
          ],
        },
        {
          id: "consumer",
          label: "CONSUMER\\nPROTECTION",
          riskLevel: "emerging",
          description: "Consumer protection and deceptive practices exposure",
          checks: [
            { id: "cp3", label: "False Advertising", passed: false, detail: "Two advertising claims under NAD review", plaintiffs: 38000, estimatedExposure: 2300000, likelihood: "Medium" },
            { id: "cp1", label: "Deceptive Pricing", passed: true, detail: "Pricing practices comply with FTC guidelines" },
          ],
        },
      ];
    
    case "sub-1": // Acme Manufacturing Co.
      return [
        {
          id: "employment",
          label: "EMPLOYMENT",
          riskLevel: "high",
          description: "Employment practices and labor law compliance",
          checks: [
            { id: "e2", label: "FLSA Wage & Hour", passed: false, detail: "Overtime calculation errors detected in payroll system", plaintiffs: 2800, estimatedExposure: 8400000, likelihood: "High" },
            { id: "e3", label: "OSHA Violations", passed: false, detail: "2 open OSHA citations from Q4 2025 inspection", plaintiffs: 1200, estimatedExposure: 3200000, likelihood: "Medium" },
            { id: "e4", label: "Discrimination Claims", passed: true, detail: "EEOC filings below industry average" },
          ],
        },
        {
          id: "consumer",
          label: "CONSUMER\\nPROTECTION",
          riskLevel: "medium",
          description: "Consumer protection and deceptive practices exposure",
          checks: [
            { id: "cp2", label: "Product Liability", passed: false, detail: "3 product recalls in past 18 months", plaintiffs: 12000, estimatedExposure: 5600000, likelihood: "Medium" },
            { id: "cp1", label: "Deceptive Pricing", passed: true, detail: "Pricing practices comply with FTC guidelines" },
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
          ],
        },
      ];
    
    case "sub-2": // Acme Materials Inc.
      return [
        {
          id: "employment",
          label: "EMPLOYMENT",
          riskLevel: "medium",
          description: "Employment practices and labor law compliance",
          checks: [
            { id: "e3", label: "OSHA Violations", passed: false, detail: "Chemical handling violations cited in TX facility", plaintiffs: 850, estimatedExposure: 2100000, likelihood: "Medium" },
            { id: "e2", label: "FLSA Wage & Hour", passed: true, detail: "Overtime policies compliant with federal standards" },
            { id: "e4", label: "Discrimination Claims", passed: true, detail: "EEOC filings below industry average" },
          ],
        },
        {
          id: "consumer",
          label: "CONSUMER\\nPROTECTION",
          riskLevel: "low",
          description: "Consumer protection and deceptive practices exposure",
          checks: [
            { id: "cp1", label: "Deceptive Pricing", passed: true, detail: "Pricing practices comply with FTC guidelines" },
            { id: "cp2", label: "Product Liability", passed: true, detail: "Product recall rate within industry norms" },
          ],
        },
      ];
    
    case "sub-4": // Acme Technologies Corp.
      return [
        {
          id: "privacy",
          label: "PRIVACY",
          riskLevel: "high",
          description: "Privacy & data-handling compliance for software products",
          checks: [
            { id: "c1", label: "CCPA Opt-Out Mechanism", passed: false, detail: "Mobile app lacks CCPA opt-out functionality", plaintiffs: 95000, estimatedExposure: 4800000, likelihood: "High" },
            { id: "c2", label: "CIPA (Pen-Register)", passed: false, detail: "Analytics SDK transmits PII without user consent", plaintiffs: 180000, estimatedExposure: 9000000, likelihood: "High" },
            { id: "c4", label: "Cookie Banner", passed: true, detail: "Cookie consent banner present on all pages" },
          ],
        },
        {
          id: "cyber",
          label: "CYBER\\nLIABILITY",
          riskLevel: "medium",
          description: "Cybersecurity posture and data breach risk assessment",
          checks: [
            { id: "cy2", label: "Data Breach History", passed: false, detail: "Minor breach disclosed in Q2 2025 affecting 45K users", plaintiffs: 45000, estimatedExposure: 2800000, likelihood: "Medium" },
            { id: "cy3", label: "Encryption Standards", passed: true, detail: "TLS 1.3 across all customer-facing endpoints" },
            { id: "cy4", label: "Incident Response Plan", passed: true, detail: "IR plan documented and tested annually" },
          ],
        },
        {
          id: "patent",
          label: "PATENT\\nINFRINGEMENT",
          riskLevel: "medium",
          description: "Intellectual property and patent infringement risk",
          checks: [
            { id: "p1", label: "Active Patent Disputes", passed: false, detail: "1 pending patent litigation with competitor", plaintiffs: 1, estimatedExposure: 12000000, likelihood: "Medium" },
            { id: "p2", label: "IP Portfolio Review", passed: true, detail: "Patent portfolio adequately maintained" },
          ],
        },
      ];
    
    case "sub-5": // Acme Industrial Solutions Ltd.
      return [
        {
          id: "employment",
          label: "EMPLOYMENT",
          riskLevel: "medium",
          description: "Employment practices and labor law compliance",
          checks: [
            { id: "e4", label: "Discrimination Claims", passed: false, detail: "2 active EEOC complaints filed in UK operations", plaintiffs: 450, estimatedExposure: 1800000, likelihood: "Medium" },
            { id: "e2", label: "FLSA Wage & Hour", passed: true, detail: "Overtime policies compliant with UK standards" },
            { id: "e3", label: "OSHA Violations", passed: true, detail: "No open HSE citations in past 3 years" },
          ],
        },
        {
          id: "consumer",
          label: "CONSUMER\\nPROTECTION",
          riskLevel: "low",
          description: "Consumer protection and deceptive practices exposure",
          checks: [
            { id: "cp1", label: "Deceptive Pricing", passed: true, detail: "Pricing practices comply with UK CMA guidelines" },
            { id: "cp2", label: "Product Liability", passed: true, detail: "Product recall rate within industry norms" },
          ],
        },
      ];
    
    case "sub-6": // Acme Asia-Pacific Pty Ltd.
      return [
        {
          id: "privacy",
          label: "PRIVACY",
          riskLevel: "medium",
          description: "Privacy & data-handling compliance under Australian Privacy Act",
          checks: [
            { id: "c1", label: "Australian Privacy Act Compliance", passed: false, detail: "Privacy Policy requires updates for APPs compliance", plaintiffs: 18000, estimatedExposure: 900000, likelihood: "Medium" },
            { id: "c3", label: "Cross-Border Data Transfer", passed: true, detail: "Data localization requirements met" },
            { id: "c4", label: "Consent Management", passed: true, detail: "Consent mechanisms compliant" },
          ],
        },
        {
          id: "employment",
          label: "EMPLOYMENT",
          riskLevel: "low",
          description: "Employment practices and labor law compliance",
          checks: [
            { id: "e2", label: "Fair Work Act Compliance", passed: true, detail: "Wage and hour policies meet Australian standards" },
            { id: "e4", label: "Discrimination Claims", passed: true, detail: "No active Fair Work Commission complaints" },
          ],
        },
      ];
    
    default:
      return EXPOSURE_RADARS_AGGREGATED;
  }
}

/* ------------------------------------------------------------------ */
/*  Mock: Loss History Data                                            */
/* ------------------------------------------------------------------ */

const VOLUME_DATA = [
  { id: "vol-2019", year: "2019", cases: 12 },
  { id: "vol-2020", year: "2020", cases: 9 },
  { id: "vol-2021", year: "2021", cases: 14 },
  { id: "vol-2022", year: "2022", cases: 8 },
  { id: "vol-2023", year: "2023", cases: 11 },
  { id: "vol-2024", year: "2024", cases: 10 },
  { id: "vol-2025", year: "2025", cases: 7 },
];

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
  { name: "Shareholder Derivative Suit", jurisdiction: "Delaware", cause: "SDA \u2013 Stockholder", filingDate: "Nov 3, 2025" },
];

const REGULATORY_FINES = [
  { agency: "FTC", reason: "Deceptive advertising practices", amount: "$2.1M", year: "2023" },
  { agency: "OSHA", reason: "Workplace safety violations \u2014 distribution center", amount: "$850K", year: "2021" },
  { agency: "California AG", reason: "CCPA compliance failure", amount: "$1.8M", year: "2024" },
];

/* ------------------------------------------------------------------ */
/*  Section Label Helper                                               */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <span style={sectionLabelStyle()}>{children}</span>;
}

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
  boxShadow: "var(--shadow-xs)",
  transition: `border-color var(--transition-fast), box-shadow var(--transition-fast)`,
};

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
        <div className="flex items-center shrink-0" style={{ gap: "var(--spacing-md)" }}>
          <span
            className="inline-flex items-center"
            style={badgeStyle(
              check.passed ? "var(--status-success-bg)" : "var(--status-error-bg)",
              check.passed ? "var(--status-success-border)" : "var(--status-error-border)",
              check.passed ? "var(--status-success-text)" : "var(--status-error-text)",
            )}
          >
            {check.passed ? "Pass" : "Fail"}
          </span>
          {hasExposureData && (
            <ChevronDown
              size={14}
              style={{
                color: "var(--fg-quaternary)",
                transition: `transform var(--transition-normal)`,
                transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          )}
        </div>
      </div>

      {/* Expandable exposure detail */}
      <AnimatePresence initial={false}>
        {isExpanded && hasExposureData && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <div
              style={{
                padding: "0 var(--spacing-xl) var(--spacing-xl) var(--spacing-xl)",
                marginLeft: "calc(16px + var(--spacing-lg))",
              }}
            >
              <div
                className="grid"
                style={{
                  gridTemplateColumns: "1fr 1fr 1fr 1fr",
                  gap: "var(--spacing-lg)",
                  padding: "var(--spacing-xl)",
                  backgroundColor: "var(--status-error-bg)",
                  borderRadius: "var(--radius-darrow-md)",
                  border: "1px solid var(--status-error-border)",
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Exposure Data Map Widget                                           */
/* ------------------------------------------------------------------ */

function ExposureDataMap({ selectedEntity }: { selectedEntity: EntityId }) {
  const [expandedRadar, setExpandedRadar] = useState<string | null>(null);
  const [expandedChecks, setExpandedChecks] = useState<Set<string>>(new Set());
  const navigate = useNavigate();
  
  // Get entity-specific exposure radars
  const EXPOSURE_RADARS = getExposureRadarsForEntity(selectedEntity);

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
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <span style={textStyle("base", "semibold", "text-primary", "md")}>
          Exposure Data Map
        </span>
        <span style={textStyle("xs", "medium", "text-quaternary", "xs")}>
          {EXPOSURE_RADARS.length} radars scanned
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
          const radar = EXPOSURE_RADARS.find((r) => r.id === expandedRadar)!;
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
                backgroundColor: "var(--bg-primary-alt)",
                border: "1px solid var(--border-secondary)",
                borderRadius: "var(--radius-darrow-md)",
                gap: "var(--spacing-xl)",
                boxShadow: `inset 0 1px 0 var(--white-alpha-70)`,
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
  const cards = [
    { label: "Total Matters", value: "71", sub: "(Federal & State Cases, Regulatory Actions)" },
    { label: "Avg Cost / Year", value: "$18.2M", sub: "(Across the past 5 years)" },
    { label: "Peak Single Exposure", value: "$34.5M", sub: "(ERISA Class Action \u2014 Pending)" },
  ];
  return (
    <div className="grid grid-cols-3" style={{ gap: "var(--spacing-xl)" }}>
      {cards.map((c, i) => (
        <motion.div
          key={c.label}
          className="flex flex-col items-center"
          style={{
            padding: "var(--spacing-2xl)",
            backgroundColor: "var(--bg-brand-primary)",
            border: "1px solid var(--bg-brand-secondary)",
            borderRadius: "var(--radius-darrow-md)",
            boxShadow: "var(--shadow-xs)",
            gap: "var(--spacing-xs)",
          }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 * i }}
        >
          <span
            style={{
              ...sectionLabelStyle(),
              color: "var(--text-brand-tertiary)",
            }}
          >
            {c.label}
          </span>
          <span style={{ ...textStyle("2xl", "semibold", "text-brand-secondary", "2xl"), letterSpacing: "-0.02em" }}>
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
        </motion.div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Custom Recharts tooltip                                            */
/* ------------------------------------------------------------------ */

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        backgroundColor: "var(--bg-primary)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--radius-darrow-md)",
        padding: "var(--spacing-md) var(--spacing-lg)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <span style={textStyle("xs", "semibold", "text-primary", "xs")}>
        {label}
      </span>
      {payload.map((p: any, i: number) => (
        <div key={`${p.dataKey}-${p.name}-${i}`} style={textStyle("xs", "normal", "text-tertiary", "xs")}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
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
        boxShadow: "var(--shadow-xs)",
        transition: `border-color var(--transition-fast), box-shadow var(--transition-fast)`,
        cursor: "default",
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
/*  Chart axis tick style                                              */
/* ------------------------------------------------------------------ */

const CHART_TICK = {
  fontFamily: "var(--font-family-base)",
  fontSize: 11,
  fill: "var(--text-quaternary)",
};

/* ------------------------------------------------------------------ */
/*  Loss History Dashboard                                             */
/* ------------------------------------------------------------------ */

function LossHistoryDashboard({ selectedEntity }: { selectedEntity: EntityId }) {
  // In a real app, this would also vary by entity. For now, keeping same data.
  return (
    <motion.div
      key={`loss-history-${selectedEntity}`}
      className="flex flex-col"
      style={{
        ...CARD_BASE,
        padding: "var(--spacing-3xl)",
        gap: "var(--spacing-3xl)",
      }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <span style={textStyle("base", "semibold", "text-primary", "md")}>
        Company Loss History
      </span>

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
          <SectionLabel>Legal Procedures Volume</SectionLabel>
          <div key={`volume-chart-${selectedEntity}`} style={{ width: "100%", height: 220 }}>
            <ResponsiveLine
              data={[
                {
                  id: "Cases",
                  data: VOLUME_DATA.map(d => ({ x: d.year, y: d.cases }))
                }
              ]}
              margin={{ top: 20, right: 30, bottom: 50, left: 50 }}
              xScale={{ type: "point" }}
              yScale={{ type: "linear", min: 0, max: "auto" }}
              curve="monotoneX"
              axisTop={null}
              axisRight={null}
              axisBottom={{
                tickSize: 5,
                tickPadding: 5,
                tickRotation: 0,
              }}
              axisLeft={{
                tickSize: 5,
                tickPadding: 5,
                tickRotation: 0,
              }}
              enableGridX={false}
              enableGridY={true}
              gridYValues={5}
              colors={["var(--chart-1)"]}
              lineWidth={2}
              pointSize={8}
              pointColor={{ from: "color" }}
              pointBorderWidth={2}
              pointBorderColor={{ from: "serieColor" }}
              enableArea={true}
              areaOpacity={0.2}
              useMesh={true}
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
          <div key={`financial-domain-chart-${selectedEntity}`} style={{ width: "100%", height: 200 }}>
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
              <tr style={{ backgroundColor: "var(--bg-primary-alt)" }}>
                {["Agency", "Reason", "Amount", "Year"].map((h) => (
                  <th
                    key={h}
                    style={{
                      ...textStyle("xs", "semibold", "text-quaternary", "xs"),
                      textAlign: "left",
                      padding: "var(--spacing-lg) var(--spacing-xl)",
                      borderBottom: "1px solid var(--border-secondary)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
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
                    transition: "background-color 0.1s ease",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--bg-brand-primary)"; }}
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
              backgroundColor: "var(--bg-primary-alt)",
              borderRadius: "var(--radius-darrow-md)",
              border: "1px solid var(--border-secondary)",
              boxShadow: "var(--shadow-xs)",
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
              Drawing on historical patterns {"\u2014"} and acknowledging confidentiality limits and arbitration blind spots {"\u2014"} we estimate 5 cases next year, including approximately 35{"\u2013"}40% in employment issues, 25% in privacy/data disputes, and the rest in consumer-protection or miscellaneous matters. We expect individuals and regulatory agencies to remain the primary plaintiffs. Last, legacy ERISA claims, unresolved disputes, and ongoing shareholder inquiry will continue to shape exposure.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Entity Selector Component                                          */
/* ------------------------------------------------------------------ */

function EntitySelector({
  selectedEntity,
  onSelectEntity,
}: {
  selectedEntity: EntityId;
  onSelectEntity: (id: EntityId) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = ENTITY_OPTIONS.find((opt) => opt.id === selectedEntity)!;

  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-md)", position: "relative" }}>
      <div className="flex items-center justify-between">
        <SectionLabel>Entity View</SectionLabel>
        <button
          className="flex items-center"
          onClick={() => setIsOpen(!isOpen)}
          style={{
            padding: "var(--spacing-md) var(--spacing-xl)",
            backgroundColor: "var(--bg-primary)",
            border: "1px solid var(--border-secondary)",
            borderRadius: "var(--radius-darrow-md)",
            cursor: "pointer",
            gap: "var(--spacing-md)",
            minWidth: "240px",
            transition: `border-color var(--transition-fast), box-shadow var(--transition-fast)`,
            outline: "none",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--border-brand)";
            e.currentTarget.style.boxShadow = "var(--shadow-xs)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border-secondary)";
            e.currentTarget.style.boxShadow = "none";
          }}
          onFocus={(e) => {
            e.currentTarget.style.boxShadow = "var(--focus-ring)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.boxShadow = "none";
          }}
          aria-label="Select entity view"
          aria-expanded={isOpen}
        >
          <span
            style={{
              flex: 1,
              textAlign: "left",
              ...textStyle("sm", "medium", "text-primary", "sm"),
            }}
          >
            {selectedOption.name}
          </span>
          <ChevronDown
            size={16}
            style={{
              color: "var(--fg-quaternary)",
              transition: `transform var(--transition-normal)`,
              transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            }}
          />
        </button>
      </div>

      {/* Dropdown menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 40,
              }}
              onClick={() => setIsOpen(false)}
            />
            
            {/* Menu */}
            <motion.div
              className="flex flex-col"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              style={{
                position: "absolute",
                top: "calc(100% + var(--spacing-xs))",
                right: 0,
                minWidth: "320px",
                maxHeight: "400px",
                overflowY: "auto",
                backgroundColor: "var(--bg-primary)",
                border: "1px solid var(--border-primary)",
                borderRadius: "var(--radius-darrow-md)",
                boxShadow: "var(--shadow-lg)",
                zIndex: 50,
                padding: "var(--spacing-xs)",
              }}
            >
              {ENTITY_OPTIONS.map((option) => {
                const isSelected = option.id === selectedEntity;
                return (
                  <button
                    key={option.id}
                    onClick={() => {
                      onSelectEntity(option.id);
                      setIsOpen(false);
                    }}
                    style={{
                      padding: "var(--spacing-md) var(--spacing-lg)",
                      backgroundColor: isSelected
                        ? "var(--bg-brand-primary)"
                        : "transparent",
                      border: "none",
                      borderRadius: "var(--radius-darrow-sm)",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: `background-color 0.1s ease`,
                      outline: "none",
                      ...textStyle("sm", isSelected ? "semibold" : "normal", isSelected ? "text-brand-secondary" : "text-secondary", "sm"),
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.boxShadow = "var(--focus-ring)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.boxShadow = "none";
                    }}
                    aria-label={`Select ${option.name}`}
                  >
                    {option.name}
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Company Overview Component                                    */
/* ------------------------------------------------------------------ */

export function CompanyOverview({ selectedEntity = "aggregated" }: { selectedEntity?: EntityId }) {
  const selectedOption = ENTITY_OPTIONS.find((opt) => opt.id === selectedEntity)!;
  const isAggregated = selectedEntity === "aggregated";

  return (
    <motion.div
      className="flex flex-col"
      style={{ gap: "var(--spacing-3xl)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      key={`company-overview-${selectedEntity}`}
    >
      {/* Only show Exposure Data Map - Loss History moved to Back tab */}
      <ExposureDataMap selectedEntity={selectedEntity} />
    </motion.div>
  );
}
