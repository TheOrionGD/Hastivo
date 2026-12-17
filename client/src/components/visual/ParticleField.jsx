import { useEffect, useRef } from "react";

/**
 * Dotted Ribbon — a ribbon of dotted threads twisting through the dark.
 */
export function ParticleField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let rafId = 0;
    let width = 0;
    let height = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const THREADS = 18;
    const DOTS = 90;
    let time = 0;

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      const centerY = height * 0.52;
      const amplitude = Math.min(height * 0.22, 160);

      for (let t = 0; t < THREADS; t += 1) {
        const threadRatio = t / (THREADS - 1);
        const threadOffset = (threadRatio - 0.5) * 2.2;

        for (let i = 0; i < DOTS; i += 1) {
          const u = i / (DOTS - 1);
          const x = u * (width + 40) - 20;

          // Twisting ribbon wave
          const wave = Math.sin(u * 4.2 + time * 0.7) * amplitude;
          const twist = Math.sin(u * 6.5 - time * 0.55 + threadOffset * 1.15) * (amplitude * 0.55);
          const y = centerY + wave + twist * (0.45 + threadRatio * 0.55);

          // Depth-based dot size & opacity
          const depth = Math.cos(u * 6.5 - time * 0.55 + threadOffset * 1.15);
          const radius = Math.max(0.7, 1.3 + depth * 0.85);
          const alpha = Math.max(0.08, 0.28 + depth * 0.35) * (1 - Math.abs(threadRatio - 0.5) * 0.65);

          // Coral -> Magenta -> Warm Cream palette
          const r = Math.round(235 + u * 20);
          const g = Math.round(105 + Math.max(0, depth) * 95);
          const b = Math.round(135 + (1 - u) * 55);

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        time += 0.012;
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-75"
    />
  );
}

export default ParticleField;
