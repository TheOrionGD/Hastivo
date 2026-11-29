"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { MousePointer, PenTool, Square, Circle, Type } from "lucide-react";
import { cn } from "@/lib/utils";

export function VectorEditorToolbar({ className }: { className?: string }) {
  const [active, setActive] = useState("select");
  const tools = [
    { id: "select", icon: MousePointer },
    { id: "pen", icon: PenTool },
    { id: "rect", icon: Square },
    { id: "circle", icon: Circle },
    { id: "text", icon: Type },
  ];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 p-1.5 rounded-2xl bg-surface/80 border border-border shadow-xl backdrop-blur-md",
        className,
      )}
    >
      {tools.map((t) => (
        <motion.button
          key={t.id}
          whileTap={{ scale: 0.95 }}
          onClick={() => setActive(t.id)}
          className={cn(
            "p-2 rounded-xl text-foreground transition-colors relative",
            active === t.id ? "text-coral font-bold" : "hover:bg-surface/50 text-text-3",
          )}
        >
          <t.icon className="w-4 h-4 relative z-10" />
          {active === t.id && (
            <motion.div
              layoutId="tool-active"
              className="absolute inset-0 rounded-xl bg-coral/20 border border-coral/40"
            />
          )}
        </motion.button>
      ))}
    </div>
  );
}
export default VectorEditorToolbar;
