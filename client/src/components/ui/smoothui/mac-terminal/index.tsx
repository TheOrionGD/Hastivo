"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MacTerminalProps {
  commands?: string[];
  title?: string;
  className?: string;
}

export function MacTerminal({
  commands = ["hastivo --status", "Neural models: active (98.4% conf)"],
  title = "Terminal",
  className,
}: MacTerminalProps) {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    let cur = 0;
    const interval = setInterval(() => {
      if (cur < commands.length) {
        setLines((prev) => [...prev, commands[cur]]);
        cur++;
      } else {
        clearInterval(interval);
      }
    }, 600);
    return () => clearInterval(interval);
  }, [commands]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "rounded-2xl border border-border/80 bg-charcoal/90 text-white font-mono text-xs overflow-hidden shadow-2xl backdrop-blur-md",
        className,
      )}
    >
      <div className="flex items-center px-4 py-2.5 bg-black/40 border-b border-white/10 gap-2 select-none">
        <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
        <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
        <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
        <span className="ml-2 text-text-3 font-sans text-xs">{title}</span>
      </div>
      <div className="p-4 space-y-2 min-h-[120px]">
        {lines.map((l, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2"
          >
            <span className="text-coral select-none">❯</span>
            <span className="text-gray-200">{l}</span>
          </motion.div>
        ))}
        <span className="inline-block w-2 h-4 bg-coral animate-pulse align-middle" />
      </div>
    </motion.div>
  );
}
export default MacTerminal;
