import React, { useEffect, useRef } from "react";

// Standard 21 Hand Landmark Bones (MediaPipe Hand Rig)
const HAND_CONNECTIONS = [
  // Thumb
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  // Index finger
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  // Middle finger
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  // Ring finger
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  // Pinky
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  // Palm base
  [0, 17],
];

export function SpatialLandmarkCanvas({
  landmarks = null,
  activeSign = null,
  confidence = 0.96,
  className = "",
  mirrored = true,
}) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Resolve theme-aware colors from CSS design tokens
    const root = document.documentElement;
    const getToken = (name) =>
      getComputedStyle(root).getPropertyValue(name).trim() || "#FFFFFF";
    const foreground = getToken("--foreground");
    const fgRgb = hexToRgb(foreground);

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Only render real live MediaPipe landmarks (no synthetic/fixed center hand)
      const hasLiveLandmarks = Array.isArray(landmarks) && landmarks.length >= 21;
      const points = hasLiveLandmarks
        ? landmarks.map((pt) => {
            const isNormalized = pt.x >= -0.5 && pt.x <= 1.5 && pt.y >= -0.5 && pt.y <= 1.5;
            if (!isNormalized) return pt;
            const px = (mirrored ? 1 - pt.x : pt.x) * width;
            const py = pt.y * height;
            return { x: px, y: py, z: pt.z };
          })
        : null;

      if (points && points.length > 0) {
        ctx.save();

        // 1. Draw connecting kinematic bone lines with subtle spatial glow
        ctx.strokeStyle = `rgba(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b}, 0.45)`;
        ctx.lineWidth = 1.8;
        ctx.shadowColor = `rgba(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b}, 0.6)`;
        ctx.shadowBlur = 8;

        for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
          if (points[startIdx] && points[endIdx]) {
            const p1 = points[startIdx];
            const p2 = points[endIdx];
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        // 2. Draw glowing joint nodes matching the Apple Vision Pro image reference
        for (let i = 0; i < points.length; i++) {
          const pt = points[i];
          const isFingerTip = [4, 8, 12, 16, 20].includes(i);
          const isWrist = i === 0;

          const radius = isWrist ? 6 : isFingerTip ? 5.5 : 4;

          // Outer luminous glow
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius + 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b}, 0.25)`;
          ctx.fill();

          // Solid bright center core
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = foreground;
          ctx.shadowColor = foreground;
          ctx.shadowBlur = 10;
          ctx.fill();
        }

        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [landmarks]);

  return (
    <canvas
      ref={canvasRef}
      width={1280}
      height={720}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
}

// Generates an elegant, realistic resting hand landmark mesh for smooth visual fidelity
function getSyntheticSignPoints(w, h) {
  const cx = w * 0.5;
  const cy = h * 0.58;
  const t = Date.now() * 0.002;
  const breathe = Math.sin(t) * 4;

  return [
    { x: cx, y: cy + 40 + breathe }, // 0: Wrist
    { x: cx - 25, y: cy + 20 }, // 1: Thumb CMC
    { x: cx - 45, y: cy }, // 2: Thumb MCP
    { x: cx - 65, y: cy - 20 }, // 3: Thumb IP
    { x: cx - 80, y: cy - 35 + breathe * 0.5 }, // 4: Thumb TIP
    // Index
    { x: cx - 20, y: cy - 20 }, // 5: Index MCP
    { x: cx - 25, y: cy - 50 }, // 6: Index PIP
    { x: cx - 28, y: cy - 75 }, // 7: Index DIP
    { x: cx - 30, y: cy - 95 + breathe }, // 8: Index TIP
    // Middle
    { x: cx, y: cy - 25 }, // 9: Middle MCP
    { x: cx, y: cy - 60 }, // 10: Middle PIP
    { x: cx, y: cy - 90 }, // 11: Middle DIP
    { x: cx, y: cy - 110 + breathe }, // 12: Middle TIP
    // Ring
    { x: cx + 20, y: cy - 20 }, // 13: Ring MCP
    { x: cx + 24, y: cy - 52 }, // 14: Ring PIP
    { x: cx + 26, y: cy - 78 }, // 15: Ring DIP
    { x: cx + 28, y: cy - 96 + breathe }, // 16: Ring TIP
    // Pinky
    { x: cx + 38, y: cy - 10 }, // 17: Pinky MCP
    { x: cx + 45, y: cy - 35 }, // 18: Pinky PIP
    { x: cx + 50, y: cy - 58 }, // 19: Pinky DIP
    { x: cx + 55, y: cy - 75 + breathe }, // 20: Pinky TIP
  ];
}

// Helper: convert hex color to RGB object
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 255, g: 255, b: 255 };
}
