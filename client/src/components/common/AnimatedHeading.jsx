import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Universal Animated Heading for Hastivo
 * Replaces plain <h1>, <h2>, and <h3> with smooth animated typography
 */
export function AnimatedHeading({
  children,
  className = "",
  as: Tag = "h1",
  variant = "shine", // "shine" | "reveal" | "spring"
  dir,
  ...props
}) {
  const headingStyles = {
    h1: "font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground",
    h2: "font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground",
    h3: "font-heading text-xl sm:text-2xl font-bold text-foreground",
    h4: "font-heading text-lg font-bold text-foreground",
  };

  if (variant === "shine") {
    return (
      <Tag
        dir={dir}
        className={cn(
          headingStyles[Tag] || headingStyles.h1,
          "relative inline-block bg-[linear-gradient(110deg,var(--foreground),45%,var(--brand-coral),55%,var(--foreground))] bg-[length:250%_100%] bg-clip-text text-transparent animate-shimmer",
          className,
        )}
        {...props}
      >
        {children}
      </Tag>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <Tag dir={dir} className={cn(headingStyles[Tag] || headingStyles.h1, className)} {...props}>
        {children}
      </Tag>
    </motion.div>
  );
}

export default AnimatedHeading;
