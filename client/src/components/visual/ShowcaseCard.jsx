import React from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Universal ShowcaseCard component:
 * Replaces plain/generic cards across the platform with rich, frosted glass,
 * neon-accented 3D showcase visuals from showcase-ai.
 */

export const SHOWCASE_ASSETS = {
  avatar: "/assets/showcase-ai/avatar-kinematics.png",
  vision: "/assets/showcase-ai/vision-tracking.png",
  spatial: "/assets/showcase-ai/spatial-locus.png",
  duplex: "/assets/showcase-ai/bilateral-conversation.png",
  dialect: "/assets/showcase-ai/dialect-matrix.png",
  prosody: "/assets/showcase-ai/prosodic-voice.png",
};

export function ShowcaseCard({
  title,
  subtitle,
  description,
  badge = "AI Studio",
  asset = "avatar",
  to,
  actionLabel = "Open Studio",
  className = "",
  glow = "coral", // "coral" | "blue" | "yellow" | "purple"
}) {
  const imageSrc = SHOWCASE_ASSETS[asset] || SHOWCASE_ASSETS.avatar;

  const glowColors = {
    coral: "from-coral/20 via-coral/5 to-transparent border-coral/30 hover:border-coral/60",
    blue: "from-blue/20 via-blue/5 to-transparent border-blue/30 hover:border-blue/60",
    yellow: "from-yellow/20 via-yellow/5 to-transparent border-yellow/30 hover:border-yellow/60",
    purple: "from-purple-500/20 via-purple-500/5 to-transparent border-purple-500/30 hover:border-purple-500/60",
  };

  const badgeColors = {
    coral: "bg-coral/10 text-coral border-coral/30",
    blue: "bg-blue/10 text-blue border-blue/30",
    yellow: "bg-yellow/10 text-yellow border-yellow/30",
    purple: "bg-purple-500/10 text-purple-400 border-purple-500/30",
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-[#0b101f]/80 p-5 shadow-2xl backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-cyan-500/10",
        glowColors[glow] || glowColors.coral,
        className
      )}
    >
      {/* Visual Header with Real Showcase Art */}
      <div className="relative h-44 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#060913] mb-4">
        <img
          src={imageSrc}
          alt={title}
          className="h-full w-full object-cover object-center brightness-[0.85] contrast-[1.1] transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b101f] via-[#0b101f]/30 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider border backdrop-blur-md",
              badgeColors[glow] || badgeColors.coral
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
          <h3 className="font-heading text-xl font-bold text-white group-hover:text-white transition-colors">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs font-mono text-cyan-400 font-medium">
              {subtitle}
            </p>
          )}
          {description && (
            <p className="mt-2 text-sm text-[#94a3b8] leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Action Link / Button */}
        {to && (
          <div className="mt-5 pt-3 border-t border-white/10">
            <Link
              to={to}
              className="inline-flex items-center justify-between w-full rounded-xl bg-white/5 px-4 py-2.5 text-xs font-medium text-white/90 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group-hover:text-white"
            >
              <span>{actionLabel}</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default ShowcaseCard;
