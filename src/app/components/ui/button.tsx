import * as React from "react";

const cn = (...classes: (string | undefined | false)[]) =>
  classes.filter(Boolean).join(" ");

// Export buttonVariants for compatibility with other components
export const buttonVariants = (options?: {
  variant?: "primary" | "secondary" | "ghost" | "link" | "destructive" | "default" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}) => {
  const variant = options?.variant || "default";
  const size = options?.size || "default";
  const className = options?.className || "";

  // Map old variants to new ones for backwards compatibility
  const variantMap: Record<string, string> = {
    default: "primary",
    outline: "secondary",
    primary: "primary",
    secondary: "secondary",
    ghost: "ghost",
    link: "link",
    destructive: "destructive",
  };

  const mappedVariant = variantMap[variant] || "primary";

  return cn(
    "button",
    `button-variant-${mappedVariant}`,
    `button-size-${size}`,
    className
  );
};

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: "primary" | "secondary" | "ghost" | "link" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
}

function Button({
  className,
  variant = "primary",
  size = "default",
  asChild = false,
  children,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: ButtonProps) {
  const isDisabled = props.disabled;

  // Base styles
  const baseStyles: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "var(--font-family-base)",
    fontSize: "var(--text-sm)",
    fontWeight: "var(--font-weight-semibold)",
    lineHeight: "var(--line-height-sm)",
    borderRadius: "var(--radius-darrow-md)",
    cursor: isDisabled ? "not-allowed" : "pointer",
    opacity: isDisabled ? 0.45 : 1,
    transition: `background-color var(--transition-fast), box-shadow var(--transition-fast), border-color var(--transition-fast), opacity var(--transition-fast)`,
    border: "none",
    outline: "none",
    whiteSpace: "nowrap",
    letterSpacing: "var(--letter-spacing-tight)",
    gap: "var(--spacing-md)",
  };

  // Size styles
  const sizeStyles: Record<string, React.CSSProperties> = {
    default: { height: "var(--size-button-md)", padding: "0 var(--spacing-xl)" },
    sm: { height: "var(--size-button-sm)", padding: "0 var(--spacing-lg)", fontSize: "var(--text-xs)" },
    lg: { height: "var(--size-button-xl)", padding: "0 var(--spacing-2xl)" },
    icon: { height: "var(--size-button-md)", width: "var(--size-button-md)", padding: 0 },
  };

  // Variant-specific styles
  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: "var(--bg-brand-solid)",
      color: "var(--text-white)",
      boxShadow: "var(--shadow-button-primary)",
    },
    secondary: {
      backgroundColor: "var(--bg-primary)",
      color: "var(--text-secondary)",
      border: "1px solid var(--border-secondary)",
      boxShadow: "var(--shadow-xs)",
    },
    ghost: {
      backgroundColor: "transparent",
      color: "var(--text-secondary)",
      border: "1px solid transparent",
    },
    link: {
      backgroundColor: "transparent",
      color: "var(--text-brand-tertiary)",
      textDecoration: "underline",
      padding: "0",
      height: "auto",
      boxShadow: "none",
    },
    destructive: {
      backgroundColor: "var(--bg-error-solid, #d92d20)",
      color: "var(--text-white)",
      boxShadow: "var(--shadow-button-destructive)",
    },
  };

  const combinedStyles: React.CSSProperties = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    if (variant === "primary") {
      e.currentTarget.style.backgroundColor = "var(--bg-brand-solid-hover)";
      e.currentTarget.style.boxShadow = "var(--shadow-button-primary-hover)";
    } else if (variant === "secondary") {
      e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
      e.currentTarget.style.borderColor = "var(--border-primary)";
    } else if (variant === "ghost") {
      e.currentTarget.style.backgroundColor = "var(--bg-primary-alt)";
    }
    onMouseEnter?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    if (variant === "primary") {
      e.currentTarget.style.backgroundColor = "var(--bg-brand-solid)";
      e.currentTarget.style.boxShadow = "var(--shadow-button-primary)";
    } else if (variant === "secondary") {
      e.currentTarget.style.backgroundColor = "var(--bg-primary)";
      e.currentTarget.style.borderColor = "var(--border-secondary)";
    } else if (variant === "ghost") {
      e.currentTarget.style.backgroundColor = "transparent";
    }
    onMouseLeave?.(e);
  };

  const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
    if (!isDisabled) {
      e.currentTarget.style.boxShadow = `var(--focus-ring)`;
    }
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
    if (!isDisabled) {
      // Restore the variant's default shadow
      if (variant === "primary") {
        e.currentTarget.style.boxShadow = "var(--shadow-button-primary)";
      } else if (variant === "secondary") {
        e.currentTarget.style.boxShadow = "var(--shadow-xs)";
      } else {
        e.currentTarget.style.boxShadow = "none";
      }
    }
    onBlur?.(e);
  };

  return (
    <button
      data-slot="button"
      className={cn("button", className)}
      style={combinedStyles}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props}
    >
      {children}
    </button>
  );
}

export { Button };
