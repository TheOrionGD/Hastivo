"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Scrubber({
  duration = 120,
  value = 30,
  onChange,
  className,
}: {
  duration?: number;
  value?: number;
  onChange?: (val: number) => void;
  className?: string;
}) {
  const [cur, setCur] = useState(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    setCur(v);
    onChange?.(v);
  };

  const pct = (cur / duration) * 100;

  return (
    <div className={cn("w-full space-y-1 select-none", className)}>
      <div className="relative h-2 w-full rounded-full bg-surface border border-border overflow-hidden">
        <motion.div style={{ width: `${pct}%` }} className="h-full bg-coral rounded-full" />
      </div>
      <input
        type="range"
        min="0"
        max={duration}
        value={cur}
        onChange={handleChange}
        className="w-full opacity-0 -mt-3 relative z-10 cursor-pointer h-4"
      />
      <div className="flex justify-between text-[10px] font-mono text-text-3">
        <span>
          {Math.floor(cur / 60)}:{(cur % 60).toString().padStart(2, "0")}
        </span>
        <span>
          {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
export default Scrubber;
