import { useState, useRef, useEffect } from "react";
import {
  Download,
  FileText,
  FileSpreadsheet,
  Check,
  ChevronDown,
  Loader2,
  Globe,
} from "lucide-react";
import {
  GuidewireLogo,
  SalesforceLogo,
  GoogleDriveLogo,
  FederatoLogo,
  SixfoldLogo,
} from "./connector-logos";
import { useConnectors } from "./connectors-context";

interface FieldSection {
  title: string;
  fields: { key: string; label: string; value: string; isAiExtracted: boolean }[];
}

interface ExportDropdownProps {
  sections: FieldSection[];
  companyName: string;
}

/** Maps built-in connector IDs to their small (16px) logo components */
const BUILT_IN_LOGOS: Record<string, React.ReactNode> = {
  guidewire: <GuidewireLogo size={16} />,
  salesforce: <SalesforceLogo size={16} />,
  "google-drive": <GoogleDriveLogo size={16} />,
  federato: <FederatoLogo size={16} />,
  sixfold: <SixfoldLogo size={16} />,
};

export function ExportDropdown({
  sections,
  companyName,
}: ExportDropdownProps) {
  const { connectors } = useConnectors();
  const [isOpen, setIsOpen] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [pdfDone, setPdfDone] = useState(false);
  const [csvDone, setCsvDone] = useState(false);
  const [sendingTo, setSendingTo] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<Set<string>>(new Set());
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const generateCSV = () => {
    const rows: string[][] = [["Section", "Field", "Value", "Source"]];
    sections.forEach((section) => {
      section.fields.forEach((field) => {
        rows.push([
          section.title,
          field.label,
          `"${field.value.replace(/"/g, '""')}"`,
          field.isAiExtracted ? "AI-Extracted" : "Manually Edited",
        ]);
      });
    });
    return rows.map((r) => r.join(",")).join("\n");
  };

  const handleExportCSV = () => {
    setExportingCsv(true);
    // Small delay for visual feedback
    setTimeout(() => {
      const csv = generateCSV();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${companyName.replace(/\s+/g, "_")}_Submission_Breakdown.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setExportingCsv(false);
      setCsvDone(true);
      setTimeout(() => setCsvDone(false), 2000);
    }, 600);
  };

  const handleExportPDF = () => {
    setExportingPdf(true);
    // Generate a printable HTML and trigger print
    setTimeout(() => {
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        setExportingPdf(false);
        return;
      }

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${companyName} — Submission Breakdown</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #181d27; max-width: 720px; margin: 0 auto; }
            h1 { font-size: 20px; font-weight: 600; margin-bottom: 4px; }
            .subtitle { font-size: 14px; color: #535862; margin-bottom: 32px; }
            .section-title { font-size: 10px; font-weight: 600; color: #717680; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 24px; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e7e5e4; }
            .field-row { display: flex; padding: 8px 0; border-bottom: 1px solid #f5f5f5; }
            .field-label { width: 180px; font-size: 13px; font-weight: 500; color: #535862; flex-shrink: 0; }
            .field-value { flex: 1; font-size: 13px; color: #181d27; }
            .ai-tag { font-size: 10px; color: #717680; margin-left: 8px; }
            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e7e5e4; font-size: 10px; color: #717680; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          <h1>${companyName} — Submission Breakdown</h1>
          <div class="subtitle">Generated on ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })} by Darrow Submission Enrichment</div>
          ${sections
            .map(
              (section) => `
            <div class="section-title">${section.title}</div>
            ${section.fields
              .map(
                (field) => `
              <div class="field-row">
                <div class="field-label">${field.label}</div>
                <div class="field-value">${field.value}<span class="ai-tag">${field.isAiExtracted ? "(AI)" : "(Edited)"}</span></div>
              </div>
            `
              )
              .join("")}
          `
            )
            .join("")}
          <div class="footer">Darrow Litigation Intelligence • Submission Enrichment Platform • Confidential</div>
        </body>
        </html>
      `;

      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
      };

      setExportingPdf(false);
      setPdfDone(true);
      setTimeout(() => setPdfDone(false), 2000);
    }, 600);
  };

  const handleSendTo = (targetId: string) => {
    setSendingTo(targetId);
    // Simulate sending data to the target
    setTimeout(() => {
      setSentTo((prev) => new Set([...prev, targetId]));
      setSendingTo(null);
    }, 1500);
  };

  return (
    <div style={{ position: "relative" }}>
      <button
        ref={triggerRef}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center"
        style={{
          gap: "var(--spacing-sm)",
          height: "36px",
          padding: "0 var(--spacing-lg)",
          borderRadius: "var(--radius-darrow-md)",
          border: "1px solid var(--border-secondary)",
          backgroundColor: "var(--bg-primary)",
          cursor: "pointer",
          fontFamily: "'Inter', sans-serif",
          fontSize: "var(--text-xs)",
          fontWeight: "var(--font-weight-semibold)",
          color: "var(--text-secondary)",
          lineHeight: "var(--line-height-xs)",
          transition: "background-color 0.12s ease, border-color 0.12s ease",
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.backgroundColor = "var(--bg-primary)";
        }}
      >
        <Download size={14} style={{ color: "var(--fg-tertiary)" }} />
        Export
        <ChevronDown
          size={12}
          style={{
            color: "var(--fg-quaternary)",
            transition: "transform 0.2s ease",
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
          }}
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          style={{
            position: "absolute",
            top: "calc(100% + var(--spacing-xs))",
            right: 0,
            minWidth: "200px",
            backgroundColor: "var(--bg-primary)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--radius-darrow-md)",
            boxShadow: "var(--shadow-lg)",
            zIndex: 50,
            padding: "var(--spacing-xs) 0",
            animation: "tooltipFadeIn 0.15s ease-out",
          }}
        >
          {/* PDF */}
          <button
            onClick={() => {
              handleExportPDF();
              setIsOpen(false);
            }}
            className="flex items-center w-full"
            style={{
              gap: "var(--spacing-lg)",
              padding: "var(--spacing-md) var(--spacing-xl)",
              border: "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-secondary)",
              lineHeight: "var(--line-height-sm)",
              textAlign: "left",
              transition: "background-color 0.12s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            {pdfDone ? (
              <Check size={16} style={{ color: "var(--fg-success-primary)" }} />
            ) : (
              <FileText size={16} style={{ color: "var(--fg-tertiary)" }} />
            )}
            <div className="flex flex-col" style={{ gap: "0" }}>
              <span>Export as PDF</span>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-compact)",
                }}
              >
                Printable report
              </span>
            </div>
          </button>

          {/* Separator */}
          <div
            style={{
              height: "1px",
              backgroundColor: "var(--border-tertiary)",
              margin: "var(--spacing-xs) 0",
            }}
          />

          {/* CSV */}
          <button
            onClick={() => {
              handleExportCSV();
              setIsOpen(false);
            }}
            className="flex items-center w-full"
            style={{
              gap: "var(--spacing-lg)",
              padding: "var(--spacing-md) var(--spacing-xl)",
              border: "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-secondary)",
              lineHeight: "var(--line-height-sm)",
              textAlign: "left",
              transition: "background-color 0.12s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            {csvDone ? (
              <Check size={16} style={{ color: "var(--fg-success-primary)" }} />
            ) : (
              <FileSpreadsheet
                size={16}
                style={{ color: "var(--fg-tertiary)" }}
              />
            )}
            <div className="flex flex-col" style={{ gap: "0" }}>
              <span>Export as CSV</span>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-compact)",
                }}
              >
                Spreadsheet format
              </span>
            </div>
          </button>

          {/* Separator */}
          <div
            style={{
              height: "1px",
              backgroundColor: "var(--border-tertiary)",
              margin: "var(--spacing-xs) 0",
            }}
          />

          {/* Send to connectors */}
          <div
            style={{
              padding: "var(--spacing-md) var(--spacing-xl) var(--spacing-xs)",
            }}
          >
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-tiny)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-quaternary)",
                lineHeight: "var(--line-height-2xs)",
                letterSpacing: "0.06em",
                textTransform: "uppercase" as const,
              }}
            >
              Send to
            </span>
          </div>
          {connectors.map((target) => (
            <button
              key={target.id}
              onClick={() => {
                handleSendTo(target.id);
                setIsOpen(false);
              }}
              className="flex items-center w-full"
              style={{
                gap: "var(--spacing-lg)",
                padding: "var(--spacing-md) var(--spacing-xl)",
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-secondary)",
                lineHeight: "var(--line-height-sm)",
                textAlign: "left",
                transition: "background-color 0.12s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = "var(--bg-secondary)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              {sendingTo === target.id ? (
                <Loader2
                  size={16}
                  style={{
                    color: "var(--fg-brand-primary)",
                    animation: "exportSpin 1s linear infinite",
                    flexShrink: 0,
                  }}
                />
              ) : sentTo.has(target.id) ? (
                <Check size={16} style={{ color: "var(--fg-success-primary)", flexShrink: 0 }} />
              ) : (
                <span className="flex items-center justify-center shrink-0" style={{ width: "16px", height: "16px" }}>
                  {BUILT_IN_LOGOS[target.id] || <Globe size={16} />}
                </span>
              )}
              <div className="flex flex-col" style={{ gap: "0" }}>
                <span>{target.name}</span>
                {sentTo.has(target.id) ? (
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-medium)",
                      color: "var(--status-success-text)",
                      lineHeight: "var(--line-height-compact)",
                    }}
                  >
                    Sent successfully
                  </span>
                ) : (
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "var(--text-xs)",
                      fontWeight: "var(--font-weight-normal)",
                      color: "var(--text-quaternary)",
                      lineHeight: "var(--line-height-compact)",
                    }}
                  >
                    Export enrichment data
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      <style>{`
        @keyframes exportSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}