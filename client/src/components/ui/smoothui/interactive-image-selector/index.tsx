"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function InteractiveImageSelector({
  options = [],
  onSelect,
  className,
}: {
  options?: { id: string; label: string; preview?: string }[];
  onSelect?: (id: string) => void;
  className?: string;
}) {
  const [selected, setSelected] = useState(options[0]?.id);

  return (
    <div className={cn("grid grid-cols-2 sm:grid-cols-3 gap-3", className)}>
      {options.map((opt) => (
        <motion.div
          key={opt.id}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setSelected(opt.id);
            onSelect?.(opt.id);
          }}
          className={cn(
            "p-3 rounded-2xl border cursor-pointer relative transition-all bg-surface/50 text-center select-none",
            selected === opt.id
              ? "border-coral ring-2 ring-coral/30"
              : "border-border hover:border-border/80",
          )}
        >
          {selected === opt.id && (
            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-coral text-charcoal flex items-center justify-center">
              <Check className="w-3 h-3 stroke-[3]" />
            </div>
          )}
          <div className="w-full h-16 rounded-xl bg-surface/80 border border-border mb-2 flex items-center justify-center font-bold text-coral text-xs">
            {opt.label.charAt(0)}
          </div>
          <span className="text-xs font-semibold text-foreground">{opt.label}</span>
        </motion.div>
      ))}
    </div>
  );
}
export default InteractiveImageSelector;
