"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ShaderRevealLumaTransition({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ maskImage: "linear-gradient(to bottom, black 0%, transparent 0%)", opacity: 0 }}
      animate={{
        maskImage: "linear-gradient(to bottom, black 100%, transparent 100%)",
        opacity: 1,
      }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
      className={cn("w-full h-full", className)}
    >
      {children}
    </motion.div>
  );
}
export default ShaderRevealLumaTransition;
