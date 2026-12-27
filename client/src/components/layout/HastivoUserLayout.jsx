import { RevealText, SoftBlurIn, BorderBeam, DynamicIsland } from "@/components/ui/smoothui";
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Search,
  User,
  LogOut,
  Moon,
  Sun,
  Shield,
  CheckCircle,
  Menu,
  X,
  Command,
  Globe,
} from "lucide-react";
import { GlassDock } from "@/components/glass/GlassDock";
import { CinematicEntrance } from "@/components/common/CinematicEntrance";
import { sessionManager } from "@/services/auth/sessionManager";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/hooks/useLanguage";
import { PersistentTutorialTag } from "@/components/tutorial/PersistentTutorialTag";
import { useTutorial } from "@/context/TutorialContext";
import { FeatureTutorialModal } from "@/components/tutorial/FeatureTutorialModal";
import { FeatureDocumentationModal } from "@/components/tutorial/FeatureDocumentationModal";

export function HastivoUserLayout({ children, title, subtitle, actions, featureId }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { currentLang, changeLanguage, meta, supportedLanguages, t } = useLanguage();
  const {
    registry,
    activeTutorialId,
    activeDocsId,
    closeTutorial,
    closeDocs,
    openDocs,
    openTutorial,
  } = useTutorial();
  const isTestingRoute =
    typeof window !== "undefined" && window.location.pathname.startsWith("/testing");
  const [sessionUser, setSessionUser] = useState(() => {
    const existing = sessionManager.getUser();
    if (existing) return existing;
    if (isTestingRoute) {
      return {
        id: "testing-user",
        name: "Testing Role",
        email: "testing@hastivo.local",
        role: "testing",
        isTesting: true,
      };
    }
    return null;
  });

  useEffect(() => {
    if (isTestingRoute) return;
    if (!sessionUser && !sessionManager.getToken()) {
      navigate({ to: "/auth" });
    }
  }, [sessionUser, navigate, isTestingRoute]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    return sessionManager.subscribe((user) => setSessionUser(user));
  }, []);

  // Fetch real unread notification count
  useEffect(() => {
    let active = true;
    const token = sessionManager.getToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    if (token && !isTestingRoute) {
      fetch("/api/v1/auth/me", { headers })
        .then((r) => {
          if (r.status === 401) {
            sessionManager.clearSession();
            navigate({ to: "/auth" });
            return null;
          }
          return r.ok ? r.json() : null;
        })
        .then((data) => {
          if (active && data?.user) {
            setSessionUser(data.user);
          }
        })
        .catch(() => {});
    }

    fetch("/api/v1/conversations/history", { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.unreadCount) {
          setUnreadNotifications(data.unreadCount);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = () => {
    sessionManager.clearSession();
    navigate({ to: "/auth" });
  };

  return (
    <div
      dir={meta.dir}
      className="vision-backdrop text-foreground flex flex-col relative overflow-x-clip selection:bg-coral selection:text-charcoal font-sans"
    >
      {/* Spatial Aurora Ambient Glows */}
      <div className="aurora-glow absolute -top-40 -left-40 w-[600px] h-[600px] pointer-events-none opacity-60" />
      <div className="aurora-glow absolute -bottom-40 -right-40 w-[700px] h-[700px] pointer-events-none opacity-50" />

      {/* Main visionOS Spatial Window */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-8 pb-28 z-10">
        <div className="vision-window p-5 sm:p-8 lg:p-10 space-y-6 min-h-[calc(100vh-8rem)]">
          {(title || subtitle || actions) && (
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
              <div>
                {title && (
                  <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-sm text-text-2 mt-1">{subtitle}</p>
                )}
              </div>
              {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
            </header>
          )}
          {children}
        </div>
      </main>

      {/* Floating Spatial Dock */}
      <GlassDock unreadCount={unreadNotifications} />

      {/* Global Voluntary Tutorial Replay Overlay */}
      {activeTutorialId && !activeDocsId && registry[activeTutorialId] && (
        <FeatureTutorialModal
          feature={registry[activeTutorialId]}
          isReplay={true}
          onClose={closeTutorial}
          onOpenDocs={(id) => openDocs(id)}
        />
      )}

      {/* Global Deep Documentation Overlay */}
      {activeDocsId && registry[activeDocsId] && (
        <FeatureDocumentationModal
          feature={registry[activeDocsId]}
          onBack={() => {
            closeDocs();
            if (activeTutorialId) openTutorial(activeTutorialId);
          }}
          onClose={() => {
            closeDocs();
            closeTutorial();
          }}
        />
      )}
    </div>
  );
}

export default HastivoUserLayout;
