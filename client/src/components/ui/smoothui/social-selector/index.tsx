"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function SocialSelector({
  items = [],
  onSelect,
  className,
}: {
  items?: { id: string; label: string; icon?: any }[];
  onSelect?: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 p-1.5 rounded-2xl bg-surface/50 border border-border/60",
        className,
      )}
    >
      {items.map((it) => (
        <motion.button
          key={it.id}
          whileHover={{ scale: 1.1, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect?.(it.id)}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-foreground hover:bg-coral/20 hover:text-coral transition-colors flex items-center gap-1.5"
        >
          {it.icon && <it.icon className="w-3.5 h-3.5" />}
          <span>{it.label}</span>
        </motion.button>
      ))}
    </div>
  );
}
export default SocialSelector;
