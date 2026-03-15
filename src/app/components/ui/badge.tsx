import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        // Solid brand purple — "New" badge
        brand:
          "border-transparent bg-[var(--bg-brand-solid)] text-[var(--text-white)]",
        // Light brand purple — category tags like "Securities Fraud", "Consumer Protection"
        "brand-subtle":
          "border-[var(--status-brand-border)] bg-[var(--status-brand-bg)] text-[var(--status-brand-text)]",
        // Amber / orange — "Review Requested"
        warning:
          "border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)]",
        // Green — "Settled", positive status
        success:
          "border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]",
        // Red — errors, high-risk
        destructive:
          "border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-[var(--status-error-text)]",
        // Blue — "In Review", informational
        info:
          "border-[var(--status-info-border)] bg-[var(--status-info-bg)] text-[var(--status-info-text)]",
        // Yellow — "Pending"
        pending:
          "border-[var(--status-pending-border)] bg-[var(--status-pending-bg)] text-[var(--status-pending-text)]",
        // Neutral grey — "Dismissed", "Reserved"
        neutral:
          "border-[var(--status-neutral-border)] bg-[var(--status-neutral-bg)] text-[var(--status-neutral-text)]",
        // Legacy variants (keep for backward compat)
        default:
          "border-transparent bg-[var(--bg-brand-solid)] text-[var(--text-white)]",
        secondary:
          "border-[var(--status-neutral-border)] bg-[var(--status-neutral-bg)] text-[var(--status-neutral-text)]",
        outline:
          "border-[var(--border-secondary)] bg-transparent text-[var(--text-secondary)]",
      },
    },
    defaultVariants: {
      variant: "brand-subtle",
    },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
