"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Phototab({
  tabs = ["All Signs", "Favorites", "Recent", "Custom"],
  onChange,
  className,
}: {
  tabs?: string[];
  onChange?: (tab: string) => void;
  className?: string;
}) {
  const [active, setActive] = useState(tabs[0]);

  return (
    <div
      className={cn(
        "inline-flex items-center p-1 rounded-2xl bg-surface/60 border border-border backdrop-blur-md",
        className,
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => {
            setActive(tab);
            onChange?.(tab);
          }}
          className={cn(
            "relative px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors select-none",
            active === tab ? "text-charcoal font-bold" : "text-text-3 hover:text-foreground",
          )}
        >
          {active === tab && (
            <motion.div
              layoutId="phototab-active"
              className="absolute inset-0 rounded-xl bg-coral shadow-md"
            />
          )}
          <span className="relative z-10">{tab}</span>
        </button>
      ))}
    </div>
  );
}
export default Phototab;
