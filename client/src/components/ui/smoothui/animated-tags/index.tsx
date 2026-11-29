"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AnimatedTagsProps {
  tags: string[];
  onRemove?: (tag: string) => void;
  className?: string;
  accent?: "coral" | "blue" | "yellow";
}

export function AnimatedTags({ tags, onRemove, className, accent = "coral" }: AnimatedTagsProps) {
  const accentMap = {
    coral: "bg-coral/15 text-coral border-coral/30 hover:border-coral",
    blue: "bg-blue/15 text-blue border-blue/30 hover:border-blue",
    yellow: "bg-yellow/15 text-yellow border-yellow/30 hover:border-yellow",
  };

  return (
    <div className={cn("flex flex-wrap gap-2 items-center", className)}>
      <AnimatePresence>
        {tags.map((tag) => (
          <motion.span
            key={tag}
            layout
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all",
              accentMap[accent],
            )}
          >
            <span>{tag}</span>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(tag)}
                className="rounded-full p-0.5 hover:bg-black/20 text-current transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
export default AnimatedTags;
