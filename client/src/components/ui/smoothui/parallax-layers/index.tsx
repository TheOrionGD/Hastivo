"use client";
import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

export function ParallaxLayers({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, -40]);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <motion.div style={{ y: y1 }} className="relative z-10">
        {children}
      </motion.div>
    </div>
  );
}
export default ParallaxLayers;
