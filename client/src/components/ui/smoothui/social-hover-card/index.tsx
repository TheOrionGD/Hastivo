"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function SocialHoverCard({
  trigger,
  name,
  handle,
  bio,
  className,
}: {
  trigger: React.ReactNode;
  name: string;
  handle: string;
  bio: string;
  avatar?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            className={cn(
              "absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 w-64 p-4 rounded-2xl bg-surface/95 border border-border shadow-2xl backdrop-blur-xl",
              className,
            )}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-coral/20 flex items-center justify-center font-bold text-coral text-sm">
                {name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-sm text-foreground">{name}</p>
                <p className="text-xs text-text-3 font-mono">@{handle}</p>
              </div>
            </div>
            <p className="text-xs text-text-2 leading-relaxed">{bio}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default SocialHoverCard;
