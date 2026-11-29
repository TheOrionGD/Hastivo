"use client";
import React from "react";
import { motion } from "framer-motion";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function ImageMetadataPreview({
  resolution = "1920x1080",
  fps = 60,
  format = "MP4 / H.264",
  latency = "14ms",
  className,
}: {
  resolution?: string;
  fps?: number;
  format?: string;
  latency?: string;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        "p-3 rounded-2xl bg-black/60 border border-white/10 text-white font-mono text-[11px] backdrop-blur-md space-y-1 select-none",
        className,
      )}
    >
      <div className="flex items-center gap-1.5 text-coral font-bold uppercase mb-2">
        <Info className="w-3.5 h-3.5" />
        <span>Stream Telemetry</span>
      </div>
      <div className="flex justify-between text-gray-300">
        <span>Resolution:</span>
        <span>{resolution}</span>
      </div>
      <div className="flex justify-between text-gray-300">
        <span>Framerate:</span>
        <span>{fps} FPS</span>
      </div>
      <div className="flex justify-between text-gray-300">
        <span>Codec:</span>
        <span>{format}</span>
      </div>
      <div className="flex justify-between text-gray-300">
        <span>Inference:</span>
        <span className="text-coral">{latency}</span>
      </div>
    </motion.div>
  );
}
export default ImageMetadataPreview;
