import * as React from "react";
import { cn } from "@/lib/utils";

export interface SpatialLensProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Intensity of the glass blur */
  blur?: "sm" | "md" | "lg";
}

/**
 * Interactive Apple VisionOS-style refractive lens container.
 * Tracks pointer position to project a subtle specular highlight.
 */
export function SpatialLens({
  className,
  children,
  blur = "md",
  onMouseMove,
  ...props
}: SpatialLensProps) {
  const blurClass =
    blur === "sm"
      ? "backdrop-blur-md"
      : blur === "lg"
        ? "backdrop-blur-2xl"
        : "backdrop-blur-xl";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mouse-x", `${x}%`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}%`);
    onMouseMove?.(e);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-white/25 bg-white/10 shadow-2xl",
        blurClass,
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: "var(--lens-highlight)" }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
