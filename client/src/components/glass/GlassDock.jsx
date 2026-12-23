import React, { useEffect, useState, useRef } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  LayoutDashboard,
  Camera,
  Layers,
  Video,
  Languages,
  Mic,
  BookOpen,
  History,
  Bot,
  Users,
  MessageSquare,
  Bookmark,
  User,
  Settings,
  Tv,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";
import { useXP } from "@/context/XPContext";
import { Award, Lock } from "lucide-react";

function DockIcon({ item, mouseX, currentPath }) {
  const ref = useRef(null);
  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-150, 0, 150], [42, 64, 42]);
  const width = useSpring(widthSync, { mass: 0.1, stiffness: 200, damping: 15 });

  const isActive = currentPath === item.path;

  return (
    <Link to={item.path}>
      <motion.div
        ref={ref}
        style={{ width, height: width }}
        whileTap={{ scale: 0.9 }}
        className={cn(
          "relative rounded-2xl flex items-center justify-center transition-colors cursor-pointer select-none",
          isActive
            ? "bg-coral text-charcoal shadow-lg shadow-coral/30"
            : "bg-surface/60 text-foreground hover:bg-surface hover:text-coral border border-border/60",
        )}
        title={item.label}
      >
        <item.icon className="w-5 h-5" />
        {item.locked && (
          <span className="absolute -top-1 -left-1 p-0.5 rounded-full bg-neutral-900 border border-border text-muted-foreground">
            <Lock className="w-2.5 h-2.5" />
          </span>
        )}
        {item.badge && (
          <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-coral text-charcoal text-[9px] font-bold">
            {item.badge}
          </span>
        )}
        {isActive && (
          <motion.div
            layoutId="dock-dot"
            className="absolute -bottom-1.5 w-1.5 h-1.5 rounded-full bg-coral"
          />
        )}
      </motion.div>
    </Link>
  );
}

export function GlassDock({ onOpenCommandPalette, unreadCount = 0 }) {
  const routerState = useRouterState();
  const currentPath = routerState?.location?.pathname || "";
  const mouseX = useMotionValue(Infinity);
  const { t } = useLanguage();
  const { xp, isFeatureUnlocked } = useXP();
  const [mounted, setMounted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLocked = (featureId) => mounted && !isFeatureUnlocked(featureId);

  const dockItems = [
    { id: "dashboard", label: t.dashboard, path: "/hastivo/dashboard", icon: LayoutDashboard },
    {
      id: "text-to-sign",
      label: t.textToSign,
      path: "/hastivo/text-to-sign",
      icon: Layers,
      locked: isLocked("text-to-sign"),
    },
    {
      id: "sign-to-text",
      label: t.signToText,
      path: "/hastivo/sign-to-text",
      icon: Camera,
      locked: isLocked("sign-to-text"),
    },
    {
      id: "conversation",
      label: t.conversation,
      path: "/hastivo/conversation",
      icon: Users,
      locked: isLocked("conversation"),
    },
    {
      id: "video-studio",
      label: t.videoStudio,
      path: "/hastivo/video-studio",
      icon: Video,
      badge: "100 XP",
      locked: isLocked("video-studio"),
    },
    {
      id: "companion",
      label: "Companion HUD",
      path: "/hastivo/companion",
      icon: Tv,
      badge: "HUD",
      locked: isLocked("floating-companion"),
    },
    { id: "translation", label: t.translation, path: "/hastivo/translation", icon: Languages },
    { id: "speech", label: t.speech, path: "/hastivo/speech", icon: Mic },
    { id: "explorer", label: t.explorer, path: "/hastivo/explorer", icon: BookOpen },
    {
      id: "ai",
      label: t.ai,
      path: "/hastivo/ai",
      icon: Bot,
      badge: "150 XP",
      locked: isLocked("ai-orb"),
    },
    {
      id: "community",
      label: t.community,
      path: "/hastivo/community",
      icon: Users,
      locked: isLocked("community"),
    },
    {
      id: "reviews",
      label: t.reviews,
      path: "/hastivo/reviews",
      icon: MessageSquare,
      locked: isLocked("reviews-post"),
    },
    { id: "history", label: t.history, path: "/hastivo/history", icon: History },
    { id: "profile", label: t.profile, path: "/hastivo/profile", icon: User },
    { id: "xp", label: "XP & Percentile", path: "/hastivo/xp", icon: Award, badge: `${mounted ? xp : 0} XP` },
    { id: "settings", label: t.settings, path: "/hastivo/settings", icon: Settings },
  ];

  const midIndex = Math.ceil(dockItems.length / 2);
  const leftItems = dockItems.slice(0, midIndex);
  const rightItems = dockItems.slice(midIndex);

  return (
    <nav
      aria-label="Spatial navigation dock"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 hidden lg:flex flex-col items-center justify-end pt-6 pb-4 px-8"
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={(e) => {
        if (!isHovered) setIsHovered(true);
        mouseX.set(e.pageX);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        mouseX.set(Infinity);
      }}
    >
      <AnimatePresence mode="wait">
        {!isHovered ? (
          <motion.div
            key="dock-peek"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center px-4 py-1.5 rounded-full bg-surface/60 backdrop-blur-md border border-border/50 shadow-lg cursor-pointer"
            title="Hover to open Hastivo Dock"
          >
            <span className="w-10 h-1 rounded-full bg-coral/80" />
          </motion.div>
        ) : (
          <motion.div
            key="dock-expanded"
            initial={{ y: 24, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center p-2.5 rounded-3xl bg-surface/85 backdrop-blur-2xl border border-border/80 shadow-2xl shadow-charcoal/20 ring-1 ring-border/50"
          >
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              transition={{ duration: 0.32, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2 overflow-hidden origin-right"
            >
              {leftItems.map((item) => (
                <DockIcon key={item.id} item={item} mouseX={mouseX} currentPath={currentPath} />
              ))}
            </motion.div>

            <Link
              to="/hastivo/dashboard"
              className="flex items-center justify-center shrink-0 w-11 h-11 rounded-2xl bg-gradient-to-tr from-coral to-coral/80 text-charcoal font-display font-bold text-lg shadow-md hover:scale-105 active:scale-95 transition-transform mx-2"
              title="Hastivo Workspace"
            >
              H
            </Link>

            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              transition={{ duration: 0.32, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2 overflow-hidden origin-left"
            >
              {rightItems.map((item) => (
                <DockIcon key={item.id} item={item} mouseX={mouseX} currentPath={currentPath} />
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default GlassDock;
