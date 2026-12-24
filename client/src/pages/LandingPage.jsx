import { useEffect, useRef, useState } from "react";
import { Nav } from "@/components/navigation/Nav";
import { Hero } from "@/components/landing/Hero";
import { Stories } from "@/components/landing/Stories";
import { Splash } from "@/components/splash/Splash";
import { useScrollStory } from "@/animations/useScrollStory";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { ONBOARDING_SEEN } from "@/components/onboarding/onboardingContent";
import { useLanguage } from "@/hooks/useLanguage";

const SPLASH_SEEN = "hastivo-splash-seen";

export default function LandingPage() {
  const [phase, setPhase] = useState("splash");

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(ONBOARDING_SEEN)) {
        setPhase("landing");
      } else if (window.sessionStorage.getItem(SPLASH_SEEN)) {
        setPhase("onboarding");
      }
    } catch {
      // stay on splash
    }
  }, []);

  function finishSplash() {
    try { window.sessionStorage.setItem(SPLASH_SEEN, "1"); } catch {}
    setPhase("onboarding");
  }

  function finishOnboarding() {
    try { window.sessionStorage.setItem(ONBOARDING_SEEN, "1"); } catch {}
    window.dispatchEvent(new Event("hastivo-onboarding-done"));
    window.scrollTo({ top: 0, behavior: "instant" });
    setPhase("landing");
  }

  if (phase === "splash") return <Splash onDone={finishSplash} />;
  if (phase === "onboarding") return <Onboarding onDone={finishOnboarding} />;
  return <LandingExperience />;
}

function LandingExperience() {
  const root = useRef(null);
  useScrollStory(root);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-background focus:px-4 focus:py-3">
        Skip to content
      </a>
      <Nav />
      <main id="main" ref={root} className="relative z-10">
        <Hero />
        <Stories />
      </main>
    </>
  );
}
