import React from "react";
import { cn } from "@/lib/utils";

export interface PageSkeletonProps {
  variant?: "dashboard" | "studio" | "table" | "form" | "community" | "default";
  showNavbar?: boolean;
  className?: string;
}

/**
 * High-performance, shimmering skeleton block
 */
export function SkeletonBlock({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-foreground/[0.06] border border-foreground/[0.04] backdrop-blur-xs",
        "before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.8s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/[0.08] before:to-transparent",
        className
      )}
      aria-hidden="true"
      {...props}
    />
  );
}

/**
 * Universal Responsive Screen Skeleton Component Loader
 * Adapts to desktop & mobile layouts with zero layout shift (CLS).
 */
export function ScreenSkeletonLoader({
  variant = "default",
  showNavbar = true,
  className = "",
}: PageSkeletonProps) {
  return (
    <div
      className={cn(
        "relative w-full min-h-screen px-4 py-6 md:px-8 md:py-8 mx-auto max-w-7xl animate-in fade-in duration-200 select-none",
        className
      )}
      role="status"
      aria-busy="true"
      aria-label="Loading page content"
    >
      {/* Top Navbar / Header Skeleton */}
      {showNavbar && (
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-border/40">
          <div className="flex items-center gap-4">
            <SkeletonBlock className="w-10 h-10 rounded-xl" />
            <div className="space-y-2">
              <SkeletonBlock className="w-32 h-5 rounded-md" />
              <SkeletonBlock className="w-20 h-3 rounded-md" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <SkeletonBlock className="hidden sm:block w-24 h-9 rounded-lg" />
            <SkeletonBlock className="w-9 h-9 rounded-full" />
          </div>
        </div>
      )}

      {/* Variant-specific skeleton layout */}
      {variant === "dashboard" && <DashboardSkeletonLayout />}
      {variant === "studio" && <StudioSkeletonLayout />}
      {variant === "table" && <TableSkeletonLayout />}
      {variant === "form" && <FormSkeletonLayout />}
      {variant === "community" && <CommunitySkeletonLayout />}
      {variant === "default" && <DefaultSkeletonLayout />}
    </div>
  );
}

function DefaultSkeletonLayout() {
  return (
    <div className="space-y-8">
      {/* Hero / Header banner */}
      <div className="space-y-4 max-w-2xl">
        <SkeletonBlock className="w-3/4 h-10 md:h-12 rounded-xl" />
        <SkeletonBlock className="w-full h-4 rounded-md" />
        <SkeletonBlock className="w-4/5 h-4 rounded-md" />
      </div>

      {/* Action bar / filters */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <SkeletonBlock className="w-36 h-10 rounded-xl" />
        <SkeletonBlock className="w-28 h-10 rounded-xl" />
        <SkeletonBlock className="w-28 h-10 rounded-xl" />
      </div>

      {/* Grid of cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="p-6 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-sm space-y-4"
          >
            <div className="flex items-center gap-3">
              <SkeletonBlock className="w-10 h-10 rounded-xl shrink-0" />
              <div className="space-y-1.5 flex-1">
                <SkeletonBlock className="w-2/3 h-4 rounded-md" />
                <SkeletonBlock className="w-1/3 h-3 rounded-md" />
              </div>
            </div>
            <SkeletonBlock className="w-full h-24 rounded-xl" />
            <div className="flex justify-between items-center pt-2">
              <SkeletonBlock className="w-20 h-4 rounded-md" />
              <SkeletonBlock className="w-16 h-8 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DashboardSkeletonLayout() {
  return (
    <div className="space-y-8">
      {/* Welcome greeting banner */}
      <div className="p-8 rounded-3xl border border-border/40 bg-card/40 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3">
          <SkeletonBlock className="w-64 h-8 rounded-xl" />
          <SkeletonBlock className="w-96 max-w-full h-4 rounded-md" />
        </div>
        <div className="flex gap-3">
          <SkeletonBlock className="w-32 h-11 rounded-xl" />
          <SkeletonBlock className="w-32 h-11 rounded-xl" />
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-5 rounded-2xl border border-border/40 bg-card/40 space-y-3">
            <div className="flex justify-between items-center">
              <SkeletonBlock className="w-24 h-4 rounded-md" />
              <SkeletonBlock className="w-8 h-8 rounded-lg" />
            </div>
            <SkeletonBlock className="w-16 h-7 rounded-lg" />
            <SkeletonBlock className="w-32 h-3 rounded-md" />
          </div>
        ))}
      </div>

      {/* Main Content Split: Left Workspace, Right Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl border border-border/40 bg-card/40 space-y-4">
            <div className="flex justify-between items-center">
              <SkeletonBlock className="w-40 h-5 rounded-md" />
              <SkeletonBlock className="w-24 h-4 rounded-md" />
            </div>
            <SkeletonBlock className="w-full h-64 rounded-xl" />
          </div>
        </div>
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-border/40 bg-card/40 space-y-4">
            <SkeletonBlock className="w-32 h-5 rounded-md" />
            {[1, 2, 3, 4].map((j) => (
              <div key={j} className="flex items-center gap-3 pt-2">
                <SkeletonBlock className="w-10 h-10 rounded-full shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <SkeletonBlock className="w-3/4 h-3.5 rounded-md" />
                  <SkeletonBlock className="w-1/2 h-2.5 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudioSkeletonLayout() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 3D Viewport / Camera / Avatar display */}
      <div className="lg:col-span-8 space-y-4">
        <SkeletonBlock className="w-full h-[480px] rounded-3xl" />
        <div className="flex items-center justify-between p-4 rounded-2xl border border-border/40 bg-card/40">
          <div className="flex gap-2">
            <SkeletonBlock className="w-10 h-10 rounded-xl" />
            <SkeletonBlock className="w-10 h-10 rounded-xl" />
            <SkeletonBlock className="w-10 h-10 rounded-xl" />
          </div>
          <SkeletonBlock className="w-32 h-10 rounded-xl" />
        </div>
      </div>

      {/* Right Control & Translation Panel */}
      <div className="lg:col-span-4 space-y-4">
        <div className="p-6 rounded-3xl border border-border/40 bg-card/40 space-y-5">
          <SkeletonBlock className="w-36 h-6 rounded-md" />
          <SkeletonBlock className="w-full h-32 rounded-xl" />
          <div className="space-y-3">
            <SkeletonBlock className="w-full h-11 rounded-xl" />
            <SkeletonBlock className="w-full h-11 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

function TableSkeletonLayout() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <SkeletonBlock className="w-48 h-7 rounded-xl" />
          <SkeletonBlock className="w-72 h-4 rounded-md" />
        </div>
        <SkeletonBlock className="w-32 h-10 rounded-xl" />
      </div>

      <div className="p-6 rounded-3xl border border-border/40 bg-card/40 space-y-4">
        <div className="flex justify-between items-center pb-4 border-b border-border/30">
          <SkeletonBlock className="w-64 h-9 rounded-xl" />
          <SkeletonBlock className="w-28 h-9 rounded-xl" />
        </div>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="flex items-center justify-between py-3 border-b border-border/20">
            <div className="flex items-center gap-3 flex-1">
              <SkeletonBlock className="w-9 h-9 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1 max-w-sm">
                <SkeletonBlock className="w-3/4 h-4 rounded-md" />
                <SkeletonBlock className="w-1/2 h-3 rounded-md" />
              </div>
            </div>
            <SkeletonBlock className="w-24 h-6 rounded-md" />
            <SkeletonBlock className="w-20 h-6 rounded-md ml-6" />
          </div>
        ))}
      </div>
    </div>
  );
}

function FormSkeletonLayout() {
  return (
    <div className="max-w-xl mx-auto space-y-6 pt-8">
      <div className="space-y-3 text-center">
        <SkeletonBlock className="w-48 h-8 rounded-xl mx-auto" />
        <SkeletonBlock className="w-72 h-4 rounded-md mx-auto" />
      </div>
      <div className="p-8 rounded-3xl border border-border/40 bg-card/40 space-y-6">
        <div className="space-y-2">
          <SkeletonBlock className="w-24 h-4 rounded-md" />
          <SkeletonBlock className="w-full h-12 rounded-xl" />
        </div>
        <div className="space-y-2">
          <SkeletonBlock className="w-24 h-4 rounded-md" />
          <SkeletonBlock className="w-full h-12 rounded-xl" />
        </div>
        <SkeletonBlock className="w-full h-12 rounded-xl mt-4" />
      </div>
    </div>
  );
}

function CommunitySkeletonLayout() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <SkeletonBlock className="w-56 h-8 rounded-xl" />
        <SkeletonBlock className="w-36 h-10 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="p-6 rounded-2xl border border-border/40 bg-card/40 space-y-4">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="w-11 h-11 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1">
                <SkeletonBlock className="w-2/3 h-4 rounded-md" />
                <SkeletonBlock className="w-1/3 h-3 rounded-md" />
              </div>
            </div>
            <SkeletonBlock className="w-full h-16 rounded-xl" />
            <div className="flex justify-between items-center pt-2">
              <SkeletonBlock className="w-16 h-6 rounded-md" />
              <SkeletonBlock className="w-20 h-6 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
