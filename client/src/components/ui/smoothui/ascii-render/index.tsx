"use client";
import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function AsciiRender({
  text = "HASTIVO",
  className,
}: {
  text?: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#FF7A59";
    ctx.font = "bold 16px monospace";
    ctx.fillText(text, 10, 20);
  }, [text]);

  const asciiArt = [
    " _   _           _   _             ",
    "| | | | __ _ ___| |_(_)_   _____   ",
    "| |_| |/ _` / __| __| | \\ / / _ \\  ",
    "|  _  | (_| \\__ \\ |_| |\\ V / (_) | ",
    "|_| |_|\\__,_|___/\\__|_| \\_/ \\___/  ",
  ].join("\n");

  return (
    <div
      className={cn(
        "p-2 rounded-xl bg-charcoal text-coral font-mono text-xs overflow-x-auto",
        className,
      )}
    >
      <canvas ref={canvasRef} width={200} height={30} className="hidden" />
      <pre className="tracking-widest select-none leading-none">{asciiArt}</pre>
    </div>
  );
}
export default AsciiRender;
