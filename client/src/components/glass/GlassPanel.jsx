import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SMOOTHUI_SPRING_SNAPPY } from "@/lib/smoothui-transitions";

/**
 * Spatial Glass Panel base container
 * Restrained blur, subtle elevation, and glass borders
 * Elevation levels: Z0 (bg), Z1 (workspace), Z2 (panels/cards), Z3 (dock/tools), Z4 (dropdowns), Z5 (modals)
 */
export function GlassPanel({
  children,
  className = "",
  elevation = "z1",
  interactive = false,
  highlight = null, // "coral" | "blue" | "amber" | null
  ...props
}) {
  const elevationClasses = {
    z0: "bg-background/40 backdrop-blur-sm border-border/30",
    z1: "bg-surface/65 backdrop-blur-md border-border/50 shadow-sm",
    z2: "bg-surface/75 backdrop-blur-xl border-border/70 shadow-md",
    z3: "bg-surface/85 backdrop-blur-2xl border-border/80 shadow-lg",
    z4: "bg-surface/90 backdrop-blur-2xl border-border/90 shadow-xl",
    z5: "bg-surface/95 backdrop-blur-3xl border-border shadow-2xl",
  };

  const highlightBorder = {
    coral: "hover:border-coral/60 focus-within:border-coral/70",
    blue: "hover:border-blue/60 focus-within:border-blue/70",
    amber: "hover:border-yellow/60 focus-within:border-yellow/70",
  };

  if (interactive) {
    return (
      <motion.div
        whileHover={{ y: -2, scale: 1.005 }}
        whileTap={{ scale: 0.99 }}
        transition={SMOOTHUI_SPRING_SNAPPY}
        className={cn(
          "rounded-2xl border transition-colors duration-200 cursor-pointer hover:shadow-lg",
          elevationClasses[elevation] || elevationClasses.z1,
          highlight && highlightBorder[highlight],
          className,
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border transition-colors duration-300",
        elevationClasses[elevation] || elevationClasses.z1,
        highlight && highlightBorder[highlight],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default GlassPanel;
