import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { ShineText, FocusBlurResolve, BorderBeam, CountBadge, Badge, AiContextMeter } from "@/components/ui/smoothui";
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldAlert,
  LayoutDashboard,
  BarChart3,
  Users,
  KeyRound,
  Bell,
  ScrollText,
  MessageSquare,
  AlertTriangle,
  FolderTree,
  Megaphone,
  Ban,
  FileQuestion,
  HelpCircle,
  Bug,
  Sparkles,
  Cpu,
  Bot,
  Sliders,
  FileCode,
  BookOpen,
  Lock,
  Server,
  Activity,
  Radio,
  Image,
  Terminal,
  ShieldCheck,
  Mail,
  Cog,
  LogOut,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon,
  Search,
} from "lucide-react";
import { sessionManager } from "@/services/auth/sessionManager";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/hooks/useLanguage";

export const ADMIN_NAV_SECTIONS = [
  {
    title: "A. Administration Overview",
    items: [
      { id: "dashboard", label: "Admin Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
      { id: "users", label: "User Management", path: "/admin/users", icon: Users },
      { id: "audit", label: "Audit Logs", path: "/admin/audit", icon: ScrollText },
    ],
  },
  {
    title: "B. Community & Moderation",
    items: [
      { id: "moderation-queue", label: "Moderation Queue", path: "/admin/moderation-queue", icon: AlertTriangle },
      { id: "anonymous-lookup", label: "Anonymous Identity Lookup", path: "/admin/anonymous-lookup", icon: KeyRound },
      { id: "categories", label: "Category Management", path: "/admin/categories", icon: FolderTree },
      { id: "announcements", label: "Announcements", path: "/admin/announcements", icon: Megaphone },
    ],
  },
  {
    title: "C. AI & System",
    items: [
      { id: "ai-config", label: "AI Configuration", path: "/admin/ai-config", icon: Cpu },
      { id: "backend-health", label: "Backend Health Monitor", path: "/admin/backend-health", icon: Server },
      { id: "system-settings", label: "System Settings", path: "/admin/system-settings", icon: Cog },
    ],
  },
];

export function AdminLayout({ children, title, subtitle, actions }) {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState?.location?.pathname || "";
  const { theme, toggleTheme } = useTheme();
  const { currentLang, meta } = useLanguage();
  const [sessionUser, setSessionUser] = useState(() => sessionManager.getUser());
  const [collapsedSections, setCollapsedSections] = useState({});

  useEffect(() => {
    return sessionManager.subscribe((user) => setSessionUser(user));
  }, []);

  const toggleSection = (idx) => {
    setCollapsedSections((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSignOut = () => {
    sessionManager.clearSession();
    navigate({ to: "/auth" });
  };

  return (
    <div
      dir={meta.dir}
      className="vision-backdrop text-foreground p-2 sm:p-4 lg:p-6 flex flex-col relative selection:bg-coral selection:text-charcoal font-sans"
    >
      {/* Ambient Spatial Lighting */}
      <div className="aurora-glow absolute -top-32 -left-32 w-[550px] h-[550px] pointer-events-none opacity-40" />

      <div className="vision-window flex-1 flex flex-col md:flex-row overflow-hidden min-h-[calc(100vh-3rem)] z-10">
      {/* Admin Sidebar Navigation */}
      <aside className="w-full md:w-72 bg-white/5 dark:bg-black/15 backdrop-blur-2xl border-b md:border-b-0 md:border-r border-white/15 flex flex-col shrink-0 z-30 select-none">
        {/* Admin Header */}
        <div className="p-5 border-b border-border/60 flex items-center justify-between">
          <Link to="/admin/dashboard" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-coral/20 border border-coral/40 text-coral flex items-center justify-center font-bold font-display text-lg shadow-sm">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="font-heading text-lg font-bold text-foreground block leading-tight">
                Hastivo Admin
              </span>
              <span className="text-[10px] uppercase font-mono tracking-widest text-coral font-bold block">
                Privileged Console
              </span>
            </div>
          </Link>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-text-3 hover:text-foreground hover:bg-surface border border-transparent hover:border-border/60 transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-yellow" />
            ) : (
              <Moon className="w-4 h-4 text-blue" />
            )}
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {ADMIN_NAV_SECTIONS.map((section, sIdx) => {
            const isCollapsed = collapsedSections[sIdx];
            return (
              <div key={sIdx} className="space-y-1">
                <button
                  onClick={() => toggleSection(sIdx)}
                  className="w-full flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-text-3 px-2 py-1 hover:text-foreground transition-colors"
                >
                  <span>{section.title}</span>
                  {isCollapsed ? (
                    <ChevronRight className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {!isCollapsed && (
                  <div className="space-y-0.5 pt-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentPath === item.path;
                      return (
                        <Link
                          key={item.id}
                          to={item.path}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                            isActive
                              ? "bg-coral/15 text-coral font-bold border border-coral/30 shadow-sm"
                              : "text-text-2 hover:text-foreground hover:bg-surface/60"
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Admin User Footer Profile */}
        <div className="p-4 border-t border-border/60 flex items-center justify-between bg-surface/40">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-7 h-7 rounded-lg bg-coral/20 text-coral border border-coral/30 flex items-center justify-center font-bold text-xs uppercase">
              {sessionUser?.displayName?.[0] || "A"}
            </div>
            <div className="overflow-hidden">
              <span className="text-xs font-bold text-foreground block truncate">
                {sessionUser?.displayName || "Administrator"}
              </span>
              <span className="text-[10px] text-emerald-400 font-mono block">Role: Superadmin</span>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            className="p-1.5 rounded-lg text-text-3 hover:text-coral hover:bg-surface transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Admin Content Body */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="sticky top-0 z-20 w-full bg-white/10 dark:bg-black/20 backdrop-blur-2xl border-b border-white/15 px-6 py-4 flex items-center justify-between">
          <div>
            <AnimatedHeading as="h1" className="font-heading text-xl font-bold text-foreground">
              <ShineText text={title || "Admin Workspace"} />
            </AnimatedHeading>
            {subtitle && <p className="font-sans text-xs text-text-3 mt-0.5">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-3">
            {actions}
            <Badge variant="secondary" className="rounded-full">Admin Console</Badge>
            <div className="hidden md:block w-32">
              <AiContextMeter used={18} max={100} />
            </div>
            <Link
              to="/hastivo/dashboard"
              className="text-xs text-blue hover:bg-blue/20 font-medium px-4 py-1.5 rounded-full border border-blue/30 bg-blue/10 transition-colors"
            >
              Exit to User Workspace →
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 w-full space-y-6">{children}</main>
      </div>
      </div>
    </div>
  );
}

export default AdminLayout;
