"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function DitherImage({
  src,
  alt = "Dithered image",
  className,
}: {
  src: string;
  alt?: string;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={cn(
        "relative rounded-2xl overflow-hidden border border-border shadow-lg",
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover filter contrast-125 grayscale"
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-40 mix-blend-overlay"
        style={{
          backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "4px 4px",
        }}
      />
    </motion.div>
  );
}
export default DitherImage;
