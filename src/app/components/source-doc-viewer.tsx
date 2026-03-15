import { useEffect, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight, FileText, ZoomIn, ZoomOut } from "lucide-react";

interface SourceDoc {
  label: string;
  page?: number;
}

interface SourceDocViewerProps {
  sourceDoc: SourceDoc;
  fieldLabel: string;
  onClose: () => void;
}

/** Mock page content keyed by document name + page number */
const MOCK_PAGE_CONTENT: Record<string, string[]> = {
  "Submission.pdf": [
    "INSURANCE SUBMISSION — APPLICATION FORM\n\nSubmission Date: Feb 10, 2026\n\nApplicant Information\n\nCompany Name: Acme Corporation\nLegal Entity Name: Acme Corporation Inc.\nHeadquarters: Wilmington, Delaware\nWebsite: www.acmecorp.com\n\nContact: Sarah Mitchell, VP of Risk\nEmail: s.mitchell@acmecorp.com\nPhone: (302) 555-0142\n\nBroker: Marsh McLennan\nBroker Contact: James Whitfield",
    "SECTION 2 — BUSINESS DESCRIPTION\n\nIndustry / Sector: Manufacturing — Industrial Equipment\n\nAcme Corporation designs, manufactures, and services precision industrial equipment used in semiconductor fabrication, aerospace manufacturing, and advanced materials processing.\n\nThe company operates through three primary business segments:\n  1. Equipment Systems (62% of revenue)\n  2. Service & Maintenance Contracts (24%)\n  3. Replacement Parts & Consumables (14%)\n\nKey end markets include semiconductor, aerospace & defense, automotive, and energy.",
  ],
  "Annual Report 2025.pdf": [
    "ACME CORPORATION\nANNUAL REPORT — FISCAL YEAR 2025\n\nLetter to Shareholders\n\nDear Fellow Shareholders,\n\nFiscal year 2025 marked a period of strong operational execution...",
    "COMPANY OVERVIEW\n\nFounded in 1987, Acme Corporation has grown from a single-product startup into a diversified industrial equipment leader with operations spanning three continents.",
    "CORPORATE INFORMATION\n\nCompany Type: Public\nTicker Symbol: ACME (NYSE)\nFiscal Year End: December 31\nAuditor: Deloitte & Touche LLP\nTransfer Agent: Computershare\n\nCorporate Governance\nAcme Corporation maintains robust corporate governance practices...",
    "LEGAL & REGULATORY\n\nState of Incorporation: Delaware\nPrincipal Office: 1200 Innovation Blvd, Wilmington, DE 19801\n\nThe Company is subject to regulation under the Securities Exchange Act of 1934...",
    "INDUSTRY CLASSIFICATION\n\nSIC Code: 3559 — Special Industry Machinery, NEC\nNAICS Code: 333249\n\nAcme operates within the special industry machinery segment, providing precision equipment...",
    "HUMAN CAPITAL\n\nEmployee Count: 12,400 (as of Dec 31, 2025)\n  • North America: 6,200\n  • Europe: 3,800\n  • Asia-Pacific: 2,400\n\nDiversity & Inclusion: 42% of management roles held by women...",
    "RISK FACTORS\n\nThe following risk factors may materially affect our business...",
    "BUSINESS MODEL\n\nBusiness Model: B2B — OEM & Aftermarket Services\n\nAcme Corporation operates a dual-revenue business model combining original equipment manufacturing (OEM) with long-term aftermarket service agreements...",
    "GLOBAL OPERATIONS\n\nOperating Regions: North America, Europe, Asia-Pacific\n\nManufacturing Facilities:\n  • Wilmington, DE (HQ & Primary Mfg)\n  • Munich, Germany (European Operations)\n  • Singapore (Asia-Pacific Hub)\n  • Guadalajara, Mexico (Assembly)",
    "SEGMENT REPORTING\n\nEquipment Systems segment revenue grew 8% year-over-year...",
    "MANAGEMENT DISCUSSION & ANALYSIS\n\nRevenue for fiscal year 2025 totaled $2.4 billion...",
    "REVENUE COMPOSITION\n\nRevenue Streams:\n  • Equipment Sales: $1,488M (62%)\n  • Service Contracts: $576M (24%)\n  • Parts & Consumables: $336M (14%)\n\nTotal Revenue: $2,400M\n\nGeographic mix: US 52%, Europe 28%, Asia-Pacific 20%",
    "FINANCIAL HIGHLIGHTS (continued)\n\nGross Margin: 41.2%\nOperating Income: $384M...",
    "FINANCIAL SUMMARY\n\nAnnual Revenue: $2.4B (Est.)\nMarket Capitalization: $8.7B (Est.)\nEnterprise Value: $9.1B\n\nEarnings Per Share: $4.82\nDividend Yield: 1.8%\nNet Income: $312M",
    ...Array.from({ length: 7 }, (_, i) => `[Page ${i + 15} content — financial statements and notes...]`),
    "SUBSIDIARIES & AFFILIATES\n\nSubsidiaries: 14 wholly-owned entities\n\n  1. Acme Equipment Systems LLC (US)\n  2. Acme Services International GmbH (Germany)\n  3. Acme Asia-Pacific Pte Ltd (Singapore)\n  4. Acme Precision Components Ltd (UK)\n  ...",
  ],
  "Proxy Statement 2025.pdf": [
    "PROXY STATEMENT — ACME CORPORATION\n2025 Annual Meeting of Stockholders\n\nDate: May 15, 2026\nTime: 10:00 AM ET\nLocation: Wilmington, Delaware",
    "NOTICE OF ANNUAL MEETING\n\nProposals:\n  1. Election of Directors\n  2. Advisory Vote on Executive Compensation\n  3. Ratification of Independent Auditor",
    "PROXY SUMMARY\n\nBoard Composition: 11 directors, 9 independent...",
    "EXECUTIVE OFFICERS\n\nCEO: Margaret S. Thornton\n  Age 58 | Appointed 2019 | Tenure: 7 years\n  Prior: COO at Precision Dynamics Corp.\n\nCFO: David R. Huang\n  Age 51 | Appointed 2021 | Tenure: 5 years\n  Prior: VP Finance at GlobalTech Industries\n\nMs. Thornton and Mr. Huang have led the company through a period of significant growth...",
    "EXECUTIVE OFFICERS (continued)\n\nGeneral Counsel: Patricia Alvarez\n  Age 47 | Appointed 2020 | Tenure: 6 years\n  Prior: Partner at Sullivan & Cromwell LLP\n\nChief Risk Officer: James K. Okonkwo\n  Age 44 | Appointed 2022 | Tenure: 4 years\n  Prior: SVP Enterprise Risk at AIG\n\nChief Technology Officer: Dr. Wei Chen\n  Age 53 | Appointed 2018",
    "DIRECTOR NOMINEES\n\nThe Board recommends a vote FOR each of the following nominees...",
    "BOARD OF DIRECTORS\n\nBoard Size: 11 directors (9 independent)\n\nBoard Committees:\n  • Audit Committee (4 members)\n  • Compensation Committee (3 members)\n  • Nominating & Governance Committee (3 members)\n  • Risk Committee (3 members)\n\nLead Independent Director: Robert J. Martinez",
    ...Array.from({ length: 4 }, (_, i) => `[Page ${i + 8} — compensation tables and governance details...]`),
    "SECURITY OWNERSHIP\n\nOwnership Structure: Publicly traded — widely held\n\nNo single shareholder holds more than 10% of outstanding shares. Institutional investors collectively hold approximately 87.4% of shares outstanding.",
    "PRINCIPAL SHAREHOLDERS\n\nTop Shareholder: The Vanguard Group — 8.3%\n2nd Shareholder: BlackRock, Inc. — 6.9%\n3rd Shareholder: State Street Corporation — 4.1%\n4th Shareholder: T. Rowe Price Associates — 3.8%\n5th Shareholder: Wellington Management — 3.2%",
    "OWNERSHIP DETAILS (continued)\n\nInsider Ownership: 3.2%\n  CEO M. Thornton: 0.8%\n  CFO D. Huang: 0.4%\n  Other Named Officers: 0.6%\n  Directors: 1.4%\n\nInstitutional Ownership: 87.4%\nRetail / Other: 9.4%",
  ],
};

function getPageContent(docLabel: string, page: number): string {
  const pages = MOCK_PAGE_CONTENT[docLabel];
  if (!pages) return `[Document: ${docLabel}]\n\n[Page ${page} content not available in preview]`;
  const idx = page - 1;
  if (idx < 0 || idx >= pages.length) return `[Page ${page} — content not available in preview]`;
  return pages[idx];
}

function getTotalPages(docLabel: string): number {
  const pages = MOCK_PAGE_CONTENT[docLabel];
  return pages ? pages.length : 1;
}

export function SourceDocViewer({
  sourceDoc,
  fieldLabel,
  onClose,
}: SourceDocViewerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(sourceDoc.page ?? 1);
  const totalPages = getTotalPages(sourceDoc.label);
  const content = getPageContent(sourceDoc.label, currentPage);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  // Trap focus inside panel
  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "var(--overlay-bg)",
          zIndex: 999,
          animation: "fadeIn 0.15s ease-out",
        }}
      />

      {/* Slide-over panel */}
      <div
        ref={panelRef}
        className="flex flex-col"
        tabIndex={-1}
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "520px",
          maxWidth: "100vw",
          backgroundColor: "var(--bg-primary)",
          boxShadow: "var(--shadow-2xl)",
          zIndex: 1000,
          animation: "slideInRight 0.2s ease-out",
          outline: "none",
        }}
      >
        {/* Panel header */}
        <div
          className="flex items-center justify-between shrink-0"
          style={{
            padding: "var(--spacing-xl) var(--spacing-3xl)",
            borderBottom: "1px solid var(--border-primary)",
          }}
        >
          <div className="flex flex-col" style={{ gap: "var(--spacing-xxs)", minWidth: 0, flex: 1 }}>
            <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
              <div
                className="flex items-center justify-center shrink-0"
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "var(--radius-darrow-md)",
                  backgroundColor: "var(--bg-brand-primary)",
                }}
              >
                <FileText size={14} style={{ color: "var(--fg-brand-primary)" }} />
              </div>
              <span
                className="truncate"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--text-primary)",
                  lineHeight: "var(--line-height-sm)",
                }}
              >
                {sourceDoc.label}
              </span>
            </div>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-quaternary)",
                lineHeight: "var(--line-height-xs)",
                marginLeft: "var(--spacing-5xl)",
              }}
            >
              Source for "{fieldLabel}"
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center shrink-0"
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "var(--radius-darrow-sm)",
              border: "1px solid var(--border-primary)",
              backgroundColor: "var(--bg-primary)",
              cursor: "pointer",
              transition: "background-color 0.15s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-primary)";
            }}
          >
            <X size={16} style={{ color: "var(--fg-tertiary)" }} />
          </button>
        </div>

        {/* Toolbar */}
        <div
          className="flex items-center justify-between shrink-0"
          style={{
            padding: "var(--spacing-md) var(--spacing-3xl)",
            borderBottom: "1px solid var(--border-tertiary)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          {/* Page nav */}
          <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
            <button
              disabled={currentPage <= 1}
              onClick={() => goToPage(currentPage - 1)}
              className="flex items-center justify-center"
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "var(--radius-darrow-sm)",
                border: "1px solid var(--border-primary)",
                backgroundColor: "var(--bg-primary)",
                cursor: currentPage <= 1 ? "not-allowed" : "pointer",
                opacity: currentPage <= 1 ? 0.4 : 1,
                transition: "opacity 0.15s ease",
              }}
            >
              <ChevronLeft size={14} style={{ color: "var(--fg-tertiary)" }} />
            </button>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--text-tertiary)",
                lineHeight: "var(--line-height-xs)",
                whiteSpace: "nowrap",
              }}
            >
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => goToPage(currentPage + 1)}
              className="flex items-center justify-center"
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "var(--radius-darrow-sm)",
                border: "1px solid var(--border-primary)",
                backgroundColor: "var(--bg-primary)",
                cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
                opacity: currentPage >= totalPages ? 0.4 : 1,
                transition: "opacity 0.15s ease",
              }}
            >
              <ChevronRight size={14} style={{ color: "var(--fg-tertiary)" }} />
            </button>
          </div>

          {/* Zoom controls (decorative) */}
          <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
            <button
              className="flex items-center justify-center"
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "var(--radius-darrow-sm)",
                border: "1px solid var(--border-primary)",
                backgroundColor: "var(--bg-primary)",
                cursor: "pointer",
              }}
            >
              <ZoomOut size={14} style={{ color: "var(--fg-tertiary)" }} />
            </button>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--text-tertiary)",
                lineHeight: "var(--line-height-xs)",
                minWidth: "36px",
                textAlign: "center",
              }}
            >
              100%
            </span>
            <button
              className="flex items-center justify-center"
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "var(--radius-darrow-sm)",
                border: "1px solid var(--border-primary)",
                backgroundColor: "var(--bg-primary)",
                cursor: "pointer",
              }}
            >
              <ZoomIn size={14} style={{ color: "var(--fg-tertiary)" }} />
            </button>
          </div>
        </div>

        {/* PDF content area */}
        <div
          className="flex-1 overflow-auto"
          style={{
            padding: "var(--spacing-3xl)",
            backgroundColor: "var(--bg-tertiary)",
          }}
        >
          {/* Simulated PDF page */}
          <div
            style={{
              backgroundColor: "var(--bg-primary)",
              borderRadius: "var(--radius-darrow-md)",
              border: "1px solid var(--border-primary)",
              boxShadow: "var(--shadow-sm)",
              padding: "var(--spacing-4xl)",
              minHeight: "600px",
            }}
          >
            <pre
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-secondary)",
                lineHeight: "var(--line-height-base)",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                margin: 0,
              }}
            >
              {content}
            </pre>
          </div>
        </div>

        {/* Panel footer */}
        <div
          className="flex items-center justify-between shrink-0"
          style={{
            padding: "var(--spacing-lg) var(--spacing-3xl)",
            borderTop: "1px solid var(--border-primary)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-tiny)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-quaternary)",
              lineHeight: "var(--line-height-2xs)",
            }}
          >
            Document preview — read-only
          </span>
          <button
            onClick={onClose}
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--text-brand-tertiary)",
              lineHeight: "var(--line-height-xs)",
              background: "none",
              border: "none",
              padding: "var(--spacing-xs) var(--spacing-md)",
              borderRadius: "var(--radius-darrow-sm)",
              cursor: "pointer",
              transition: "background-color 0.12s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-brand-primary)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            Close
          </button>
        </div>
      </div>

      {/* Keyframe animations */}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </>
  );
}