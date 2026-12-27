import React from "react";
import { cn } from "@/lib/utils";

/**
 * SpatialStage — Reusable 3D-framed stage for sign-language avatars,
 * camera feeds, and interactive spatial learning canvases.
 */
export function SpatialStage({
  children,
  title,
  badge,
  actions,
  className,
  contentClassName,
}) {
  return (
    <section
      className={cn(
        "hst-spatial-stage rounded-2xl overflow-hidden flex flex-col",
        className
      )}
    >
      {(title || badge || actions) && (
        <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border/60 bg-surface/60 backdrop-blur-md">
          <div className="flex items-center gap-2.5 min-w-0">
            {title && (
              <h2 className="font-display font-semibold text-sm sm:text-base text-foreground truncate">
                {title}
              </h2>
            )}
            {badge}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </header>
      )}
      <div className={cn("relative flex-1 min-h-[260px]", contentClassName)}>
        {children}
      </div>
    </section>
  );
}

export default SpatialStage;
