"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Power } from "lucide-react";
import { cn } from "@/lib/utils";

export function PowerOffSlide({
  onConfirm,
  label = "Slide to End Session",
  className,
}: {
  onConfirm?: () => void;
  label?: string;
  className?: string;
}) {
  const [complete, setComplete] = useState(false);

  return (
    <div
      className={cn(
        "relative w-72 h-14 rounded-full bg-charcoal border border-border p-1 flex items-center overflow-hidden select-none",
        className,
      )}
    >
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 216 }}
        dragElastic={0.1}
        onDragEnd={(_, info) => {
          if (info.offset.x > 180) {
            setComplete(true);
            onConfirm?.();
          }
        }}
        className="w-12 h-12 rounded-full bg-coral flex items-center justify-center text-charcoal shadow-lg cursor-grab active:cursor-grabbing z-10"
      >
        <Power className="w-5 h-5" />
      </motion.div>
      <span className="absolute inset-0 flex items-center justify-center font-sans text-xs font-semibold text-text-3 pointer-events-none">
        {complete ? "Confirmed" : label}
      </span>
    </div>
  );
}
export default PowerOffSlide;
