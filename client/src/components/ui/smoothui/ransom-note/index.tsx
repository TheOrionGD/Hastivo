"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function RansomNote({
  text = "COMMUNICATION FOR ALL",
  className,
}: {
  text?: string;
  className?: string;
}) {
  const words = text.split(" ");
  const styles = [
    "bg-coral text-charcoal font-black rotate-[-2deg]",
    "bg-blue text-white font-mono uppercase rotate-[3deg]",
    "bg-yellow text-charcoal font-serif italic rotate-[-1deg]",
    "border-2 border-coral text-coral font-bold rotate-[2deg]",
    "bg-charcoal text-white font-sans font-bold rotate-[-3deg]",
  ];

  return (
    <div className={cn("flex flex-wrap gap-2 items-center", className)}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          whileHover={{ scale: 1.15, rotate: 0 }}
          className={cn(
            "px-2.5 py-1 rounded shadow-md text-sm select-none transition-transform inline-block",
            styles[i % styles.length],
          )}
        >
          {w}
        </motion.span>
      ))}
    </div>
  );
}
export default RansomNote;
