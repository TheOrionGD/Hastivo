import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SpatialHeadingProps {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "h4";
  className?: string;
  delay?: number;
}

/**
 * Smooth Apple VisionOS typography reveal with subtle blur-to-sharp entrance.
 */
export function SpatialHeading({
  children,
  as: Tag = "h2",
  className,
  delay = 0,
}: SpatialHeadingProps) {
  const MotionTag = motion[Tag];

  return (
    <MotionTag
      initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn("tracking-tight", className)}
    >
      {children}
    </MotionTag>
  );
}

export interface RevealTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Smooth body text reveal for spatial layouts.
 */
export function RevealText({
  children,
  className,
  delay = 0.08,
}: RevealTextProps) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.45,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(className)}
    >
      {children}
    </motion.p>
  );
}
