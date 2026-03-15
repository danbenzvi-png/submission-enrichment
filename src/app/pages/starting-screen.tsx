import { useState, useCallback, useEffect, useRef } from "react";
import { Search, ArrowRight, Command, Sparkles, AlertTriangle, X } from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { FileUploadZone } from "../components/file-upload-zone";
import { Button } from "../components/ui/button";

const SUGGESTED_COMPANIES = [
  { name: "Acme Corporation", industry: "Manufacturing", ticker: "ACME" },
  { name: "Globex Industries", industry: "Technology", ticker: "GLBX" },
  { name: "Initech Solutions", industry: "Financial Services", ticker: "INTC" },
  { name: "Umbrella Corp", industry: "Pharmaceuticals", ticker: "UMBR" },
  { name: "Soylent Corp", industry: "Food & Beverage", ticker: "SOYC" },
  { name: "Massive Dynamic", industry: "Conglomerate", ticker: "MSDY" },
  { name: "Wayne Enterprises", industry: "Defense & Tech", ticker: "WAYN" },
  { name: "Stark Industries", industry: "Aerospace", ticker: "STRK" },
];

export function StartingScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const passedState = (location.state as {
    returnReason?: string;
    companyName?: string;
  }) || {};

  const isEntityMismatch = passedState.returnReason === "no-entity-match";
  const returnedCompanyName = passedState.companyName || "";

  const [companyName, setCompanyName] = useState(isEntityMismatch ? returnedCompanyName : "");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const [showReturnBanner, setShowReturnBanner] = useState(isEntityMismatch);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const inputCardRef = useRef<HTMLDivElement>(null);

  const isReady = companyName.trim().length > 0 || uploadedFile !== null;

  const filteredSuggestions = companyName.trim().length > 0
    ? SUGGESTED_COMPANIES.filter((c) =>
        c.name.toLowerCase().includes(companyName.toLowerCase()) ||
        c.ticker.toLowerCase().includes(companyName.toLowerCase())
      )
    : SUGGESTED_COMPANIES;

  // Keyboard shortcut: Cmd/Ctrl + K to focus search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Click outside to close suggestions
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        e.target !== inputRef.current
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Auto-focus and select input when returning from entity mismatch
  useEffect(() => {
    if (isEntityMismatch && inputRef.current) {
      // Small delay to let the page animate in
      const timer = setTimeout(() => {
        // Scroll the input card into view on smaller screens where the banner may push it down
        inputCardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        // Then focus and select after scroll settles
        const focusTimer = setTimeout(() => {
          inputRef.current?.focus();
          inputRef.current?.select();
        }, 300);
        return () => clearTimeout(focusTimer);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [isEntityMismatch]);

  // Clear location state on mount so refresh doesn't re-trigger
  useEffect(() => {
    if (isEntityMismatch) {
      window.history.replaceState({}, "");
    }
  }, [isEntityMismatch]);

  const handleSelectSuggestion = useCallback((name: string) => {
    setCompanyName(name);
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
  }, []);

  const handleClearInput = useCallback(() => {
    setCompanyName("");
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
    // Re-focus the input after clearing
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!showSuggestions) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) =>
          prev < filteredSuggestions.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) =>
          prev > 0 ? prev - 1 : filteredSuggestions.length - 1
        );
      } else if (e.key === "Enter" && selectedSuggestionIndex >= 0) {
        e.preventDefault();
        handleSelectSuggestion(filteredSuggestions[selectedSuggestionIndex].name);
      } else if (e.key === "Escape") {
        setShowSuggestions(false);
      }
    },
    [showSuggestions, selectedSuggestionIndex, filteredSuggestions, handleSelectSuggestion]
  );

  const handleStartAnalysis = useCallback(() => {
    if (!isReady) return;
    navigate("/entity-validation", {
      state: {
        companyName: companyName || "Acme Corporation",
        fileName: uploadedFile?.name,
      },
    });
  }, [isReady, companyName, uploadedFile, navigate]);

  return (
    <div
      className="flex flex-col items-center"
      style={{
        padding: "var(--spacing-7xl) var(--spacing-4xl) var(--spacing-5xl)",
        background:
          "linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 50%, var(--bg-primary-alt) 100%)",
        minHeight: "100%",
      }}
    >
      {/* Hero section */}
      <motion.div
        className="flex flex-col items-center"
        style={{
          gap: "var(--spacing-lg)",
          marginBottom: "var(--spacing-5xl)",
          maxWidth: "var(--content-max-width-md)",
          textAlign: "center",
        }}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {/* Brand pill */}
        <div
          className="flex items-center"
          style={{
            gap: "var(--spacing-sm)",
            padding: "var(--spacing-xs) var(--spacing-lg)",
            borderRadius: "var(--radius-full)",
            backgroundColor: "var(--bg-brand-primary)",
            border: "1px solid var(--status-brand-border)",
            marginBottom: "var(--spacing-md)",
          }}
        >
          <Sparkles size={12} style={{ color: "var(--fg-brand-primary)" }} />
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--text-brand-tertiary)",
              lineHeight: "var(--line-height-xs)",
            }}
          >
            AI-Powered Litigation Intelligence
          </span>
        </div>

        <h2
          style={{
            fontFamily: "var(--font-family-base)",
            fontSize: "var(--text-2xl)",
            fontWeight: "var(--font-weight-semibold)",
            color: "var(--text-primary)",
            lineHeight: "var(--line-height-display-sm)",
            margin: 0,
          }}
        >
          Smarter Underwriting Starts Here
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
          Upload a submission or search a company to uncover litigation risk,
          peer benchmarks, and exposure insights.
        </p>
      </motion.div>

      {/* Return banner — entity mismatch */}
      <AnimatePresence>
        {showReturnBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto", marginBottom: "var(--spacing-xl)" }}
            exit={{ opacity: 0, y: -8, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex items-start w-full"
            style={{
              maxWidth: "var(--content-max-width-sm)",
              padding: "var(--spacing-lg) var(--spacing-xl)",
              gap: "var(--spacing-lg)",
              borderRadius: "var(--radius-darrow-md)",
              backgroundColor: "var(--status-warning-bg)",
              border: "1px solid var(--status-warning-border)",
            }}
          >
            <AlertTriangle
              size={16}
              className="shrink-0"
              style={{
                color: "var(--status-warning-text)",
                marginTop: "var(--spacing-xxs)",
              }}
            />
            <div
              className="flex flex-col flex-1 min-w-0"
              style={{ gap: "var(--spacing-xxs)" }}
            >
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-sm)",
                  fontWeight: "var(--font-weight-semibold)",
                  color: "var(--status-warning-text)",
                  lineHeight: "var(--line-height-sm)",
                }}
              >
                No matching entity found
              </span>
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-tertiary)",
                  lineHeight: "var(--line-height-xs)",
                }}
              >
                None of the entities matched{" "}
                <span
                  style={{
                    fontWeight: "var(--font-weight-medium)",
                    color: "var(--text-secondary)",
                  }}
                >
                  "{returnedCompanyName}"
                </span>
                . Try a different company name, legal name, or upload a submission document.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowReturnBanner(false)}
              className="shrink-0 flex items-center justify-center"
              style={{
                width: "20px",
                height: "20px",
                borderRadius: "var(--radius-xs)",
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                padding: 0,
                color: "var(--text-quaternary)",
                transition: `color var(--transition-fast)`,
                outline: "none",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "var(--text-secondary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "var(--text-quaternary)";
              }}
              aria-label="Dismiss banner"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input card */}
      <motion.div
        className="flex flex-col w-full"
        style={{
          maxWidth: "var(--content-max-width-sm)",
          gap: "var(--spacing-3xl)",
          padding: "var(--spacing-3xl)",
          borderRadius: "var(--radius-darrow-2xl)",
          border: "1px solid var(--border-primary)",
          backgroundColor: "var(--bg-primary)",
          boxShadow: "var(--shadow-sm)",
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
        ref={inputCardRef}
      >
        {/* Search input */}
        <div className="flex flex-col" style={{ gap: "var(--spacing-sm)" }}>
          <div
            className="flex items-center justify-between"
          >
            <label
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--text-secondary)",
                lineHeight: "var(--line-height-sm)",
              }}
            >
              Company name
            </label>
            {/* Keyboard shortcut hint */}
            <div
              className="flex items-center"
              style={{
                gap: "var(--spacing-xxs)",
                opacity: 0.6,
              }}
            >
              <kbd
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-tiny)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-tiny)",
                  padding: "var(--spacing-xxs) var(--spacing-xs)",
                  borderRadius: "var(--radius-xs)",
                  border: "1px solid var(--border-primary)",
                  backgroundColor: "var(--bg-tertiary)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "var(--spacing-xxs)",
                }}
              >
                <Command size={9} style={{ color: "var(--fg-quaternary)" }} />
                K
              </kbd>
            </div>
          </div>
          <div className="relative w-full">
            <Search
              size={18}
              className="absolute"
              style={{
                left: "var(--spacing-lg)",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--fg-quaternary)",
                pointerEvents: "none",
                transition: `color var(--transition-fast)`,
                outline: "none",
              }}
            />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search company name or ticker..."
              value={companyName}
              onChange={(e) => {
                setCompanyName(e.target.value);
                setShowSuggestions(true);
                setSelectedSuggestionIndex(-1);
              }}
              onKeyDown={handleInputKeyDown}
              disabled={uploadedFile !== null}
              className="w-full outline-none placeholder:text-[var(--text-placeholder)]"
              style={{
                fontFamily: "var(--font-family-base)",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-primary)",
                lineHeight: "var(--line-height-sm)",
                height: "var(--size-input-height)",
                padding: companyName.trim().length > 0
                  ? "0 var(--spacing-5xl) 0 var(--spacing-5xl)"
                  : "0 var(--spacing-xl) 0 var(--spacing-5xl)",
                borderRadius: "var(--radius-darrow-md)",
                border: "1px solid var(--border-secondary)",
                backgroundColor: uploadedFile
                  ? "var(--bg-disabled)"
                  : "var(--bg-primary)",
                transition: `border-color var(--transition-fast), box-shadow var(--transition-fast)`,
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "var(--border-brand-alt)";
                e.currentTarget.style.boxShadow = "var(--focus-ring)";
                setShowSuggestions(true);
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "var(--border-secondary)";
                e.currentTarget.style.boxShadow = "none";
                // Delay to allow click on suggestion
                setTimeout(() => setShowSuggestions(false), 200);
              }}
              role="combobox"
              aria-expanded={showSuggestions}
              aria-autocomplete="list"
              aria-controls="company-suggestions"
            />

            {/* Clear input button */}
            <AnimatePresence>
              {companyName.trim().length > 0 && !uploadedFile && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.12, ease: "easeOut" }}
                  onClick={handleClearInput}
                  className="absolute flex items-center justify-center"
                  style={{
                    right: "var(--spacing-lg)",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "20px",
                    height: "20px",
                    borderRadius: "var(--radius-full)",
                    border: "none",
                    backgroundColor: "var(--bg-primary-alt)",
                    cursor: "pointer",
                    padding: 0,
                    color: "var(--fg-quaternary)",
                    transition: `background-color var(--transition-fast), color var(--transition-fast)`,
                    outline: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "var(--bg-tertiary)";
                    e.currentTarget.style.color = "var(--fg-secondary)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
                    e.currentTarget.style.color = "var(--fg-quaternary)";
                  }}
                  aria-label="Clear search"
                >
                  <X size={12} />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Suggestions dropdown */}
            <AnimatePresence>
              {showSuggestions && !uploadedFile && filteredSuggestions.length > 0 && (
                <motion.div
                  ref={suggestionsRef}
                  id="company-suggestions"
                  role="listbox"
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute w-full"
                  style={{
                    top: "calc(100% + var(--spacing-xs))",
                    left: 0,
                    zIndex: 50,
                    borderRadius: "var(--radius-darrow-md)",
                    border: "1px solid var(--border-primary)",
                    backgroundColor: "var(--bg-primary)",
                    boxShadow: "var(--shadow-lg)",
                    maxHeight: "240px",
                    overflowY: "auto",
                    padding: "var(--spacing-xs) 0",
                  }}
                >
                  {companyName.trim().length === 0 && (
                    <div
                      style={{
                        padding: "var(--spacing-sm) var(--spacing-lg)",
                        fontFamily: "var(--font-family-base)",
                        fontSize: "var(--text-tiny)",
                        fontWeight: "var(--font-weight-semibold)",
                        color: "var(--text-quaternary)",
                        lineHeight: "var(--line-height-2xs)",
                        textTransform: "uppercase",
                        letterSpacing: "var(--letter-spacing-wide)",
                      }}
                    >
                      Suggestions
                    </div>
                  )}
                  {filteredSuggestions.map((company, idx) => (
                    <div
                      key={company.ticker}
                      role="option"
                      aria-selected={idx === selectedSuggestionIndex}
                      className="flex items-center cursor-pointer"
                      style={{
                        padding: "var(--spacing-md) var(--spacing-lg)",
                        gap: "var(--spacing-lg)",
                        backgroundColor:
                          idx === selectedSuggestionIndex
                            ? "var(--bg-brand-primary)"
                            : "transparent",
                        transition: `background-color var(--transition-fast)`,
                      }}
                      onMouseEnter={(e) => {
                        setSelectedSuggestionIndex(idx);
                        e.currentTarget.style.backgroundColor =
                          "var(--bg-brand-primary)";
                      }}
                      onMouseLeave={(e) => {
                        if (idx !== selectedSuggestionIndex) {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectSuggestion(company.name);
                      }}
                    >
                      <div
                        className="flex items-center justify-center shrink-0"
                        style={{
                          width: "var(--size-icon-lg)",
                          height: "var(--size-icon-lg)",
                          borderRadius: "var(--radius-darrow-sm)",
                          backgroundColor: "var(--bg-primary-alt)",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-tiny)",
                            fontWeight: "var(--font-weight-semibold)",
                            color: "var(--text-quaternary)",
                            lineHeight: 1,
                          }}
                        >
                          {company.ticker.slice(0, 2)}
                        </span>
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span
                          className="truncate"
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-sm)",
                            fontWeight: "var(--font-weight-medium)",
                            color: "var(--text-primary)",
                            lineHeight: "var(--line-height-base)",
                          }}
                        >
                          {company.name}
                        </span>
                        <span
                          className="truncate"
                          style={{
                            fontFamily: "var(--font-family-base)",
                            fontSize: "var(--text-xs)",
                            fontWeight: "var(--font-weight-normal)",
                            color: "var(--text-quaternary)",
                            lineHeight: "var(--line-height-compact)",
                          }}
                        >
                          {company.industry}
                        </span>
                      </div>
                      <span
                        style={{
                          fontFamily: "var(--font-family-base)",
                          fontSize: "var(--text-xs)",
                          fontWeight: "var(--font-weight-medium)",
                          color: "var(--text-quaternary)",
                          lineHeight: "var(--line-height-compact)",
                        }}
                      >
                        {company.ticker}
                      </span>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Divider with "or" */}
        <div
          className="flex items-center w-full"
          style={{ gap: "var(--spacing-xl)" }}
        >
          <div
            className="flex-1"
            style={{
              height: "1px",
              backgroundColor: "var(--border-primary)",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--text-quaternary)",
              lineHeight: "var(--line-height-xs)",
              textTransform: "uppercase",
              letterSpacing: "var(--letter-spacing-wide)",
            }}
          >
            or
          </span>
          <div
            className="flex-1"
            style={{
              height: "1px",
              backgroundColor: "var(--border-primary)",
            }}
          />
        </div>

        {/* Upload zone */}
        <FileUploadZone file={uploadedFile} onFileChange={setUploadedFile} />

        {/* CTA Button */}
        <div className="flex flex-col" style={{ gap: "var(--spacing-md)" }}>
          <button
            onClick={handleStartAnalysis}
            disabled={!isReady}
            style={{
              width: "100%",
              height: "var(--size-button-xl)",
              borderRadius: "var(--radius-darrow-md)",
              fontFamily: "var(--font-family-base)",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-semibold)",
              letterSpacing: "var(--letter-spacing-tight)",
              gap: "var(--spacing-md)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: isReady ? "pointer" : "not-allowed",
              opacity: isReady ? 1 : 0.45,
              border: "none",
              outline: "none",
              color: "var(--text-white)",
              background: isReady
                ? "linear-gradient(135deg, var(--bg-brand-solid-hover) 0%, var(--bg-brand-solid) 50%, #3d2f66 100%)"
                : "var(--bg-brand-solid)",
              boxShadow: isReady
                ? "var(--shadow-button-primary-hover)"
                : "none",
              transition: `all var(--transition-normal)`,
              position: "relative",
              overflow: "hidden",
            }}
            onMouseEnter={(e) => {
              if (!isReady) return;
              e.currentTarget.style.background = `linear-gradient(135deg, var(--bg-brand-solid-hover) 0%, var(--bg-brand-solid) 100%)`;
              e.currentTarget.style.boxShadow = "var(--shadow-card-hover)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              if (!isReady) return;
              e.currentTarget.style.background = `linear-gradient(135deg, var(--bg-brand-solid-hover) 0%, var(--bg-brand-solid) 50%, #3d2f66 100%)`;
              e.currentTarget.style.boxShadow = "var(--shadow-button-primary-hover)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
            onMouseDown={(e) => {
              if (!isReady) return;
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "var(--shadow-button-primary)";
            }}
            onFocus={(e) => {
              if (isReady) e.currentTarget.style.boxShadow = "var(--focus-ring)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.boxShadow = isReady ? "var(--shadow-button-primary-hover)" : "none";
            }}
          >
            Analyze Submission
            <ArrowRight size={16} />
          </button>

          {/* Helper text */}
          <AnimatePresence>
            {!isReady && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-normal)",
                  color: "var(--text-quaternary)",
                  lineHeight: "var(--line-height-xs)",
                  textAlign: "center",
                  margin: 0,
                }}
              >
                Enter a company name or upload a document to begin
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}