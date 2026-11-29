"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MorphToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  label?: string;
}

export function MorphToggle({ checked, onChange, className, label }: MorphToggleProps) {
  return (
    <label className={cn("inline-flex items-center gap-3 cursor-pointer select-none", className)}>
      <div
        onClick={() => onChange(!checked)}
        className={cn(
          "w-12 h-6 p-1 rounded-full transition-colors duration-300 relative flex items-center",
          checked ? "bg-coral" : "bg-surface border border-border",
        )}
      >
        <motion.div
          animate={{ x: checked ? 24 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className={cn(
            "w-4 h-4 rounded-full shadow-md flex items-center justify-center",
            checked ? "bg-charcoal" : "bg-foreground",
          )}
        />
      </div>
      {label && <span className="text-xs font-medium text-foreground">{label}</span>}
    </label>
  );
}
export default MorphToggle;
