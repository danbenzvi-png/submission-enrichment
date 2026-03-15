/**
 * Inline SVG brand logos for each connector integration.
 * Each renders at the given `size` (default 24px) inside a viewBox.
 */

interface LogoProps {
  size?: number;
}

/** Guidewire — the "GW" shield / teal wave mark */
export function GuidewireLogo({ size = 24 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Guidewire"
    >
      {/* Teal shield shape */}
      <path
        d="M24 4L6 12v14c0 10.5 7.8 20.3 18 22.8C34.2 46.3 42 36.5 42 26V12L24 4Z"
        fill="#00A3A1"
      />
      {/* White "G" letterform */}
      <path
        d="M24 14c-5.52 0-10 4.48-10 10s4.48 10 10 10c3.6 0 6.76-1.9 8.52-4.76H28.4a6.04 6.04 0 01-4.4 1.84c-3.36 0-6.08-2.72-6.08-6.08s2.72-6.08 6.08-6.08c1.68 0 3.2.68 4.3 1.78l-4.3 4.3h10v-10l-3.1 3.1A9.94 9.94 0 0024 14Z"
        fill="#ffffff"
      />
    </svg>
  );
}

/** Salesforce — the blue cloud mark */
export function SalesforceLogo({ size = 24 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Salesforce"
    >
      {/* Cloud shape */}
      <path
        d="M20.1 12.6a9.42 9.42 0 017.02 3.14 7.54 7.54 0 013.38-.8c4.18 0 7.56 3.38 7.56 7.56 0 .54-.06 1.06-.16 1.56A6.3 6.3 0 0142 30.3c0 3.48-2.82 6.3-6.3 6.3-.5 0-1-.06-1.46-.18a7.52 7.52 0 01-6.24 3.32 7.49 7.49 0 01-5.28-2.18A8.58 8.58 0 0117 39.74a8.64 8.64 0 01-7.38-4.14A7.56 7.56 0 016 28.2c0-3.06 1.82-5.7 4.44-6.88a9.3 9.3 0 01-.12-1.5c0-5.36 4.34-9.7 9.7-9.7.24 0 .08.48.08.48Z"
        fill="#00A1E0"
      />
      {/* "Sf" text hint */}
      <text
        x="24"
        y="31"
        textAnchor="middle"
        style={{
          fontSize: "11px",
          fontFamily: "'Inter', sans-serif",
          fontWeight: "var(--font-weight-bold)",
          fill: "var(--text-white)",
        }}
      >
        sf
      </text>
    </svg>
  );
}

/** Google Drive — the triangular icon with green, yellow, blue */
export function GoogleDriveLogo({ size = 24 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google Drive"
    >
      {/* Green piece */}
      <path d="M15.8 6h16.4L24 20.5 15.8 6Z" fill="#0F9D58" />
      {/* Yellow piece */}
      <path d="M32.2 6L44 26.5H27.6L15.8 6h16.4Z" fill="#FFCD40" />
      {/* Blue piece */}
      <path d="M44 26.5L36.2 42H11.8L4 26.5h40Z" fill="#4285F4" />
      {/* Green-blue overlap */}
      <path d="M4 26.5L15.8 6 24 20.5 12.2 42 4 26.5Z" fill="#0F9D58" opacity="0.8" />
      {/* Yellow-blue overlap */}
      <path d="M24 20.5l8.2-14.5L44 26.5H27.6L24 20.5Z" fill="#FFCD40" opacity="0.8" />
      {/* Center triangle overlay */}
      <path d="M24 20.5L12.2 42h23.6L44 26.5H27.6L24 20.5Z" fill="#4285F4" opacity="0.7" />
    </svg>
  );
}

/** Federato — the "F" lettermark with indigo/navy tones */
export function FederatoLogo({ size = 24 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Federato"
    >
      {/* Dark background rounded square */}
      <rect x="4" y="4" width="40" height="40" rx="10" fill="#1B2A4A" />
      {/* "F" letterform */}
      <path
        d="M16 12h18v5H22v5h10v5H22v11h-6V12Z"
        fill="#4FC3F7"
      />
      {/* Accent bar */}
      <rect x="34" y="12" width="4" height="5" rx="1" fill="#81D4FA" />
    </svg>
  );
}

/** Sixfold — a hexagonal mark in teal-green */
export function SixfoldLogo({ size = 24 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Sixfold"
    >
      {/* Hexagon background */}
      <path
        d="M24 3L42.2 13.5V34.5L24 45L5.8 34.5V13.5L24 3Z"
        fill="#0B5B4C"
      />
      {/* Inner hexagon */}
      <path
        d="M24 10L36 17v14l-12 7-12-7V17l12-7Z"
        fill="#12A085"
        opacity="0.6"
      />
      {/* "6" numeral */}
      <text
        x="24"
        y="30"
        textAnchor="middle"
        style={{
          fontSize: "var(--text-base)",
          fontFamily: "'Inter', sans-serif",
          fontWeight: "var(--font-weight-bold)",
          fill: "var(--text-white)",
        }}
      >
        6
      </text>
    </svg>
  );
}