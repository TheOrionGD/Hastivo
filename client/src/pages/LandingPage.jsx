import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Nav } from "@/components/navigation/Nav";
import { useScrollStory } from "@/animations/useScrollStory";
import { ONBOARDING_SEEN } from "@/components/onboarding/onboardingContent";

const Splash = lazy(() =>
  import("@/components/splash/Splash").then((m) => ({ default: m.Splash })),
);
const Onboarding = lazy(() =>
  import("@/components/onboarding/Onboarding").then((m) => ({ default: m.Onboarding })),
);
const Hero = lazy(() =>
  import("@/components/landing/Hero").then((m) => ({ default: m.Hero })),
);
const Stories = lazy(() =>
  import("@/components/landing/Stories").then((m) => ({ default: m.Stories })),
);

const SEEN = "hastivo-splash-seen";

export default function LandingPage() {
  const [phase, setPhase] = useState("checking");

  useEffect(() => {
    try {
      setPhase(
        !window.sessionStorage.getItem(SEEN)
          ? "splash"
          : !window.sessionStorage.getItem(ONBOARDING_SEEN)
            ? "onboarding"
            : "landing",
      );
    } catch {
      setPhase("splash");
    }
  }, []);

  function finishOnboarding() {
    try {
      window.sessionStorage.setItem(ONBOARDING_SEEN, "1");
    } catch {}
    window.scrollTo({ top: 0, behavior: "instant" });
    setPhase("landing");
  }

  if (phase === "checking") return <div className="min-h-svh" />;
  if (phase === "splash")
    return (
      <Suspense fallback={<div className="min-h-svh bg-background" />}>
        <Splash
          onDone={() => {
            try {
              window.sessionStorage.setItem(SEEN, "1");
            } catch {}
            setPhase("onboarding");
          }}
        />
      </Suspense>
    );
  if (phase === "onboarding")
    return (
      <Suspense fallback={<div className="min-h-svh bg-background" />}>
        <Onboarding onDone={finishOnboarding} />
      </Suspense>
    );
  return <LandingExperience />;
}

function LandingExperience() {
  const root = useRef(null);
  useScrollStory(root);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-background focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main" ref={root}>
        <Suspense fallback={<div className="min-h-svh" />}>
          <Hero />
          <Stories />
        </Suspense>
      </main>
    </>
  );
}
