"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export function FigmaComment({
  author = "Research Lead",
  comment = "Hand orientation requires 15deg wrist pitch alignment.",
  className,
}: {
  author?: string;
  comment?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("relative inline-block", className)}>
      <motion.button
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="w-8 h-8 rounded-full bg-coral text-charcoal flex items-center justify-center shadow-lg"
      >
        <MessageSquare className="w-4 h-4" />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 4 }}
            className="absolute left-10 top-0 w-56 p-3 rounded-2xl bg-surface/95 border border-border shadow-2xl backdrop-blur-md z-40"
          >
            <p className="text-[11px] font-bold text-coral uppercase tracking-wider">{author}</p>
            <p className="text-xs text-foreground mt-1 leading-normal">{comment}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default FigmaComment;
