"use client";
import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function PixelFlowField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const render = () => {
      ctx.fillStyle = "rgba(10, 10, 15, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#FF7A59";

      for (let i = 0; i < 40; i++) {
        const x = (Math.sin(i * 0.2 + t) * 0.4 + 0.5) * canvas.width;
        const y = (Math.cos(i * 0.3 + t * 0.7) * 0.4 + 0.5) * canvas.height;
        ctx.fillRect(x, y, 2, 2);
      }
      t += 0.02;
      animId = requestAnimationFrame(render);
    };
    render();

    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={150}
      className={cn("w-full h-full rounded-2xl", className)}
    />
  );
}
export default PixelFlowField;
