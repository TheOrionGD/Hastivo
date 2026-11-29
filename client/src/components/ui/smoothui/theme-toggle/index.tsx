"use client";
import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ThemeToggleProps {
  theme?: "light" | "dark";
  onToggle?: () => void;
  className?: string;
}

export function ThemeToggle({ theme = "dark", onToggle, className }: ThemeToggleProps) {
  const isDark = theme === "dark";
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onToggle}
      className={cn(
        "w-9 h-9 rounded-xl flex items-center justify-center bg-surface/60 border border-border/80 text-foreground shadow-sm hover:border-coral transition-colors",
        className,
      )}
      aria-label="Toggle theme"
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {isDark ? <Sun className="w-4 h-4 text-coral" /> : <Moon className="w-4 h-4 text-blue" />}
      </motion.div>
    </motion.button>
  );
}
export default ThemeToggle;
