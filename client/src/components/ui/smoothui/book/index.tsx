"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function Book({
  title = "Indian Sign Language Lexicon",
  pages = 120,
  className,
}: {
  title?: string;
  pages?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      onClick={() => setOpen(!open)}
      whileHover={{ scale: 1.02 }}
      className={cn(
        "cursor-pointer p-6 rounded-2xl bg-gradient-to-tr from-surface to-surface/80 border border-border shadow-2xl relative select-none",
        className,
      )}
    >
      <BookOpen className="w-8 h-8 text-coral mb-3" />
      <h4 className="font-heading font-bold text-base text-foreground mb-1">{title}</h4>
      <p className="text-xs text-text-3 font-mono">{pages} interactive signs documented</p>
      <motion.div
        animate={{ opacity: open ? 1 : 0.6 }}
        className="mt-4 text-xs font-semibold text-coral"
      >
        {open ? "Viewing contents..." : "Click to inspect chapters ❯"}
      </motion.div>
    </motion.div>
  );
}
export default Book;
