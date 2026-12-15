import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SpatialGlassCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Enable subtle 3D perspective tilt on pointer move */
  tilt3D?: boolean;
  /** Enable cursor-following specular lens highlight */
  lensHighlight?: boolean;
  /** Elevated glass surface */
  elevated?: boolean;
}

/**
 * Apple VisionOS-inspired 2D/3D spatial glass card with specular rim,
 * frosted backdrop, and optional 3D tilt & lens highlight.
 */
export const SpatialGlassCard = React.forwardRef<
  HTMLDivElement,
  SpatialGlassCardProps
>(
  (
    {
      className,
      children,
      tilt3D = false,
      lensHighlight = true,
      elevated = false,
      onMouseMove,
      onMouseLeave,
      ...props
    },
    ref,
  ) => {
    const mouseX = useMotionValue(0.5);
    const mouseY = useMotionValue(0.5);

    const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24 });
    const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24 });

    const rotateX = useTransform(smoothY, [0, 1], [4, -4]);
    const rotateY = useTransform(smoothX, [0, 1], [-4, 4]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      mouseX.set(x);
      mouseY.set(y);
      e.currentTarget.style.setProperty("--mouse-x", `${x * 100}%`);
      e.currentTarget.style.setProperty("--mouse-y", `${y * 100}%`);
      onMouseMove?.(e);
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
      mouseX.set(0.5);
      mouseY.set(0.5);
      onMouseLeave?.(e);
    };

    return (
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          tilt3D
            ? {
                rotateX,
                rotateY,
                transformPerspective: 1000,
              }
            : undefined
        }
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "relative overflow-hidden rounded-3xl p-6",
          elevated ? "vision-glass-elevated" : "vision-glass",
          "vision-glass-interactive",
          className,
        )}
        {...(props as Record<string, unknown>)}
      >
        {lensHighlight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 hover:opacity-100"
            style={{ background: "var(--lens-highlight)" }}
          />
        )}
        <div className="relative z-10">{children}</div>
      </motion.div>
    );
  },
);

SpatialGlassCard.displayName = "SpatialGlassCard";
