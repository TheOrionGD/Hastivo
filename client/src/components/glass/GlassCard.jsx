import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import BorderBeam from "@/components/ui/smoothui/border-beam";
import { SMOOTHUI_SPRING } from "@/lib/smoothui-transitions";

/**
 * Reusable GlassCard component for dashboards, feature cards, and status cards.
 * Powered by SmoothUI 3D perspective tilt and dynamic BorderBeam highlights.
 */
export function GlassCard({
  children,
  className = "",
  hoverTilt = true,
  borderBeam = false,
  glowHover = true,
  onClick,
  accent = null, // "coral" | "blue" | "amber"
  ...props
}) {
  const cardRef = useRef(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!hoverTilt || !cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - (left + width / 2)) / (width / 2);
    const y = (e.clientY - (top + height / 2)) / (height / 2);
    setRotate({ x: -y * 6, y: x * 6 });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
  };

  const accentStyles = {
    coral: "border-coral/40 shadow-coral/5 hover:border-coral",
    blue: "border-blue/40 shadow-blue/5 hover:border-blue",
    amber: "border-yellow/40 shadow-yellow/5 hover:border-yellow",
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ rotateX: rotate.x, rotateY: rotate.y }}
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={onClick ? { scale: 0.99 } : {}}
      transition={SMOOTHUI_SPRING}
      style={{ transformStyle: "preserve-3d" }}
      onClick={onClick}
      className={cn(
        "relative rounded-2xl bg-transparent backdrop-blur-xl border border-border/70 p-6 shadow-md transition-colors overflow-hidden",
        accent && accentStyles[accent],
        onClick && "cursor-pointer",
        className,
      )}
      {...props}
    >
      {borderBeam && <BorderBeam size={160} duration={10} delay={2} />}
      {glowHover && (
        <div className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-300 group-hover:opacity-100 bg-gradient-to-tr from-coral/10 via-transparent to-blue/10" />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

export default GlassCard;
