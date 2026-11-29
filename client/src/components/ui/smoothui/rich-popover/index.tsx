"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function RichPopover({
  trigger,
  title,
  description,
  children,
  className,
}: {
  trigger: React.ReactNode;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      <div onClick={() => setOpen(!open)} className="cursor-pointer">
        {trigger}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            className={cn(
              "absolute bottom-full mb-3 left-1/2 -translate-x-1/2 p-5 rounded-3xl bg-surface/95 border border-border shadow-2xl backdrop-blur-xl z-50 w-72",
              className,
            )}
          >
            {title && (
              <h4 className="font-heading font-bold text-sm text-foreground mb-1">{title}</h4>
            )}
            {description && (
              <p className="text-xs text-text-3 mb-3 leading-relaxed">{description}</p>
            )}
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default RichPopover;
