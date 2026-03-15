import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  X,
  Plus,
  Search,
  Building2,
  Users,
  MapPin,
  TrendingUp,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Undo2,
  GripVertical,
  Filter,
  Minus,
  RotateCcw,
  Copy,
  Download,
  Scale,
  Globe,
  Briefcase,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ProgressStepper } from "../components/progress-stepper";
import { Button } from "../components/ui/button";
import { useEnableDraftActions } from "../components/draft-context";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface MatchBreakdown {
  industry: number;
  revenueProximity: number;
  geography: number;
  employees: number;
  legalExposure: number;
}

interface PeerCompany {
  id: string;
  name: string;
  ticker: string | null;
  industry: string;
  revenue: string;
  employees: string;
  location: string;
  matchScore: number;
  included: boolean;
  ownership: "Public" | "Private";
  matchBreakdown: MatchBreakdown;
  sicCode: string;
  naicsCode: string;
  litigationSummary: string;
  marketCap: string;
  founded: string;
}

/* ------------------------------------------------------------------ */
/*  Mock Data                                                          */
/* ------------------------------------------------------------------ */

const MOCK_PEERS: PeerCompany[] = [
  {
    id: "1",
    name: "Illinois Tool Works Inc.",
    ticker: "ITW",
    industry: "Industrial Machinery",
    revenue: "Est. $16.1B",
    employees: "46K",
    location: "Glenview, IL",
    matchScore: 96,
    included: true,
    ownership: "Public",
    matchBreakdown: { industry: 98, revenueProximity: 88, geography: 97, employees: 92, legalExposure: 96 },
    sicCode: "3559",
    naicsCode: "333249",
    litigationSummary: "8 active cases; 2 product liability class actions, ERISA fiduciary breach, patent infringement.",
    marketCap: "Est. $78.4B",
    founded: "1912",
  },
  {
    id: "2",
    name: "Parker Hannifin Corp.",
    ticker: "PH",
    industry: "Industrial Machinery",
    revenue: "Est. $19.1B",
    employees: "62K",
    location: "Cleveland, OH",
    matchScore: 93,
    included: true,
    ownership: "Public",
    matchBreakdown: { industry: 97, revenueProximity: 85, geography: 95, employees: 88, legalExposure: 91 },
    sicCode: "3492",
    naicsCode: "332912",
    litigationSummary: "6 active cases; environmental remediation, asbestos liability, securities class action.",
    marketCap: "Est. $82.3B",
    founded: "1917",
  },
  {
    id: "3",
    name: "Dover Corporation",
    ticker: "DOV",
    industry: "Industrial Equipment",
    revenue: "Est. $8.4B",
    employees: "25K",
    location: "Downers Grove, IL",
    matchScore: 91,
    included: true,
    ownership: "Public",
    matchBreakdown: { industry: 96, revenueProximity: 92, geography: 93, employees: 86, legalExposure: 88 },
    sicCode: "3559",
    naicsCode: "333249",
    litigationSummary: "4 active cases; product liability, patent dispute, wage & hour collective action.",
    marketCap: "Est. $24.6B",
    founded: "1955",
  },
  {
    id: "4",
    name: "Nordson Corporation",
    ticker: "NDSN",
    industry: "Special Industry Machinery",
    revenue: "Est. $2.7B",
    employees: "8.1K",
    location: "Westlake, OH",
    matchScore: 89,
    included: true,
    ownership: "Public",
    matchBreakdown: { industry: 95, revenueProximity: 94, geography: 90, employees: 82, legalExposure: 84 },
    sicCode: "3559",
    naicsCode: "333249",
    litigationSummary: "2 active cases; patent infringement, shareholder derivative suit.",
    marketCap: "Est. $14.8B",
    founded: "1954",
  },
  {
    id: "5",
    name: "Roper Technologies Inc.",
    ticker: "ROP",
    industry: "Diversified Industrials",
    revenue: "Est. $6.3B",
    employees: "18K",
    location: "Sarasota, FL",
    matchScore: 86,
    included: true,
    ownership: "Public",
    matchBreakdown: { industry: 88, revenueProximity: 89, geography: 86, employees: 80, legalExposure: 85 },
    sicCode: "3559",
    naicsCode: "333249",
    litigationSummary: "3 active cases; securities class action, antitrust, employment discrimination.",
    marketCap: "Est. $57.2B",
    founded: "1981",
  },
  {
    id: "6",
    name: "Graco Inc.",
    ticker: "GGG",
    industry: "Fluid Handling Equipment",
    revenue: "Est. $2.2B",
    employees: "4.1K",
    location: "Minneapolis, MN",
    matchScore: 84,
    included: true,
    ownership: "Public",
    matchBreakdown: { industry: 90, revenueProximity: 93, geography: 88, employees: 72, legalExposure: 78 },
    sicCode: "3561",
    naicsCode: "333911",
    litigationSummary: "1 active case; product liability claim related to industrial equipment failure.",
    marketCap: "Est. $15.9B",
    founded: "1926",
  },
  {
    id: "7",
    name: "Kennametal Inc.",
    ticker: "KMT",
    industry: "Cutting Tools & Tooling",
    revenue: "Est. $2.0B",
    employees: "8.9K",
    location: "Pittsburgh, PA",
    matchScore: 81,
    included: true,
    ownership: "Public",
    matchBreakdown: { industry: 85, revenueProximity: 94, geography: 82, employees: 78, legalExposure: 68 },
    sicCode: "3545",
    naicsCode: "333515",
    litigationSummary: "2 active cases; environmental compliance, ERISA fiduciary duty claim.",
    marketCap: "Est. $3.4B",
    founded: "1938",
  },
  {
    id: "8",
    name: "Danaher Corporation",
    ticker: "DHR",
    industry: "Diversified Industrials",
    revenue: "Est. $23.9B",
    employees: "63K",
    location: "Washington, DC",
    matchScore: 78,
    included: false,
    ownership: "Public",
    matchBreakdown: { industry: 82, revenueProximity: 72, geography: 85, employees: 74, legalExposure: 80 },
    sicCode: "3559",
    naicsCode: "333249",
    litigationSummary: "9 active cases; environmental remediation, securities fraud, product liability multi-district litigation.",
    marketCap: "Est. $186.4B",
    founded: "1969",
  },
  {
    id: "9",
    name: "IDEX Corporation",
    ticker: "IEX",
    industry: "Pumps & Flow Control",
    revenue: "Est. $3.3B",
    employees: "8.5K",
    location: "Lake Forest, IL",
    matchScore: 76,
    included: true,
    ownership: "Public",
    matchBreakdown: { industry: 86, revenueProximity: 90, geography: 80, employees: 70, legalExposure: 62 },
    sicCode: "3561",
    naicsCode: "333911",
    litigationSummary: "2 active cases; trade secret misappropriation, wage & hour dispute.",
    marketCap: "Est. $16.7B",
    founded: "1988",
  },
  {
    id: "10",
    name: "Lincoln Electric Holdings",
    ticker: "LECO",
    industry: "Welding & Cutting Equipment",
    revenue: "Est. $4.2B",
    employees: "12K",
    location: "Cleveland, OH",
    matchScore: 73,
    included: false,
    ownership: "Public",
    matchBreakdown: { industry: 80, revenueProximity: 88, geography: 78, employees: 76, legalExposure: 58 },
    sicCode: "3548",
    naicsCode: "333992",
    litigationSummary: "1 active case; asbestos-related personal injury claim.",
    marketCap: "Est. $11.8B",
    founded: "1895",
  },
];

const CRITERIA_LABELS: Record<string, string> = {
  industry: "Industry type",
  ownership: "Ownership",
  revenue: "Annual revenue",
  employees: "Employees",
  online: "Online service",
  physical: "Physical service",
  geography: "Geography",
  "market-cap": "Market cap",
  "legal-exposure": "Legal exposure",
};

/* ------------------------------------------------------------------ */
/*  Section Label (caps) helper                                        */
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
        display: "block",
      }}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Skeleton shimmer row                                               */
/* ------------------------------------------------------------------ */

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: 8 }).map((_, i) => (
        <td
          key={i}
          style={{
            padding: "var(--spacing-xl) var(--spacing-lg)",
            borderBottom: "1px solid var(--border-primary)",
          }}
        >
          <div
            className="skeleton-shimmer"
            style={{
              height: "14px",
              width: i === 0 ? "20px" : i === 1 ? "18px" : i === 2 ? "140px" : i === 7 ? "60px" : "80px",
              borderRadius: "var(--radius-darrow-sm)",
            }}
          />
        </td>
      ))}
    </tr>
  );
}

/* ------------------------------------------------------------------ */
/*  Match Score Breakdown Tooltip                                      */
/* ------------------------------------------------------------------ */

function MatchScoreTooltip({ breakdown }: { breakdown: MatchBreakdown }) {
  const items = [
    { label: "Industry", value: breakdown.industry, icon: Briefcase },
    { label: "Revenue proximity", value: breakdown.revenueProximity, icon: TrendingUp },
    { label: "Geography", value: breakdown.geography, icon: Globe },
    { label: "Employees", value: breakdown.employees, icon: Users },
    { label: "Legal exposure", value: breakdown.legalExposure, icon: Scale },
  ];

  return (
    <div
      style={{
        position: "absolute",
        bottom: "calc(100% + 8px)",
        left: "50%",
        transform: "translateX(-50%)",
        width: "220px",
        backgroundColor: "var(--bg-primary)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--radius-darrow-lg)",
        boxShadow: "var(--shadow-lg)",
        padding: "var(--spacing-lg)",
        zIndex: 60,
        animation: "tooltipFadeIn 0.15s ease-out",
      }}
    >
      <SectionLabel>Score breakdown</SectionLabel>
      <div className="flex flex-col" style={{ gap: "var(--spacing-sm)", marginTop: "var(--spacing-md)" }}>
        {items.map((item) => {
          const color =
            item.value >= 90
              ? "var(--fg-success-primary)"
              : item.value >= 75
                ? "var(--fg-brand-primary)"
                : "var(--fg-warning-primary)";
          return (
            <div
              key={item.label}
              className="flex items-center justify-between"
              style={{ gap: "var(--spacing-md)" }}
            >
              <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
                <item.icon size={10} style={{ color: "var(--fg-quaternary)", flexShrink: 0 }} />
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-tertiary)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                >
                  {item.label}
                </span>
              </div>
              <div className="flex items-center" style={{ gap: "var(--spacing-sm)" }}>
                <div
                  style={{
                    width: "32px",
                    height: "3px",
                    borderRadius: "var(--radius-full)",
                    backgroundColor: "var(--bg-tertiary)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${item.value}%`,
                      height: "100%",
                      borderRadius: "var(--radius-full)",
                      backgroundColor: color,
                    }}
                  />
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-tiny)",
                    fontWeight: "var(--font-weight-semibold)",
                    color,
                    lineHeight: "var(--line-height-tiny)",
                    minWidth: "24px",
                    textAlign: "right",
                  }}
                >
                  {item.value}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
      {/* Arrow */}
      <div
        style={{
          position: "absolute",
          bottom: "-5px",
          left: "50%",
          transform: "translateX(-50%) rotate(45deg)",
          width: "10px",
          height: "10px",
          backgroundColor: "var(--bg-primary)",
          borderRight: "1px solid var(--border-primary)",
          borderBottom: "1px solid var(--border-primary)",
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Match Score Bar (with hover tooltip)                               */
/* ------------------------------------------------------------------ */

function MatchScoreBar({ score, breakdown }: { score: number; breakdown: MatchBreakdown }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const color =
    score >= 90
      ? "var(--fg-success-primary)"
      : score >= 75
        ? "var(--fg-brand-primary)"
        : "var(--fg-warning-primary)";

  return (
    <div
      className="flex items-center"
      style={{ gap: "var(--spacing-md)", position: "relative" }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {showTooltip && <MatchScoreTooltip breakdown={breakdown} />}
      <div
        style={{
          width: "40px",
          height: "4px",
          borderRadius: "var(--radius-full)",
          backgroundColor: "var(--bg-tertiary)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${score}%`,
            height: "100%",
            borderRadius: "var(--radius-full)",
            backgroundColor: color,
            transition: "width 0.6s ease",
          }}
        />
      </div>
      <span
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-weight-medium)",
          color,
          lineHeight: "var(--line-height-xs)",
          minWidth: "28px",
          cursor: "default",
        }}
      >
        {score}%
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Row Expansion Panel                                                */
/* ------------------------------------------------------------------ */

function RowExpansionPanel({ peer }: { peer: PeerCompany }) {
  return (
    <tr data-expansion="true" role="row" aria-hidden="true">
      <td
        colSpan={9}
        style={{
          padding: 0,
          borderBottom: "1px solid var(--border-primary)",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          style={{ overflow: "hidden" }}
        >
          <div
            style={{
              padding: "var(--spacing-xl) var(--spacing-3xl) var(--spacing-2xl)",
            }}
          >
            <div
              className="grid"
              style={{
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "var(--spacing-2xl)",
              }}
            >
              {/* Col 1 — Company details */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
                <SectionLabel>Company details</SectionLabel>
                <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
                  <DetailRow icon={MapPin} label="Location" value={peer.location} />
                  <DetailRow icon={Building2} label="SIC Code" value={peer.sicCode} />
                  <DetailRow icon={Briefcase} label="NAICS" value={peer.naicsCode} />
                </div>
              </div>

              {/* Col 2 — Financials */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
                <SectionLabel>Financials</SectionLabel>
                <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
                  <DetailRow icon={TrendingUp} label="Market cap" value={`Est. ${peer.marketCap}`} />
                  <DetailRow icon={Users} label="Employees" value={peer.employees} />
                  <DetailRow icon={Globe} label="Founded" value={peer.founded} />
                </div>
              </div>

              {/* Col 3 — Litigation */}
              <div className="flex flex-col" style={{ gap: "var(--spacing-lg)" }}>
                <SectionLabel>Litigation exposure</SectionLabel>
                <p
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-tertiary)",
                    lineHeight: "var(--line-height-xs)",
                    margin: 0,
                  }}
                >
                  {peer.litigationSummary}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </td>
    </tr>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
      <Icon size={12} style={{ color: "var(--fg-quaternary)", flexShrink: 0 }} />
      <span
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-weight-normal)",
          color: "var(--text-quaternary)",
          lineHeight: "var(--line-height-xs)",
          minWidth: "70px",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: "var(--font-family-base)",
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-weight-medium)",
          color: "var(--text-primary)",
          lineHeight: "var(--line-height-xs)",
        }}
      >
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Add Peer Modal                                                     */
/* ------------------------------------------------------------------ */

const ADDABLE_COMPANIES = [
  { name: "Etsy Inc.", ticker: "ETSY", industry: "E-Commerce" },
  { name: "MercadoLibre Inc.", ticker: "MELI", industry: "E-Commerce" },
  { name: "JD.com Inc.", ticker: "JD", industry: "E-Commerce" },
  { name: "Kroger Co.", ticker: "KR", industry: "Grocery Retail" },
  { name: "Dollar General Corp.", ticker: "DG", industry: "Discount Retail" },
  { name: "Lowe's Companies Inc.", ticker: "LOW", industry: "Home Improvement" },
];

function AddPeerModal({
  open,
  onClose,
  onAdd,
  existingIds,
  isAtMax,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (company: PeerCompany) => void;
  existingIds: Set<string>;
  isAtMax: boolean;
}) {
  const [search, setSearch] = useState("");

  if (!open) return null;

  const filtered = ADDABLE_COMPANIES.filter(
    (c) =>
      !existingIds.has(c.name) &&
      (c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.ticker.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <>
      {/* Backdrop */}
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "var(--overlay-bg)",
          zIndex: 99,
        }}
      />
      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "480px",
          maxHeight: "520px",
          backgroundColor: "var(--bg-primary)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--radius-darrow-2xl)",
          boxShadow: "var(--shadow-2xl)",
          zIndex: 100,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between"
          style={{
            padding: "var(--spacing-2xl) var(--spacing-3xl)",
            borderBottom: "1px solid var(--border-primary)",
          }}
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
            Add peer company
          </span>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="flex items-center justify-center"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "var(--radius-darrow-sm)",
              border: "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              transition: `background-color var(--transition-fast)`,
              outline: "none",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "var(--bg-tertiary)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
          >
            <X size={16} style={{ color: "var(--fg-tertiary)" }} />
          </button>
        </div>

        {/* Search */}
        <div style={{ padding: "var(--spacing-xl) var(--spacing-3xl)" }}>
          {isAtMax && (
            <div
              className="flex items-center"
              style={{
                gap: "var(--spacing-sm)",
                padding: "var(--spacing-md) var(--spacing-lg)",
                borderRadius: "var(--radius-darrow-sm)",
                backgroundColor: "var(--bg-warning-primary)",
                border: "1px solid var(--border-warning)",
                marginBottom: "var(--spacing-lg)",
              }}
            >
              <AlertCircle size={12} style={{ color: "var(--fg-warning-primary)", flexShrink: 0 }} />
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-warning-primary)",
                  lineHeight: "var(--line-height-xs)",
                }}
              >
                Max peers reached. New peers will be added as excluded.
              </span>
            </div>
          )}
          <div
            className="flex items-center"
            style={{
              height: "var(--button-height-default)",
              padding: "0 var(--spacing-lg)",
              borderRadius: "var(--radius-darrow-md)",
              border: "1px solid var(--border-secondary)",
              backgroundColor: "var(--bg-primary)",
              gap: "var(--spacing-md)",
            }}
          >
            <Search size={14} style={{ color: "var(--fg-quaternary)", flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search by company name or ticker..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
              className="outline-none"
              style={{
                flex: 1,
                border: "none",
                backgroundColor: "transparent",
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-primary)",
                lineHeight: "var(--line-height-sm)",
              }}
            />
          </div>
        </div>

        {/* Results list */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "0 var(--spacing-3xl) var(--spacing-3xl)",
          }}
        >
          {filtered.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center"
              style={{
                padding: "var(--spacing-4xl) 0",
                gap: "var(--spacing-md)",
              }}
            >
              <AlertCircle size={32} style={{ color: "var(--fg-quaternary)" }} />
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-tertiary)",
                  lineHeight: "var(--line-height-sm)",
                }}
              >
                No companies found
              </span>
            </div>
          ) : (
            <div className="flex flex-col" style={{ gap: "var(--spacing-xs)" }}>
              {filtered.map((company) => (
                <button
                  key={company.name}
                  onClick={() => {
                    const newPeer: PeerCompany = {
                      id: `added-${Date.now()}-${company.ticker}`,
                      name: company.name,
                      ticker: company.ticker,
                      industry: company.industry,
                      revenue: "\u2014",
                      employees: "\u2014",
                      location: "\u2014",
                      matchScore: 0,
                      included: !isAtMax,
                      ownership: "Public",
                      matchBreakdown: { industry: 0, revenueProximity: 0, geography: 0, employees: 0, legalExposure: 0 },
                      sicCode: "\u2014",
                      naicsCode: "\u2014",
                      litigationSummary: "No litigation data available for manually added peer.",
                      marketCap: "\u2014",
                      founded: "\u2014",
                    };
                    onAdd(newPeer);
                    onClose();
                  }}
                  className="flex items-center justify-between w-full"
                  style={{
                    padding: "var(--spacing-lg) var(--spacing-xl)",
                    borderRadius: "var(--radius-darrow-md)",
                    border: "none",
                    backgroundColor: "transparent",
                    cursor: "pointer",
                    transition: `background-color var(--transition-fast)`,
                    outline: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                  onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                  onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                >
                  <div className="flex items-center" style={{ gap: "var(--spacing-lg)" }}>
                    <div
                      className="flex items-center justify-center shrink-0"
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "var(--radius-darrow-md)",
                        backgroundColor: "var(--bg-tertiary)",
                      }}
                    >
                      <Building2 size={14} style={{ color: "var(--fg-quaternary)" }} />
                    </div>
                    <div className="flex flex-col" style={{ gap: "var(--spacing-xxs)", textAlign: "left" }}>
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-sm)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--text-primary)",
                          lineHeight: "var(--line-height-sm)",
                        }}
                      >
                        {company.name}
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
                        {company.ticker} · {company.industry}
                      </span>
                    </div>
                  </div>
                  <Plus size={14} style={{ color: "var(--fg-brand-primary)" }} />
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Copied Toast                                                       */
/* ------------------------------------------------------------------ */

function CopiedToast({ show, message }: { show: boolean; message: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="flex items-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2 }}
          style={{
            position: "fixed",
            bottom: "var(--spacing-4xl)",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "var(--spacing-md) var(--spacing-2xl)",
            borderRadius: "var(--radius-darrow-md)",
            backgroundColor: "var(--bg-brand-solid)",
            boxShadow: "var(--shadow-lg)",
            gap: "var(--spacing-sm)",
            zIndex: 200,
          }}
        >
          <Check size={14} style={{ color: "var(--text-white)" }} />
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--text-white)",
              lineHeight: "var(--line-height-sm)",
            }}
          >
            {message}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Toolbar Action Button (DRY helper for summary bar buttons)         */
/* ------------------------------------------------------------------ */

function ToolbarAction({
  onClick,
  icon: Icon,
  label,
  variant = "neutral",
}: {
  onClick: () => void;
  icon: React.ElementType;
  label: string;
  variant?: "neutral" | "brand";
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center"
      style={{
        gap: "var(--spacing-xs)",
        border: "none",
        backgroundColor: "transparent",
        cursor: "pointer",
        fontFamily: "var(--font-family-base)",
        fontSize: "var(--text-xs)",
        fontWeight: "var(--font-weight-medium)",
        color: variant === "brand" ? "var(--text-brand-tertiary)" : "var(--text-quaternary)",
        lineHeight: "var(--line-height-xs)",
        padding: "var(--spacing-xs) var(--spacing-md)",
        borderRadius: "var(--radius-darrow-sm)",
        transition: `all var(--transition-fast)`,
        outline: "none",
      }}
      onMouseEnter={(e) => {
        const btn = e.currentTarget;
        btn.style.backgroundColor = variant === "brand" ? "var(--bg-brand-primary)" : "var(--bg-tertiary)";
        if (variant !== "brand") btn.style.color = "var(--text-secondary)";
      }}
      onMouseLeave={(e) => {
        const btn = e.currentTarget;
        btn.style.backgroundColor = "transparent";
        if (variant !== "brand") btn.style.color = "var(--text-quaternary)";
      }}
      onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
      onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
    >
      <Icon size={11} style={variant === "brand" ? { color: "var(--fg-brand-primary)" } : undefined} />
      {label}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  DnD constants                                                      */
/* ------------------------------------------------------------------ */

const DRAG_TYPE = "PEER_ROW";

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export function PeerGroup({
  embeddedMode = false,
  onBack,
  onComplete,
}: {
  embeddedMode?: boolean;
  onBack?: () => void;
  onComplete?: () => void;
} = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const navState = location.state as {
    companyName?: string;
    criteria?: string[];
    advanced?: {
      revenueMin: string;
      revenueMax: string;
      employeeMin: string;
      employeeMax: string;
      regions: string[];
    };
  } | null;

  const companyName = navState?.companyName || "Acme Corporation";
  const criteria = navState?.criteria || ["industry", "ownership", "revenue", "geography"];

  // Loading simulation
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  // Peer state
  const [peers, setPeers] = useState<PeerCompany[]>(MOCK_PEERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [sortField, setSortField] = useState<"matchScore" | "name" | "revenue" | "manual">("matchScore");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  // Undo stack for removals
  const [removedPeers, setRemovedPeers] = useState<PeerCompany[]>([]);

  // Threshold dropdown
  const [thresholdOpen, setThresholdOpen] = useState(false);
  const THRESHOLD_OPTIONS = [
    { label: "Below 90%", value: 90 },
    { label: "Below 80%", value: 80 },
    { label: "Below 75%", value: 75 },
    { label: "Below 70%", value: 70 },
  ];

  // Draft save
  useEnableDraftActions();

  // Search/filter
  const [tableSearch, setTableSearch] = useState("");

  // Expanded row
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Toast
  const [showCopied, setShowCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Keyboard navigation
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const tableRef = useRef<HTMLTableElement>(null);

  const togglePeer = useCallback((id: string) => {
    setPeers((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target) return prev;
      const currentIncluded = prev.filter((p) => p.included).length;
      if (target.included && currentIncluded <= 4) return prev;
      if (!target.included && currentIncluded >= 9) return prev;
      return prev.map((p) => (p.id === id ? { ...p, included: !p.included } : p));
    });
  }, []);

  const removePeer = useCallback((id: string) => {
    setPeers((prev) => {
      const peer = prev.find((p) => p.id === id);
      if (peer) {
        setRemovedPeers((r) => [...r, peer]);
      }
      return prev.filter((p) => p.id !== id);
    });
    setExpandedId((prev) => (prev === id ? null : prev));
  }, []);

  const undoLastRemoval = useCallback(() => {
    setRemovedPeers((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setPeers((p) => [...p, last]);
      return prev.slice(0, -1);
    });
  }, []);

  const addPeer = useCallback((company: PeerCompany) => {
    setPeers((prev) => [...prev, company]);
  }, []);

  // Reset to AI defaults
  const resetToDefaults = useCallback(() => {
    setPeers(MOCK_PEERS);
    setRemovedPeers([]);
    setExpandedId(null);
    setSortField("matchScore");
    setSortDir("desc");
    setTableSearch("");
  }, []);

  const hasChanges = useMemo(() => {
    if (peers.length !== MOCK_PEERS.length) return true;
    return peers.some((p) => {
      const orig = MOCK_PEERS.find((m) => m.id === p.id);
      return !orig || orig.included !== p.included;
    }) || removedPeers.length > 0;
  }, [peers, removedPeers]);

  // Copy to clipboard
  const copyToClipboard = useCallback((text: string) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }, []);

  const copyPeerList = useCallback(() => {
    const included = peers.filter((p) => p.included);
    const text = [
      `Peer Group for ${companyName}`,
      `${included.length} peers selected`,
      "",
      "Company\tTicker\tIndustry\tRevenue\tMatch Score",
      ...included.map(
        (p) => `${p.name}\t${p.ticker || "\u2014"}\t${p.industry}\t${p.revenue}\t${p.matchScore > 0 ? p.matchScore + "%" : "Manual"}`
      ),
    ].join("\n");
    copyToClipboard(text);
    setToastMessage("Peer list copied to clipboard");
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  }, [peers, companyName, copyToClipboard]);

  // Download CSV
  const downloadCsv = useCallback(() => {
    const included = peers.filter((p) => p.included);
    const header = "Company,Ticker,Industry,Revenue,Employees,Location,Match Score,Ownership,SIC,NAICS";
    const rows = included.map((p) =>
      [
        `"${p.name}"`,
        p.ticker || "",
        `"${p.industry}"`,
        `"${p.revenue}"`,
        `"${p.employees}"`,
        `"${p.location}"`,
        p.matchScore > 0 ? `${p.matchScore}%` : "Manual",
        p.ownership,
        p.sicCode,
        p.naicsCode,
      ].join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeName = companyName.replace(/[^a-zA-Z0-9]/g, "_");
    link.download = `peer_group_${safeName}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMessage("CSV downloaded");
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  }, [peers, companyName]);

  // Select all / deselect all
  const allIncluded = peers.length > 0 && peers.every((p) => p.included);
  const someIncluded = peers.some((p) => p.included) && !allIncluded;

  const toggleAll = useCallback(() => {
    setPeers((prev) => {
      const allSelected = prev.every((p) => p.included);
      if (allSelected) return prev;
      const sorted = [...prev].sort((a, b) => b.matchScore - a.matchScore);
      const topIds = new Set(sorted.slice(0, 9).map((p) => p.id));
      return prev.map((p) => ({ ...p, included: topIds.has(p.id) }));
    });
  }, []);

  // Bulk exclude below threshold
  const excludeBelowThreshold = useCallback((threshold: number) => {
    setPeers((prev) => {
      const wouldRemain = prev.filter(
        (p) => p.included && !(p.matchScore > 0 && p.matchScore < threshold)
      ).length;
      if (wouldRemain < 4) return prev;
      return prev.map((p) =>
        p.matchScore > 0 && p.matchScore < threshold
          ? { ...p, included: false }
          : p
      );
    });
    setThresholdOpen(false);
  }, []);

  // Drag-to-reorder
  const movePeer = useCallback((dragIndex: number, hoverIndex: number) => {
    setPeers((prev) => {
      const updated = [...prev];
      const [removed] = updated.splice(dragIndex, 1);
      updated.splice(hoverIndex, 0, removed);
      return updated;
    });
    setSortField("manual");
  }, []);

  // Sort
  const sortedPeers = useMemo(() => {
    if (sortField === "manual") return peers;
    const sorted = [...peers].sort((a, b) => {
      if (sortField === "matchScore") return b.matchScore - a.matchScore;
      if (sortField === "name") return a.name.localeCompare(b.name);
      return a.revenue.localeCompare(b.revenue);
    });
    return sortDir === "asc" ? sorted.reverse() : sorted;
  }, [peers, sortField, sortDir]);

  // Filter by search
  const filteredPeers = useMemo(() => {
    if (!tableSearch.trim()) return sortedPeers;
    const q = tableSearch.toLowerCase();
    return sortedPeers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.ticker && p.ticker.toLowerCase().includes(q)) ||
        p.industry.toLowerCase().includes(q)
    );
  }, [sortedPeers, tableSearch]);

  const includedCount = peers.filter((p) => p.included).length;
  const existingNames = useMemo(() => new Set(peers.map((p) => p.name)), [peers]);

  // Peer count validation
  const MIN_PEERS = 4;
  const MAX_PEERS = 9;
  const isValidSelection = includedCount >= MIN_PEERS && includedCount <= MAX_PEERS;
  const isBelowMin = includedCount < MIN_PEERS;
  const isAtMax = includedCount >= MAX_PEERS;

  const handleContinue = useCallback(() => {
    if (embeddedMode && onComplete) {
      onComplete();
    } else {
      navigate("/model-output", {
        state: {
          companyName,
          criteria,
          peers: peers.filter((p) => p.included),
        },
      });
    }
  }, [embeddedMode, onComplete, navigate, companyName, criteria, peers]);

  const handleBack = useCallback(() => {
    if (embeddedMode && onBack) {
      onBack();
    } else {
      navigate("/peer-criteria", {
        state: { companyName },
      });
    }
  }, [embeddedMode, onBack, navigate, companyName]);

  const handleSort = useCallback((field: "matchScore" | "name" | "revenue") => {
    setSortField((prev) => {
      if (prev === field) {
        setSortDir((d) => (d === "desc" ? "asc" : "desc"));
        return field;
      }
      setSortDir("desc");
      return field;
    });
  }, []);

  // Scroll focused row into view
  useEffect(() => {
    if (focusedIndex >= 0 && tableRef.current) {
      const rows = tableRef.current.querySelectorAll("tbody > tr:not([data-expansion])");
      const targetRow = rows[focusedIndex] as HTMLElement | undefined;
      if (targetRow) {
        targetRow.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }
  }, [focusedIndex]);

  // Keyboard navigation for table
  const handleTableKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (loading || filteredPeers.length === 0) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setFocusedIndex((prev) =>
            prev < filteredPeers.length - 1 ? prev + 1 : prev
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setFocusedIndex((prev) => (prev > 0 ? prev - 1 : 0));
          break;
        case " ":
          e.preventDefault();
          if (focusedIndex >= 0 && focusedIndex < filteredPeers.length) {
            togglePeer(filteredPeers[focusedIndex].id);
          }
          break;
        case "Enter":
          e.preventDefault();
          if (focusedIndex >= 0 && focusedIndex < filteredPeers.length) {
            const peer = filteredPeers[focusedIndex];
            setExpandedId(expandedId === peer.id ? null : peer.id);
          }
          break;
        case "Delete":
        case "Backspace":
          e.preventDefault();
          if (focusedIndex >= 0 && focusedIndex < filteredPeers.length) {
            const peerId = filteredPeers[focusedIndex].id;
            removePeer(peerId);
            if (focusedIndex >= filteredPeers.length - 1) {
              setFocusedIndex(Math.max(0, filteredPeers.length - 2));
            }
          }
          break;
        case "Escape":
          setFocusedIndex(-1);
          tableRef.current?.blur();
          break;
      }
    },
    [loading, filteredPeers, focusedIndex, togglePeer, removePeer, expandedId]
  );

  const content = (
      <div
        className="flex flex-col items-center px-[var(--container-padding-mobile)] md:px-[var(--container-padding-desktop)]"
        style={{
          paddingTop: "var(--spacing-5xl)",
          paddingBottom: "var(--spacing-5xl)",
          minHeight: "100%",
          background:
            "linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 60%, var(--bg-primary-alt) 100%)",
        }}
      >
        {/* Progress stepper — hidden in embedded/modal mode */}
        {!embeddedMode && (
          <motion.div
            className="flex justify-center w-full overflow-x-auto"
            style={{ marginBottom: "var(--spacing-5xl)" }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <ProgressStepper currentStep={4} />
          </motion.div>
        )}

        {/* Header */}
        <motion.div
          className="flex flex-col items-center w-full"
          style={{
            gap: "var(--spacing-md)",
            marginBottom: "var(--spacing-xl)",
            maxWidth: "var(--content-max-width-xl)",
            textAlign: "center",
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
            Review peer group for {companyName}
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
            These peer companies were identified based on your selected criteria.
            Include or exclude peers to refine the analysis group.
          </p>
        </motion.div>

        {/* Criteria pills */}
        <motion.div
          className="flex flex-wrap items-center justify-center"
          style={{
            gap: "var(--spacing-md)",
            marginBottom: "var(--spacing-3xl)",
            maxWidth: "var(--content-max-width-lg)",
          }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
        >
          {criteria.map((c) => (
            <span
              key={c}
              className="flex items-center"
              style={{
                gap: "var(--spacing-xs)",
                padding: "var(--spacing-xxs) var(--spacing-lg)",
                borderRadius: "var(--radius-full)",
                backgroundColor: "var(--bg-brand-primary)",
                border: "1px solid var(--border-brand)",
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--text-brand-secondary)",
                lineHeight: "var(--line-height-xs)",
              }}
            >
              <Check size={10} style={{ color: "var(--fg-brand-primary)" }} />
              {CRITERIA_LABELS[c] || c}
            </span>
          ))}
        </motion.div>

        {/* Summary bar */}
        <motion.div
          className="flex items-center justify-between w-full"
          style={{
            maxWidth: "var(--content-max-width-xl)",
            padding: "var(--spacing-lg) var(--spacing-xl)",
            borderRadius: "var(--radius-darrow-md)",
            backgroundColor: "var(--bg-secondary)",
            border: "1px solid var(--border-primary)",
          }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
        >
          <div className="flex items-center" style={{ gap: "var(--spacing-lg)" }} aria-live="polite" aria-atomic="true">
            <Sparkles size={14} style={{ color: "var(--fg-brand-primary)", flexShrink: 0 }} aria-hidden="true" />
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--text-brand-secondary)",
                lineHeight: "var(--line-height-xs)",
              }}
            >
              {loading
                ? "Identifying peer companies..."
                : `${includedCount} of ${peers.length} peers included in analysis`}
            </span>
            {!loading && !isValidSelection && (
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-tiny)",
                  fontWeight: "var(--font-weight-medium)",
                  color: isBelowMin
                    ? "var(--text-error-primary)"
                    : "var(--text-warning-primary)",
                  lineHeight: "var(--line-height-tiny)",
                  marginLeft: "var(--spacing-xs)",
                }}
              >
                ({isBelowMin ? `min ${MIN_PEERS}` : `max ${MAX_PEERS}`})
              </span>
            )}
            {!loading && sortField === "manual" && (
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-tiny)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-tiny)",
                  padding: "var(--spacing-xxs) var(--spacing-sm)",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: "var(--bg-tertiary)",
                }}
              >
                Custom order
              </span>
            )}
          </div>
          <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
            {!loading && hasChanges && (
              <ToolbarAction onClick={resetToDefaults} icon={RotateCcw} label="Reset" />
            )}
            {!loading && includedCount > 0 && (
              <>
                <ToolbarAction onClick={copyPeerList} icon={Copy} label="Copy" />
                <ToolbarAction onClick={downloadCsv} icon={Download} label="CSV" />
              </>
            )}
            {removedPeers.length > 0 && (
              <ToolbarAction onClick={undoLastRemoval} icon={Undo2} label="Undo" variant="brand" />
            )}

            {/* Bulk exclude threshold dropdown */}
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setThresholdOpen((v) => !v)}
                className="flex items-center"
                style={{
                  gap: "var(--spacing-xs)",
                  padding: "var(--spacing-sm) var(--spacing-xl)",
                  borderRadius: "var(--radius-darrow-md)",
                  border: "1px solid var(--border-secondary)",
                  backgroundColor: "var(--bg-primary)",
                  cursor: "pointer",
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-secondary)",
                  lineHeight: "var(--line-height-xs)",
                  transition: `all var(--transition-fast)`,
                  outline: "none",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-brand)";
                  e.currentTarget.style.color = "var(--text-brand-tertiary)";
                }}
                onMouseLeave={(e) => {
                  if (!thresholdOpen) {
                    e.currentTarget.style.borderColor = "var(--border-secondary)";
                    e.currentTarget.style.color = "var(--text-secondary)";
                  }
                }}
                onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
              >
                <Filter size={11} />
                Exclude below
                <motion.div
                  animate={{ rotate: thresholdOpen ? 180 : 0 }}
                  transition={{ duration: 0.15 }}
                  style={{ display: "flex" }}
                >
                  <ChevronDown size={10} />
                </motion.div>
              </button>
              <AnimatePresence>
                {thresholdOpen && (
                  <>
                    <div
                      onClick={() => setThresholdOpen(false)}
                      style={{ position: "fixed", inset: 0, zIndex: 49 }}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.12 }}
                      style={{
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        right: 0,
                        minWidth: "140px",
                        backgroundColor: "var(--bg-primary)",
                        border: "1px solid var(--border-primary)",
                        borderRadius: "var(--radius-darrow-md)",
                        boxShadow: "var(--shadow-lg)",
                        zIndex: 50,
                        padding: "var(--spacing-xs) 0",
                      }}
                    >
                      {THRESHOLD_OPTIONS.map((opt) => {
                        const affectedCount = peers.filter(
                          (p) => p.matchScore > 0 && p.matchScore < opt.value && p.included
                        ).length;
                        const wouldRemain = peers.filter(
                          (p) => p.included && !(p.matchScore > 0 && p.matchScore < opt.value)
                        ).length;
                        const wouldViolateMin = wouldRemain < MIN_PEERS;
                        const isDisabled = affectedCount === 0 || wouldViolateMin;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => excludeBelowThreshold(opt.value)}
                            disabled={isDisabled}
                            className="flex items-center justify-between w-full"
                            style={{
                              padding: "var(--spacing-md) var(--spacing-xl)",
                              border: "none",
                              backgroundColor: "transparent",
                              cursor: isDisabled ? "default" : "pointer",
                              fontFamily: "var(--font-family-base)",
                              fontSize: "var(--text-xs)",
                              fontWeight: "var(--font-weight-medium)",
                              color: isDisabled ? "var(--text-disabled)" : "var(--text-primary)",
                              lineHeight: "var(--line-height-xs)",
                              transition: `background-color var(--transition-fast)`,
                              opacity: isDisabled ? 0.5 : 1,
                              gap: "var(--spacing-lg)",
                              outline: "none",
                            }}
                            onMouseEnter={(e) => {
                              if (!isDisabled) e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}
                            onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                            onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                          >
                            <span>{opt.label}</span>
                            {affectedCount > 0 && !wouldViolateMin && (
                              <span
                                style={{
                                  fontFamily: "var(--font-family-base)",
                                  fontSize: "var(--text-tiny)",
                                  fontWeight: "var(--font-weight-medium)",
                                  color: "var(--text-warning-primary)",
                                  lineHeight: "var(--line-height-tiny)",
                                }}
                              >
                                {affectedCount}
                              </span>
                            )}
                            {wouldViolateMin && affectedCount > 0 && (
                              <span
                                style={{
                                  fontFamily: "var(--font-family-base)",
                                  fontSize: "var(--text-tiny)",
                                  fontWeight: "var(--font-weight-medium)",
                                  color: "var(--text-error-primary)",
                                  lineHeight: "var(--line-height-tiny)",
                                }}
                              >
                                {"<"}{MIN_PEERS}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center"
              style={{
                gap: "var(--spacing-xs)",
                padding: "var(--spacing-sm) var(--spacing-xl)",
                borderRadius: "var(--radius-darrow-md)",
                border: "1px solid var(--border-secondary)",
                backgroundColor: "var(--bg-primary)",
                cursor: "pointer",
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--text-secondary)",
                lineHeight: "var(--line-height-xs)",
                transition: `all var(--transition-fast)`,
                outline: "none",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--border-brand)";
                e.currentTarget.style.color = "var(--text-brand-tertiary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border-secondary)";
                e.currentTarget.style.color = "var(--text-secondary)";
              }}
              onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
              onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
            >
              <Plus size={12} />
              Add peer
            </button>
          </div>
        </motion.div>

        {/* Inline table search */}
        <AnimatePresence>
          {!loading && peers.length > 0 && (
            <motion.div
              className="flex items-center w-full"
              style={{
                maxWidth: "var(--content-max-width-xl)",
                marginTop: "var(--spacing-lg)",
                gap: "var(--spacing-md)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25, delay: 0.2 }}
            >
              <div
                className="flex items-center flex-1"
                style={{
                  height: "36px",
                  padding: "0 var(--spacing-lg)",
                  borderRadius: "var(--radius-darrow-md)",
                  border: "1px solid var(--border-primary)",
                  backgroundColor: "var(--bg-primary)",
                  gap: "var(--spacing-md)",
                  transition: `border-color var(--transition-fast)`,
                }}
              >
                <Search size={13} style={{ color: "var(--fg-quaternary)", flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Filter peers by name, ticker, or industry..."
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  className="outline-none"
                  style={{
                    flex: 1,
                    border: "none",
                    backgroundColor: "transparent",
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-primary)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                />
                {tableSearch && (
                  <button
                    onClick={() => setTableSearch("")}
                    aria-label="Clear search"
                    style={{
                      border: "none",
                      backgroundColor: "transparent",
                      cursor: "pointer",
                      padding: 0,
                      display: "flex",
                      alignItems: "center",
                      outline: "none",
                    }}
                    onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                    onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                  >
                    <X size={12} style={{ color: "var(--fg-quaternary)" }} />
                  </button>
                )}
              </div>
              {tableSearch && (
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-quaternary)",
                    lineHeight: "var(--line-height-xs)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {filteredPeers.length} result{filteredPeers.length !== 1 ? "s" : ""}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Keyboard hints */}
        <AnimatePresence>
          {!loading && focusedIndex >= 0 && (
            <motion.div
              className="flex items-center w-full"
              style={{
                maxWidth: "var(--content-max-width-xl)",
                marginTop: "var(--spacing-sm)",
                gap: "var(--spacing-xl)",
              }}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
            >
              {[
                { key: "\u2191\u2193", label: "Navigate" },
                { key: "Space", label: "Toggle" },
                { key: "Enter", label: "Expand" },
                { key: "Del", label: "Remove" },
                { key: "Esc", label: "Exit" },
              ].map((hint) => (
                <div
                  key={hint.key}
                  className="flex items-center"
                  style={{ gap: "var(--spacing-xs)" }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-tiny)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--text-quaternary)",
                      lineHeight: "var(--line-height-tiny)",
                      padding: "var(--spacing-xxs) var(--spacing-sm)",
                      borderRadius: "var(--radius-darrow-sm)",
                      backgroundColor: "var(--bg-tertiary)",
                      border: "1px solid var(--border-primary)",
                    }}
                  >
                    {hint.key}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-tiny)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-quaternary)",
                      lineHeight: "var(--line-height-tiny)",
                    }}
                  >
                    {hint.label}
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Table */}
        <motion.div
          style={{
            width: "100%",
            maxWidth: "var(--content-max-width-xl)",
            marginTop: "var(--spacing-lg)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--radius-darrow-xl)",
            overflow: "hidden",
          }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <table
            ref={tableRef}
            tabIndex={0}
            onKeyDown={handleTableKeyDown}
            onFocus={() => {
              if (focusedIndex === -1 && filteredPeers.length > 0) {
                setFocusedIndex(0);
              }
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setFocusedIndex(-1);
              }
            }}
            className="outline-none"
            style={{
              width: "100%",
              borderCollapse: "collapse",
            }}
            role="grid"
            aria-label="Peer companies table. Use arrow keys to navigate, space to toggle, enter to expand."
            aria-rowcount={filteredPeers.length}
            aria-activedescendant={focusedIndex >= 0 && filteredPeers[focusedIndex] ? `peer-row-${filteredPeers[focusedIndex].id}` : undefined}
          >
            <thead role="rowgroup">
              <tr
                role="row"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderBottom: "1px solid var(--border-primary)",
                }}
              >
                {/* Drag handle col */}
                <th
                  style={{
                    padding: "var(--spacing-lg) var(--spacing-xs) var(--spacing-lg) var(--spacing-lg)",
                    width: "28px",
                  }}
                />
                {/* Checkbox col */}
                <th
                  style={{
                    padding: "var(--spacing-lg) var(--spacing-md)",
                    textAlign: "left",
                    width: "36px",
                    verticalAlign: "middle",
                  }}
                >
                  <button
                    onClick={toggleAll}
                    role="checkbox"
                    aria-checked={allIncluded ? true : someIncluded ? "mixed" : false}
                    aria-label={allIncluded ? "Deselect all peers" : "Select all peers"}
                    className="flex items-center justify-center shrink-0"
                    style={{
                      width: "18px",
                      height: "18px",
                      borderRadius: "var(--radius-xs)",
                      border: allIncluded || someIncluded
                        ? "2px solid var(--border-brand-alt)"
                        : "1.5px solid var(--border-secondary)",
                      backgroundColor: allIncluded || someIncluded
                        ? "var(--bg-brand-solid)"
                        : "var(--bg-primary)",
                      cursor: "pointer",
                      transition: `all var(--transition-fast)`,
                      padding: 0,
                      outline: "none",
                    }}
                    onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                    onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                  >
                    {allIncluded && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                    {someIncluded && !allIncluded && (
                      <Minus size={10} style={{ color: "var(--text-white)" }} strokeWidth={2.5} />
                    )}
                  </button>
                </th>
                <SortableHeader label="Company" field="name" currentField={sortField} currentDir={sortDir} onSort={handleSort} align="left" />
                <th
                  style={{
                    padding: "var(--spacing-lg) var(--spacing-xl)",
                    textAlign: "left",
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-tiny)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-quaternary)",
                    lineHeight: "var(--line-height-tiny)",
                    letterSpacing: "var(--letter-spacing-wide)",
                    textTransform: "uppercase",
                  }}
                >
                  Industry
                </th>
                <SortableHeader label="Revenue" field="revenue" currentField={sortField} currentDir={sortDir} onSort={handleSort} align="right" />
                <th
                  style={{
                    padding: "var(--spacing-lg) var(--spacing-xl)",
                    textAlign: "right",
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-tiny)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-quaternary)",
                    lineHeight: "var(--line-height-tiny)",
                    letterSpacing: "var(--letter-spacing-wide)",
                    textTransform: "uppercase",
                  }}
                >
                  Employees
                </th>
                <SortableHeader label="Match" field="matchScore" currentField={sortField} currentDir={sortDir} onSort={handleSort} align="left" />
                <th
                  style={{
                    padding: "var(--spacing-lg) var(--spacing-xl)",
                    textAlign: "center",
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-tiny)",
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--text-quaternary)",
                    lineHeight: "var(--line-height-tiny)",
                    letterSpacing: "var(--letter-spacing-wide)",
                    textTransform: "uppercase",
                    width: "60px",
                  }}
                />
              </tr>
            </thead>
            <tbody role="rowgroup">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                : filteredPeers.map((peer, idx) => {
                    const originalIndex = peers.findIndex((p) => p.id === peer.id);
                    return (
                      <DraggablePeerRow
                        key={peer.id}
                        peer={peer}
                        index={originalIndex}
                        onToggle={() => togglePeer(peer.id)}
                        onRemove={() => removePeer(peer.id)}
                        onExpand={() => setExpandedId(expandedId === peer.id ? null : peer.id)}
                        isExpanded={expandedId === peer.id}
                        isFocused={focusedIndex === idx}
                        movePeer={movePeer}
                        isDragEnabled={!tableSearch}
                      />
                    );
                  })}
            </tbody>
          </table>

          {/* Empty state */}
          {!loading && peers.length === 0 && (
            <div
              className="flex flex-col items-center justify-center"
              style={{
                padding: "var(--spacing-6xl) var(--spacing-4xl)",
                gap: "var(--spacing-lg)",
              }}
            >
              <Building2 size={48} style={{ color: "var(--fg-quaternary)" }} />
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-base)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-primary)",
                  lineHeight: "var(--line-height-md)",
                }}
              >
                No peer companies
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
                Add companies manually to build your peer group
              </span>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center"
                style={{
                  gap: "var(--spacing-sm)",
                  border: "none",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-brand-tertiary)",
                  lineHeight: "var(--line-height-sm)",
                  marginTop: "var(--spacing-md)",
                  outline: "none",
                }}
                onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
              >
                <Plus size={14} style={{ color: "var(--fg-brand-primary)" }} />
                Add peer company
              </button>
            </div>
          )}

          {/* No filter results */}
          {!loading && peers.length > 0 && filteredPeers.length === 0 && tableSearch && (
            <div
              className="flex flex-col items-center justify-center"
              style={{
                padding: "var(--spacing-4xl) var(--spacing-4xl)",
                gap: "var(--spacing-md)",
              }}
            >
              <Search size={32} style={{ color: "var(--fg-quaternary)" }} />
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-primary)",
                  lineHeight: "var(--line-height-sm)",
                }}
              >
                No peers match "{tableSearch}"
              </span>
              <button
                onClick={() => setTableSearch("")}
                className="flex items-center"
                style={{
                  gap: "var(--spacing-sm)",
                  border: "none",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-brand-tertiary)",
                  lineHeight: "var(--line-height-sm)",
                  outline: "none",
                }}
                onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
                onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
              >
                Clear search
              </button>
            </div>
          )}
        </motion.div>

        {/* Bottom action bar — hidden in embedded/modal mode (modal has its own footer) */}
        {!embeddedMode && <motion.div
          className="flex items-center justify-between w-full"
          style={{
            maxWidth: "var(--content-max-width-xl)",
            marginTop: "var(--spacing-4xl)",
            paddingTop: "var(--spacing-3xl)",
            borderTop: "1px solid var(--border-primary)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.3 }}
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
            {/* Validation hint */}
            <AnimatePresence>
              {!loading && !isValidSelection && (
                <motion.div
                  className="flex items-center"
                  style={{ gap: "var(--spacing-sm)" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <AlertCircle
                    size={12}
                    style={{
                      color: isBelowMin
                        ? "var(--fg-error-primary)"
                        : "var(--fg-warning-primary)",
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-medium)",
                      color: isBelowMin
                        ? "var(--text-error-primary)"
                        : "var(--text-warning-primary)",
                      lineHeight: "var(--line-height-xs)",
                    }}
                  >
                    {isBelowMin
                      ? `Select at least ${MIN_PEERS} peers`
                      : `Max ${MAX_PEERS} \u2014 exclude ${includedCount - MAX_PEERS}`}
                  </span>
                </motion.div>
              )}
              {!loading && isValidSelection && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-quaternary)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                >
                  {includedCount} peers · {MIN_PEERS}–{MAX_PEERS} required
                </motion.span>
              )}
            </AnimatePresence>

            <Button
              onClick={handleContinue}
              disabled={!isValidSelection}
              style={{
                height: "var(--button-height-default)",
                borderRadius: "var(--radius-darrow-md)",
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-semibold)",
                gap: "var(--spacing-md)",
                paddingLeft: "var(--spacing-2xl)",
                paddingRight: "var(--spacing-2xl)",
                boxShadow: isValidSelection
                  ? "var(--shadow-brand-sm)"
                  : "none",
                opacity: isValidSelection ? 1 : 0.5,
                cursor: isValidSelection ? "pointer" : "not-allowed",
              }}
            >
              Continue to Analysis
              <ArrowRight size={16} />
            </Button>
          </div>
        </motion.div>}

        {/* Add peer modal */}
        <AnimatePresence>
          {showAddModal && (
            <AddPeerModal
              open={showAddModal}
              onClose={() => setShowAddModal(false)}
              onAdd={addPeer}
              existingIds={existingNames}
              isAtMax={isAtMax}
            />
          )}
        </AnimatePresence>

        {/* Toast */}
        <CopiedToast show={showCopied} message={toastMessage} />
      </div>
  );

  return embeddedMode ? content : <DndProvider backend={HTML5Backend}>{content}</DndProvider>;
}

/* ------------------------------------------------------------------ */
/*  Sortable Header                                                    */
/* ------------------------------------------------------------------ */

function SortableHeader({
  label,
  field,
  currentField,
  currentDir,
  onSort,
  align = "left",
}: {
  label: string;
  field: "matchScore" | "name" | "revenue";
  currentField: string;
  currentDir: "asc" | "desc";
  onSort: (field: "matchScore" | "name" | "revenue") => void;
  align?: "left" | "right";
}) {
  const isActive = currentField === field;
  return (
    <th
      onClick={() => onSort(field)}
      style={{
        padding: "var(--spacing-lg) var(--spacing-xl)",
        textAlign: align,
        fontFamily: "var(--font-family-base)",
        fontSize: "var(--text-tiny)",
        fontWeight: "var(--font-weight-semibold)",
        color: isActive ? "var(--text-brand-tertiary)" : "var(--text-quaternary)",
        lineHeight: "var(--line-height-tiny)",
        letterSpacing: "var(--letter-spacing-wide)",
        textTransform: "uppercase",
        cursor: "pointer",
        userSelect: "none",
        transition: `color var(--transition-fast)`,
        whiteSpace: "nowrap",
      }}
    >
      <span
        className="flex items-center"
        style={{
          gap: "var(--spacing-xs)",
          justifyContent: align === "right" ? "flex-end" : "flex-start",
        }}
      >
        {label}
        {isActive && (
          <motion.div
            animate={{ rotate: currentDir === "asc" ? 180 : 0 }}
            transition={{ duration: 0.15 }}
            style={{ display: "flex" }}
          >
            <ChevronDown size={10} style={{ color: "var(--fg-brand-primary)" }} />
          </motion.div>
        )}
      </span>
    </th>
  );
}

/* ------------------------------------------------------------------ */
/*  Draggable Peer Row                                                 */
/* ------------------------------------------------------------------ */

function DraggablePeerRow({
  peer,
  index,
  onToggle,
  onRemove,
  onExpand,
  isExpanded,
  isFocused,
  movePeer,
  isDragEnabled,
}: {
  peer: PeerCompany;
  index: number;
  onToggle: () => void;
  onRemove: () => void;
  onExpand: () => void;
  isExpanded: boolean;
  isFocused: boolean;
  movePeer: (dragIndex: number, hoverIndex: number) => void;
  isDragEnabled: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const rowRef = useRef<HTMLTableRowElement>(null);

  const [{ isDragging }, drag, preview] = useDrag({
    type: DRAG_TYPE,
    item: () => ({ index }),
    canDrag: isDragEnabled,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: DRAG_TYPE,
    hover: (item: { index: number }, monitor) => {
      if (!rowRef.current) return;
      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) return;

      const hoverBoundingRect = rowRef.current.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      if (!clientOffset) return;
      const hoverClientY = clientOffset.y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;

      movePeer(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  preview(drop(rowRef));

  return (
    <>
      <tr
        ref={rowRef}
        id={`peer-row-${peer.id}`}
        role="row"
        aria-selected={peer.included}
        aria-expanded={isExpanded}
        aria-rowindex={index + 1}
        aria-label={`${peer.name}${peer.ticker ? ` (${peer.ticker})` : ""}, ${peer.industry}, ${peer.revenue} revenue, ${peer.matchScore > 0 ? `${peer.matchScore}% match` : "manually added"}${peer.included ? ", included" : ", excluded"}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          backgroundColor: isDragging
            ? "var(--bg-brand-primary)"
            : isOver
              ? "var(--bg-secondary-alt)"
              : isFocused
                ? "var(--bg-brand-primary)"
                : isHovered
                  ? "var(--bg-secondary)"
                  : peer.included
                    ? "var(--bg-primary)"
                    : "var(--bg-tertiary)",
          transition: `background-color var(--transition-fast)`,
          borderBottom: isExpanded ? "none" : "1px solid var(--border-primary)",
          opacity: isDragging ? 0.5 : peer.included ? 1 : 0.6,
          cursor: "default",
          outline: isFocused ? "2px solid var(--border-brand)" : "none",
          outlineOffset: "-2px",
        }}
      >
        {/* Drag handle */}
        <td
          ref={drag as unknown as React.Ref<HTMLTableCellElement>}
          role="gridcell"
          aria-label={isDragEnabled ? `Drag to reorder ${peer.name}` : undefined}
          style={{
            padding: "var(--spacing-xl) var(--spacing-xs) var(--spacing-xl) var(--spacing-lg)",
            verticalAlign: "middle",
            width: "28px",
            cursor: isDragEnabled ? "grab" : "default",
          }}
        >
          <GripVertical
            size={14}
            style={{
              color: isHovered && isDragEnabled ? "var(--fg-tertiary)" : "var(--fg-quaternary)",
              opacity: isDragEnabled ? (isHovered ? 0.8 : 0.3) : 0.15,
              transition: `all var(--transition-fast)`,
            }}
          />
        </td>

        {/* Checkbox */}
        <td
          role="gridcell"
          style={{
            padding: "var(--spacing-xl) var(--spacing-md)",
            verticalAlign: "middle",
          }}
        >
          <button
            onClick={onToggle}
            role="checkbox"
            aria-checked={peer.included}
            aria-label={`${peer.included ? "Exclude" : "Include"} ${peer.name}`}
            className="flex items-center justify-center shrink-0"
            style={{
              width: "18px",
              height: "18px",
              borderRadius: "var(--radius-xs)",
              border: peer.included
                ? "2px solid var(--border-brand-alt)"
                : "1.5px solid var(--border-secondary)",
              backgroundColor: peer.included
                ? "var(--bg-brand-solid)"
                : "var(--bg-primary)",
              cursor: "pointer",
              transition: `all var(--transition-fast)`,
              padding: 0,
              outline: "none",
            }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
          >
            {peer.included && (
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
          </button>
        </td>

        {/* Company (clickable for expand) */}
        <td
          style={{
            padding: "var(--spacing-xl) var(--spacing-lg)",
            verticalAlign: "middle",
          }}
        >
          <div
            className="flex items-center"
            role="button"
            tabIndex={-1}
            aria-expanded={isExpanded}
            aria-label={`${isExpanded ? "Collapse" : "Expand"} details for ${peer.name}`}
            style={{ gap: "var(--spacing-lg)", cursor: "pointer" }}
            onClick={onExpand}
          >
            <motion.div
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.15 }}
              style={{ display: "flex", flexShrink: 0 }}
            >
              <ChevronRight size={12} style={{ color: "var(--fg-quaternary)" }} />
            </motion.div>
            <div
              className="flex items-center justify-center shrink-0"
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "var(--radius-darrow-md)",
                backgroundColor: peer.included
                  ? "var(--bg-brand-primary)"
                  : "var(--bg-tertiary)",
                transition: `background-color var(--transition-fast)`,
              }}
            >
              <Building2
                size={14}
                style={{
                  color: peer.included
                    ? "var(--fg-brand-primary)"
                    : "var(--fg-quaternary)",
                }}
              />
            </div>
            <div className="flex flex-col" style={{ gap: "var(--spacing-none)" }}>
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-primary)",
                  lineHeight: "var(--line-height-sm)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "180px",
                }}
              >
                {peer.name}
              </span>
              {peer.ticker && (
                <span
                  style={{
                    fontFamily: "var(--font-family-base)",
                    fontSize: "var(--text-xs)",
                    fontWeight: "var(--font-weight-normal)",
                    color: "var(--text-quaternary)",
                    lineHeight: "var(--line-height-xs)",
                  }}
                >
                  {peer.ticker} · {peer.ownership}
                </span>
              )}
            </div>
          </div>
        </td>

        {/* Industry */}
        <td
          style={{
            padding: "var(--spacing-xl) var(--spacing-lg)",
            verticalAlign: "middle",
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-normal)",
            color: "var(--text-tertiary)",
            lineHeight: "var(--line-height-sm)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "140px",
          }}
        >
          {peer.industry}
        </td>

        {/* Revenue */}
        <td
          style={{
            padding: "var(--spacing-xl) var(--spacing-lg)",
            verticalAlign: "middle",
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-primary)",
            lineHeight: "var(--line-height-sm)",
            textAlign: "right",
            whiteSpace: "nowrap",
          }}
        >
          {peer.revenue}
        </td>

        {/* Employees */}
        <td
          style={{
            padding: "var(--spacing-xl) var(--spacing-lg)",
            verticalAlign: "middle",
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-normal)",
            color: "var(--text-tertiary)",
            lineHeight: "var(--line-height-sm)",
            textAlign: "right",
            whiteSpace: "nowrap",
          }}
        >
          {peer.employees}
        </td>

        {/* Match score */}
        <td
          style={{
            padding: "var(--spacing-xl) var(--spacing-lg)",
            verticalAlign: "middle",
          }}
        >
          {peer.matchScore > 0 ? (
            <MatchScoreBar score={peer.matchScore} breakdown={peer.matchBreakdown} />
          ) : (
            <span
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-placeholder)",
                lineHeight: "var(--line-height-xs)",
                fontStyle: "italic",
              }}
            >
              Manual
            </span>
          )}
        </td>

        {/* Remove */}
        <td
          style={{
            padding: "var(--spacing-xl) var(--spacing-xl) var(--spacing-xl) var(--spacing-lg)",
            verticalAlign: "middle",
            textAlign: "center",
          }}
        >
          <button
            onClick={onRemove}
            aria-label={`Remove ${peer.name}`}
            className="flex items-center justify-center"
            style={{
              width: "24px",
              height: "24px",
              borderRadius: "var(--radius-darrow-sm)",
              border: "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              opacity: isHovered ? 1 : 0,
              transition: `opacity var(--transition-fast), background-color var(--transition-fast)`,
              outline: "none",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-error-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
            onFocus={(e) => { e.currentTarget.style.boxShadow = "var(--focus-ring)"; }}
            onBlur={(e) => { e.currentTarget.style.boxShadow = "none"; }}
          >
            <X size={12} style={{ color: "var(--fg-error-primary)" }} />
          </button>
        </td>
      </tr>

      {/* Expansion panel */}
      <AnimatePresence>
        {isExpanded && <RowExpansionPanel peer={peer} />}
      </AnimatePresence>
    </>
  );
}
