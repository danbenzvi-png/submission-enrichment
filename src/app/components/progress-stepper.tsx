import { Check } from "lucide-react";

const STEPS = [
  { key: "entity", label: "Entity" },
  { key: "subsidiaries", label: "Subsidiaries" },
  { key: "analysis", label: "Analysis" },
];

interface ProgressStepperProps {
  /** 0-indexed current step */
  currentStep: number;
}

export function ProgressStepper({ currentStep }: ProgressStepperProps) {
  return (
    <div className="flex items-center" style={{ gap: 0 }}>
      {STEPS.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;

        return (
          <div key={step.key} className="flex items-center">
            {/* Connector line before each step (except first) */}
            {index > 0 && (
              <div
                style={{
                  width: "var(--size-connector-line)",
                  height: "var(--size-separator)",
                  backgroundColor:
                    index <= currentStep
                      ? "var(--border-brand-alt)"
                      : "var(--border-secondary)",
                  transition: `background-color var(--transition-slow)`,
                  flexShrink: 0,
                }}
              />
            )}

            {/* Step pill: circle + label inline */}
            <div
              className="flex items-center"
              style={{
                gap: "var(--spacing-sm)",
                padding: "var(--spacing-xs) var(--spacing-2xl) var(--spacing-xs) var(--spacing-sm)",
                borderRadius: "var(--radius-full)",
                backgroundColor: isActive ? "var(--bg-brand-primary)" : "transparent",
                border: isActive
                  ? "1px solid var(--border-brand)"
                  : "1px solid transparent",
                transition: `all var(--transition-normal)`,
              }}
            >
              {/* Circle indicator */}
              <div
                className="flex items-center justify-center shrink-0"
                style={{
                  width: "var(--size-step-dot)",
                  height: "var(--size-step-dot)",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: isCompleted
                    ? "var(--bg-brand-solid)"
                    : isActive
                      ? "var(--bg-primary)"
                      : "transparent",
                  border: isCompleted
                    ? "none"
                    : isActive
                      ? "2px solid var(--border-brand-alt)"
                      : "2px solid var(--border-secondary)",
                  transition: `all var(--transition-normal)`,
                  flexShrink: 0,
                }}
              >
                {isCompleted ? (
                  <Check size={11} style={{ color: "var(--text-white)" }} strokeWidth={2.5} />
                ) : (
                  <span
                    style={{
                      fontFamily: "var(--font-family-base)",
                      fontSize: "var(--text-tiny)",
                      fontWeight: "var(--font-weight-semibold)",
                      color: isActive ? "var(--text-brand-tertiary)" : "var(--text-quaternary)",
                      lineHeight: 1,
                    }}
                  >
                    {index + 1}
                  </span>
                )}
              </div>

              {/* Label */}
              <span
                style={{
                  fontFamily: "var(--font-family-base)",
                  fontSize: "var(--text-xs)",
                  fontWeight: isActive
                    ? "var(--font-weight-semibold)"
                    : isCompleted
                      ? "var(--font-weight-medium)"
                      : "var(--font-weight-normal)",
                  color: isActive
                    ? "var(--text-brand-tertiary)"
                    : isCompleted
                      ? "var(--text-secondary)"
                      : "var(--text-quaternary)",
                  lineHeight: "var(--line-height-xs)",
                  whiteSpace: "nowrap",
                  transition: `color var(--transition-normal)`,
                }}
              >
                {step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
