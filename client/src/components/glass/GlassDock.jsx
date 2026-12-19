import React, { useEffect, useState, useRef } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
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

  return (
    <nav
      aria-label="Spatial navigation dock"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 hidden lg:flex items-center"
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center gap-2 p-2.5 rounded-3xl bg-surface/85 backdrop-blur-2xl border border-border/80 shadow-2xl shadow-charcoal/20 ring-1 ring-border/50"
      >
        <Link
          to="/hastivo/dashboard"
          className="flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-coral to-coral/80 text-charcoal font-display font-bold text-lg shadow-md hover:scale-105 active:scale-95 transition-transform mr-1"
          title="Hastivo Workspace"
        >
          H
        </Link>

        {dockItems.map((item) => (
          <DockIcon key={item.id} item={item} mouseX={mouseX} currentPath={currentPath} />
        ))}
      </motion.div>
    </nav>
  );
}

export default GlassDock;
