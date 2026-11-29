"use client";
import React from "react";

export function GooeyFilter({ id = "gooey-filter" }: { id?: string }) {
  return (
    <svg className="fixed top-0 left-0 w-0 h-0 pointer-events-none" aria-hidden="true">
      <defs>
        <filter id={id}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    </svg>
  );
}
export default GooeyFilter;
