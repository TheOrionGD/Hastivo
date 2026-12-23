import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";

import appCss from "../styles.css?url";
import { reportSystemError } from "../lib/hastivo-error-reporting";
import { ThemeProvider } from "@/context/ThemeContext.jsx";
import { LanguageProvider } from "@/context/LanguageContext.jsx";
import { XPProvider, useXP } from "@/context/XPContext.jsx";
import { TutorialProvider } from "@/context/TutorialContext.jsx";
import { GlobalFooter } from "@/components/layout/GlobalFooter.jsx";
import { ONBOARDING_SEEN } from "@/components/onboarding/onboardingContent";
import { ScrollProgress } from "@/components/ui/smoothui";
import { RouteTransition } from "@/components/transitions/TransitionEffects.jsx";

const XPMilestoneCelebrationModal = lazy(() =>
  import("@/components/xp/XPMilestoneCelebrationModal.jsx").then((m) => ({
    default: m.XPMilestoneCelebrationModal,
  })),
);
const BackgroundVideo = lazy(() =>
  import("@/components/common/BackgroundVideo.jsx").then((m) => ({
    default: m.BackgroundVideo,
  })),
);
const ParticleField = lazy(() =>
  import("@/components/visual/ParticleField.jsx").then((m) => ({
    default: m.ParticleField,
  })),
);
const SereneBackgroundAudio = lazy(() =>
  import("@/components/common/SereneBackgroundAudio.jsx").then((m) => ({
    default: m.SereneBackgroundAudio,
  })),
);
import { LocalBackendConnector } from "@/components/common/LocalBackendConnector";
import { assetUrl, installEndpointFetchBridge } from "@/lib/localEndpointBridge";
import { mobilePermissions } from "@/services/mobile/mobilePermissions";

if (typeof window !== "undefined") {
  installEndpointFetchBridge();
}

import ErrorPage from "@/pages/ErrorPage";

function NotFoundComponent() {
  const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
  return <ErrorPage code="404" routeInfo={currentPath} />;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportSystemError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
  const errorMessage = error instanceof Error ? error.message : String(error);

  return (
    <ErrorPage
      code="500"
      routeInfo={currentPath}
      errorDetails={errorMessage}
      onRetry={() => {
        router.invalidate();
        reset();
      }}
    />
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Hastivo" },
      { name: "description", content: "Hastivo — sign language communication platform." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        children: `try{var t=localStorage.getItem("hastivo-theme");if(t!=="light")document.documentElement.classList.add("dark")}catch(e){document.documentElement.classList.add("dark")}`,
      },
      {
        children: `(function(l){if(l.search[1]==='/'){var d=l.search.slice(1).split('&').map(function(s){return s.replace(/~and~/g,'&')}).join('?');window.history.replaceState(null,null,l.pathname.slice(0,-1)+d+l.hash)}})(window.location);`,
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Quicksand:wght@300..700&family=Nunito:ital,wght@0,300..800;1,300..800&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: assetUrl("assets/hastivo-icon.png"), type: "image/png" },
      { rel: "apple-touch-icon", href: assetUrl("assets/hastivo-icon.png") },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootChild() {
  const { milestonePending, claimMilestone } = useXP();
  const pathname = useLocation({ select: (l) => l.pathname });
  const [onboardingSeen, setOnboardingSeen] = useState(false);

  useEffect(() => {
    installEndpointFetchBridge();
    // Automatically initialize mobile bridge & request native hardware permissions
    mobilePermissions.initMobileApp().catch(console.error);

    try {
      if (window.sessionStorage.getItem(ONBOARDING_SEEN)) {
        setOnboardingSeen(true);
      }
    } catch {
      // ignore storage errors
    }

    const onOnboardingDone = () => setOnboardingSeen(true);
    window.addEventListener("hastivo-onboarding-done", onOnboardingDone);
    return () => window.removeEventListener("hastivo-onboarding-done", onOnboardingDone);
  }, []);

  const showFooter = pathname !== "/" || onboardingSeen;

  return (
    <>
      <ScrollProgress />
      <Suspense fallback={null}>
        <BackgroundVideo />
        <ParticleField />
        <SereneBackgroundAudio />
      </Suspense>
      <LocalBackendConnector />
      <RouteTransition effect="scale-fade">
        <Outlet />
      </RouteTransition>
      {showFooter && <GlobalFooter />}
      {milestonePending && (
        <Suspense fallback={null}>
          <XPMilestoneCelebrationModal
            milestone={milestonePending}
            onClose={() => claimMilestone(milestonePending)}
          />
        </Suspense>
      )}
    </>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <ThemeProvider>
          <LanguageProvider>
            <XPProvider>
              <TutorialProvider>
                <RootChild />
              </TutorialProvider>
            </XPProvider>
          </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}
