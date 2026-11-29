"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ExposureSlider({ className }: { className?: string }) {
  const [sliderPos, setSliderPos] = useState(50);

  return (
    <div
      className={cn(
        "relative w-full h-48 rounded-2xl overflow-hidden border border-border shadow-xl select-none",
        className,
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-coral/40 to-blue/40 flex items-center justify-center font-bold text-foreground">
        Original ISL Camera Feed
      </div>
      <div
        className="absolute inset-0 bg-charcoal flex items-center justify-center font-bold text-coral border-r-2 border-coral"
        style={{ width: `${sliderPos}%`, overflow: "hidden" }}
      >
        <span className="w-full text-center">Neural Skeleton Rig</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={sliderPos}
        onChange={(e) => setSliderPos(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
      />
    </div>
  );
}
export default ExposureSlider;
