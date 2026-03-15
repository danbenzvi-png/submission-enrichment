import { useCallback, useRef, useState, useEffect } from "react";
import { Upload, FileText, X, CheckCircle, File, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FileUploadZoneProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];

function getFileIcon(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return <FileText size={20} style={{ color: "var(--fg-error-primary)" }} />;
  if (["doc", "docx"].includes(ext || ""))
    return <FileText size={20} style={{ color: "var(--fg-brand-primary)" }} />;
  if (["xls", "xlsx", "csv"].includes(ext || ""))
    return <FileText size={20} style={{ color: "var(--fg-success-primary)" }} />;
  return <File size={20} style={{ color: "var(--fg-brand-primary)" }} />;
}

export function FileUploadZone({ file, onFileChange }: FileUploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const validateFile = useCallback((f: File): string | null => {
    if (f.size > MAX_FILE_SIZE) return "File exceeds 20 MB limit";
    if (!ACCEPTED_TYPES.includes(f.type) && f.type !== "") {
      return "Unsupported file format";
    }
    return null;
  }, []);

  const processFile = useCallback(
    (f: File) => {
      const validationError = validateFile(f);
      if (validationError) {
        setError(validationError);
        setTimeout(() => setError(null), 4000);
        return;
      }
      setError(null);
      setIsUploading(true);
      setUploadProgress(0);
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30 + 10;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setUploadProgress(100);
          setTimeout(() => {
            setIsUploading(false);
            onFileChange(f);
          }, 300);
        } else {
          setUploadProgress(Math.min(progress, 95));
        }
      }, 150);
    },
    [validateFile, onFileChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) processFile(droppedFile);
    },
    [processFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) processFile(selectedFile);
      // Reset so user can re-select same file
      e.target.value = "";
    },
    [processFile]
  );

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Uploading state
  if (isUploading) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center w-full"
        style={{
          padding: "var(--spacing-3xl) var(--spacing-xl)",
          borderRadius: "var(--radius-darrow-xl)",
          border: "1px solid var(--border-brand)",
          backgroundColor: "var(--bg-brand-primary)",
          gap: "var(--spacing-lg)",
        }}
      >
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "var(--text-sm)",
            fontWeight: "var(--font-weight-medium)",
            color: "var(--text-brand-tertiary)",
            lineHeight: "var(--line-height-base)",
          }}
        >
          Processing document…
        </span>
        <div
          className="w-full"
          style={{
            height: "4px",
            borderRadius: "var(--radius-full)",
            backgroundColor: "var(--bg-brand-secondary)",
            overflow: "hidden",
            maxWidth: "240px",
          }}
        >
          <motion.div
            style={{
              height: "100%",
              borderRadius: "var(--radius-full)",
              backgroundColor: "var(--bg-brand-solid)",
            }}
            initial={{ width: "0%" }}
            animate={{ width: `${uploadProgress}%` }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          />
        </div>
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--font-weight-normal)",
            color: "var(--text-quaternary)",
            lineHeight: "var(--line-height-xs)",
          }}
        >
          {Math.round(uploadProgress)}%
        </span>
      </motion.div>
    );
  }

  // File uploaded state
  if (file) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="flex items-center w-full"
        style={{
          padding: "var(--spacing-lg) var(--spacing-xl)",
          borderRadius: "var(--radius-darrow-xl)",
          border: "1px solid var(--border-brand)",
          backgroundColor: "var(--bg-brand-primary)",
          gap: "var(--spacing-lg)",
        }}
      >
        <div
          className="flex items-center justify-center shrink-0"
          style={{
            width: "var(--size-icon-3xl)",
            height: "var(--size-icon-3xl)",
            borderRadius: "var(--radius-darrow-md)",
            backgroundColor: "var(--bg-primary)",
            border: "1px solid var(--border-primary)",
          }}
        >
          {getFileIcon(file.name)}
        </div>
        <div className="flex flex-col flex-1 min-w-0">
          <span
            className="truncate"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-medium)",
              color: "var(--text-primary)",
              lineHeight: "var(--line-height-base)",
            }}
          >
            {file.name}
          </span>
          <div className="flex items-center" style={{ gap: "var(--spacing-md)" }}>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-tertiary)",
                lineHeight: "var(--line-height-xs)",
              }}
            >
              {formatFileSize(file.size)}
            </span>
            <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
              <CheckCircle size={12} style={{ color: "var(--fg-success-primary)" }} />
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "var(--text-xs)",
                  fontWeight: "var(--font-weight-medium)",
                  color: "var(--text-success-primary)",
                  lineHeight: "var(--line-height-xs)",
                }}
              >
                Ready
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => onFileChange(null)}
          className="flex items-center justify-center shrink-0"
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "var(--radius-darrow-md)",
            border: "none",
            backgroundColor: "transparent",
            cursor: "pointer",
            transition: "background-color 0.15s ease",
          }}
          aria-label="Remove file"
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = "var(--bg-brand-secondary)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
        >
          <X size={16} style={{ color: "var(--fg-tertiary)" }} />
        </button>
      </motion.div>
    );
  }

  // Default dropzone
  return (
    <div className="flex flex-col" style={{ gap: "var(--spacing-sm)" }}>
      <div
        className="flex flex-col items-center justify-center w-full cursor-pointer"
        style={{
          padding: "var(--spacing-3xl) var(--spacing-xl)",
          borderRadius: "var(--radius-darrow-xl)",
          border: `2px dashed ${isDragOver ? "var(--border-brand)" : "var(--border-secondary)"}`,
          backgroundColor: isDragOver ? "var(--bg-brand-primary)" : "var(--bg-secondary)",
          gap: "var(--spacing-lg)",
          transition: "border-color 0.2s ease, background-color 0.2s ease",
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.gif,.webp,.svg,.tiff,.bmp"
          onChange={handleInputChange}
        />

        <motion.div
          className="flex items-center justify-center"
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "var(--radius-darrow-lg)",
            backgroundColor: "var(--bg-primary)",
            border: "1px solid var(--border-primary)",
            boxShadow: "var(--shadow-xs)",
          }}
          animate={isDragOver ? { scale: 1.08, rotate: -4 } : { scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <Upload
            size={20}
            style={{
              color: isDragOver
                ? "var(--fg-brand-primary)"
                : "var(--fg-tertiary)",
              transition: "color 0.15s ease",
            }}
          />
        </motion.div>

        <div className="flex flex-col items-center" style={{ gap: "var(--spacing-xs)" }}>
          <div className="flex items-center" style={{ gap: "var(--spacing-xs)" }}>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-semibold)",
                color: "var(--text-brand-tertiary)",
                lineHeight: "var(--line-height-base)",
              }}
            >
              Click to upload
            </span>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-sm)",
                fontWeight: "var(--font-weight-normal)",
                color: "var(--text-tertiary)",
                lineHeight: "var(--line-height-base)",
              }}
            >
              or drag and drop
            </span>
          </div>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "var(--text-xs)",
              fontWeight: "var(--font-weight-normal)",
              color: "var(--text-quaternary)",
              lineHeight: "var(--line-height-xs)",
            }}
          >
            PDF, DOCX, XLSX, or CSV — max 20 MB
          </span>
        </div>
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center"
            style={{
              gap: "var(--spacing-sm)",
              padding: "var(--spacing-sm) var(--spacing-lg)",
              borderRadius: "var(--radius-darrow-md)",
              backgroundColor: "var(--bg-error-primary)",
            }}
          >
            <AlertCircle size={14} style={{ color: "var(--fg-error-primary)", flexShrink: 0 }} />
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "var(--text-xs)",
                fontWeight: "var(--font-weight-medium)",
                color: "var(--text-error-primary)",
                lineHeight: "var(--line-height-xs)",
              }}
            >
              {error}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}