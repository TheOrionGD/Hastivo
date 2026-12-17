import React, { forwardRef, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type GlassButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "glass";
type GlassButtonSize = "sm" | "md" | "lg" | "icon";

export interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  disabled?: boolean;
  loading?: boolean;
  magnetic?: boolean;
  borderBeam?: boolean;
  icon?: React.ElementType;
  onClick?: () => void;
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(function GlassButton(
  {
    children,
    className = "",
    variant = "primary",
    size = "md",
    disabled = false,
    loading = false,
    magnetic = true,
    borderBeam = false,
    icon: Icon,
    onClick,
    ...props
  },
  ref,
) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!magnetic || disabled || loading) return;
    const target = btnRef.current;
    if (!target) return;
    const { left, top, width, height } = target.getBoundingClientRect();
    const x = (e.clientX - (left + width / 2)) * 0.25;
    const y = (e.clientY - (top + height / 2)) * 0.25;
    setPos({ x, y });
  };

  const handleMouseLeave = () => {
    setPos({ x: 0, y: 0 });
  };

  const baseStyles =
    "relative inline-flex items-center justify-center font-medium font-sans tracking-wide select-none outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer overflow-hidden";

  const sizeStyles = {
    sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "h-10 px-4 text-sm rounded-xl gap-2",
    lg: "h-12 px-6 text-base rounded-2xl gap-2.5",
    icon: "h-10 w-10 p-0 rounded-xl",
  };

  const variantStyles = {
    primary:
      "bg-coral text-charcoal font-semibold shadow-md hover:bg-coral/95 shadow-coral/20 border border-coral/30",
    secondary: "bg-blue/15 text-blue border border-blue/30 hover:bg-blue/25 hover:border-blue/50",
    glass:
      "bg-surface/60 backdrop-blur-md text-foreground border border-border/80 hover:bg-surface/90 hover:border-border shadow-sm",
    ghost:
      "bg-transparent text-foreground hover:bg-surface/40 hover:text-coral border border-transparent",
    danger:
      "bg-destructive/15 text-destructive border border-destructive/30 hover:bg-destructive/25",
  };

  return (
    <motion.button
      ref={(node) => {
        btnRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      disabled={disabled || loading}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: pos.x, y: pos.y }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
      onClick={onClick}
      className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      {...props}
    >
      {loading ? (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : null}
      {children}
    </motion.button>
  );
});

type GlassInputVariant = "default";

export interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
  icon?: React.ElementType;
  error?: boolean;
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(function GlassInput(
  { className = "", icon: Icon, error = false, ...props },
  ref,
) {
  return (
    <div className="relative w-full">
      {Icon && (
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-3">
          <Icon className="w-4 h-4" />
        </div>
      )}
      <motion.input
        ref={ref}
        whileFocus={{ scale: 1.005 }}
        transition={{ duration: 0.15 }}
        className={cn(
          "w-full h-11 bg-surface/60 backdrop-blur-md border rounded-xl px-4 text-sm text-foreground placeholder:text-text-3 outline-none transition-all",
          Icon && "pl-10",
          error
            ? "border-destructive/80 focus:ring-2 focus:ring-destructive/20"
            : "border-border/80 focus:border-coral focus:ring-2 focus:ring-coral/20",
          className,
        )}
        {...props}
      />
    </div>
  );
});

type GlassBadgeVariant = "neutral" | "coral" | "blue" | "success" | "warning";
type GlassBadgeSize = "sm" | "md";

export interface GlassBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  className?: string;
  variant?: GlassBadgeVariant;
  size?: GlassBadgeSize;
}

export const GlassBadge = function GlassBadge({
  children,
  className = "",
  variant = "neutral",
  size = "md",
}: GlassBadgeProps) {
  const variantStyles = {
    neutral: "bg-surface/70 text-text-2 border-border/80",
    coral: "bg-coral/15 text-coral border-coral/30",
    blue: "bg-blue/15 text-blue border-blue/30",
    success: "bg-blue/15 text-blue border-blue/30",
    warning: "bg-yellow/15 text-yellow border-yellow/30",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[11px] rounded-md",
    md: "px-2.5 py-1 text-xs rounded-lg",
  };

  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
      className={cn(
        "inline-flex items-center font-medium border select-none transition-transform",
        sizeStyles[size],
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </motion.span>
  );
};
