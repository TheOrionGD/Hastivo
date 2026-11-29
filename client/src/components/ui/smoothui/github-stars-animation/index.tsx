"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function GithubStarsAnimation({
  count = 1248,
  className,
}: {
  count?: number;
  className?: string;
}) {
  const [stars, setStars] = useState(count);
  const [starred, setStarred] = useState(false);

  const toggle = () => {
    setStarred(!starred);
    setStars((prev) => (starred ? prev - 1 : prev + 1));
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggle}
      className={cn(
        "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border bg-surface/60 text-xs font-semibold text-foreground shadow-sm hover:border-coral transition-colors",
        className,
      )}
    >
      <Star
        className={cn(
          "w-3.5 h-3.5 transition-colors",
          starred ? "fill-coral text-coral" : "text-text-3",
        )}
      />
      <span>Star</span>
      <span className="font-mono text-text-3 font-normal">| {stars}</span>
    </motion.button>
  );
}
export default GithubStarsAnimation;
