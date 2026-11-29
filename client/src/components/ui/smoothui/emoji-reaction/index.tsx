"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Smile } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmojiReaction({
  emojis = ["👍", "❤️", "🙌", "🤟", "🔥"],
  onReact,
  className,
}: {
  emojis?: string[];
  onReact?: (emoji: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("relative inline-block", className)}>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="p-2 rounded-xl bg-surface/80 border border-border text-text-2 hover:text-coral transition-colors"
      >
        <Smile className="w-4 h-4" />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 4 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 4 }}
            className="absolute bottom-full mb-2 left-0 flex items-center gap-1.5 p-1.5 rounded-2xl bg-surface/95 border border-border shadow-xl backdrop-blur-md z-40"
          >
            {emojis.map((em) => (
              <motion.button
                key={em}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  onReact?.(em);
                  setOpen(false);
                }}
                className="w-7 h-7 flex items-center justify-center text-sm rounded-lg hover:bg-surface/50"
              >
                {em}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default EmojiReaction;
