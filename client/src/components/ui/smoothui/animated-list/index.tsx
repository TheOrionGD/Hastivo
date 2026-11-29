"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface AnimatedListProps {
  children?: React.ReactNode;
  className?: string;
  delay?: number;
}

export function AnimatedList({ children, className, delay = 1000 }: AnimatedListProps) {
  const items = React.Children.toArray(children);
  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <AnimatePresence>
        {items.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, originY: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 350,
              damping: 25,
              delay: (idx * delay) / 1000,
            }}
            className="w-full"
          >
            {item}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
export default AnimatedList;
