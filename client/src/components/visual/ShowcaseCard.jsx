import React from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import BorderBeam from "@/components/ui/smoothui/border-beam";
import { assetUrl } from "@/lib/localEndpointBridge";

/**
 * Universal ShowcaseCard component:
 * Displays rich, frosted glass, neon-accented 3D showcase visuals
 * from /assets/showcase-ai across all cards with distinct per-card imagery.
 */

export const SHOWCASE_ASSETS = {
  avatar: assetUrl("assets/showcase-ai/avatar-kinematics.png"),
  vision: assetUrl("assets/showcase-ai/vision-tracking.png"),
  spatial: assetUrl("assets/showcase-ai/spatial-locus.png"),
  duplex: assetUrl("assets/showcase-ai/bilateral-conversation.png"),
  dialect: assetUrl("assets/showcase-ai/dialect-matrix.png"),
  prosody: assetUrl("assets/showcase-ai/prosodic-voice.png"),
};

export function ShowcaseCard({
  title,
  subtitle,
  description,
  badge = "AI Studio",
  asset = "avatar",
  image,
  to,
  actionLabel = "Open Studio",
  className = "",
  glow = "coral", // "coral" | "blue" | "yellow" | "purple"
  borderBeam = false,
}) {
  // Resolve image directly from custom prop, mapped asset key, or fallback
  const resolvedSrc =
    image ||
    SHOWCASE_ASSETS[asset] ||
    (asset && asset.startsWith("/") ? asset : SHOWCASE_ASSETS.avatar);

  const glowColors = {
    coral:
      "from-coral/20 via-coral/5 to-transparent border-coral/30 hover:border-coral/60 hover:shadow-coral/10",
    blue: "from-blue/20 via-blue/5 to-transparent border-blue/30 hover:border-blue/60 hover:shadow-blue/10",
    yellow:
      "from-yellow/20 via-yellow/5 to-transparent border-yellow/30 hover:border-yellow/60 hover:shadow-yellow/10",
    purple:
      "from-coral/20 via-coral/5 to-transparent border-coral/30 hover:border-coral/60 hover:shadow-coral/10",
  };

  const badgeColors = {
    coral: "bg-coral/10 text-coral border-coral/30",
    blue: "bg-blue/10 text-blue border-blue/30",
    yellow: "bg-yellow/10 text-yellow border-yellow/30",
    purple: "bg-coral/10 text-coral border-coral/30",
  };

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.015 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-transparent p-5 shadow-2xl backdrop-blur-2xl transition-all duration-300",
        glowColors[glow] || glowColors.coral,
        className,
      )}
    >
      {/* SmoothUI BorderBeam effect */}
      {(borderBeam || glow === "coral") && (
        <BorderBeam
          size={140}
          duration={8}
          colorFrom={
            glow === "blue"
              ? "#6FA3EF"
              : glow === "yellow"
                ? "#FFC107"
                : "#FF6F61"
          }
          colorTo="transparent"
        />
      )}

      {/* Visual Header with Real Showcase Art */}
      <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-border bg-background-2 mb-4">
        <img
          src={resolvedSrc}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover object-center brightness-[0.9] contrast-[1.08] transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(to top, var(--surface) 0%, transparent 65%)",
          }}
        />

        {/* Top Badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider border backdrop-blur-md",
              badgeColors[glow] || badgeColors.coral,
            )}
          >
            <Sparkles size={11} />
            {badge}
          </span>
          <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-mono text-white/80 border border-white/10 backdrop-blur-md">
            LIVE 3D
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-heading text-xl font-bold text-foreground group-hover:text-foreground transition-colors">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs font-mono text-blue font-medium">{subtitle}</p>
          )}
          {description && (
            <p className="mt-2 text-sm text-text-2 leading-relaxed">{description}</p>
          )}
        </div>

        {/* Action Link / Button */}
        {to && (
          <div className="mt-5 pt-3 border-t border-border">
            <Link
              to={to}
              className="inline-flex items-center justify-between w-full rounded-xl bg-background-2/80 px-4 py-2.5 text-xs font-medium text-foreground border border-border hover:bg-elevated hover:border-coral/50 transition-all"
            >
              <span>{actionLabel}</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default ShowcaseCard;
