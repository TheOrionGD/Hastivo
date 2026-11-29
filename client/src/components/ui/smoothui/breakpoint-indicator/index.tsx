"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function BreakpointIndicator({ className }: { className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "fixed bottom-4 right-4 z-50 flex items-center gap-2 px-2.5 py-1 rounded-full bg-surface/90 border border-border shadow-lg font-mono text-[11px] font-bold text-coral backdrop-blur-md",
        className,
      )}
    >
      <span className="inline-block w-2 h-2 rounded-full bg-coral animate-ping" />
      <span className="sm:hidden">XS</span>
      <span className="hidden sm:inline md:hidden">SM</span>
      <span className="hidden md:inline lg:hidden">MD</span>
      <span className="hidden lg:inline xl:hidden">LG</span>
      <span className="hidden xl:inline 2xl:hidden">XL</span>
      <span className="hidden 2xl:inline">2XL</span>
    </motion.div>
  );
}
export default BreakpointIndicator;
