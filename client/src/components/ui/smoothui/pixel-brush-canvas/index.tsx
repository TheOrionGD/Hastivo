"use client";
import React, { useState } from "react";
import { cn } from "@/lib/utils";

export function PixelBrushCanvas({ size = 12, className }: { size?: number; className?: string }) {
  const [grid, setGrid] = useState<boolean[]>(() => Array(size * size).fill(false));

  const toggle = (idx: number) => {
    setGrid((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      return next;
    });
  };

  return (
    <div
      className={cn(
        "p-4 rounded-2xl bg-charcoal border border-border inline-block shadow-2xl",
        className,
      )}
    >
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {grid.map((active, i) => (
          <button
            key={i}
            type="button"
            onClick={() => toggle(i)}
            className={cn(
              "w-4 h-4 rounded-[2px] transition-colors cursor-pointer",
              active ? "bg-coral shadow-sm shadow-coral/50" : "bg-surface/30 hover:bg-surface",
            )}
          />
        ))}
      </div>
    </div>
  );
}
export default PixelBrushCanvas;
