import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  MessageSquare,
  Video,
  Radio,
  Eye,
  Bot,
  Activity,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";
import { useSession } from "@/hooks/useSession";
import { useFirebaseSession } from "@/hooks/useFirebaseSession";
import { friendlyError, signOut, signOutFirebase } from "@/services/auth/authService";
import { motion } from "framer-motion";

export default function GetStartedPlaceholder() {
  const { session, loading } = useSession();
  const { user: firebaseUser, loading: firebaseLoading } = useFirebaseSession();
  const [signOutError, setSignOutError] = useState("");
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();
  const email = session?.user?.email || firebaseUser?.email;
  const signedIn = Boolean(session || firebaseUser);
  const guest = firebaseUser?.isAnonymous;
  const checkingSession = loading || firebaseLoading;

  // Interactive parallax effect tracking cursor subtly
  useEffect(() => {
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 20;
      const y = (e.clientY / innerHeight - 0.5) * 20;
      setMousePos({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleSignOut = async () => {
    setSignOutError("");
    try {
      if (firebaseUser) await signOutFirebase();
      else await signOut();
      navigate({ to: "/auth", replace: true });
    } catch (error) {
      setSignOutError(friendlyError(error));
    }
  };

  return (
    <div className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden text-foreground">
      {/* 1. TOP BAR: Brand lockup on left, Sign In ghost button on right */}
      <header className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-7 md:px-12">
        <Link
          to="/"
          className="group flex items-center gap-3.5 transition-opacity hover:opacity-90"
        >
          <BrandMark size={46} animate />
          <div className="flex flex-col">
            <span className="font-display text-2xl font-semibold tracking-tight text-white">
              Hastivo
            </span>
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-text-3">
              Assistive Platform
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono tracking-wider text-text-3 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} /> Back to Home
          </Link>
          <Link
            to="/auth"
            className="rounded-full px-5 py-2 text-xs font-medium tracking-wide text-white/90 border border-white/20 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-white/40 hover:text-white shadow-sm transition-all active:scale-95"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* 2. MAIN SECTION: Balanced 2-Column Split Layout */}
      <main className="relative z-20 mx-auto my-auto grid w-full max-w-[1440px] flex-1 grid-cols-12 items-center gap-y-12 lg:gap-x-12 px-6 py-12 md:px-12">
        {/* Left Column: Value-Driven Copy & Refined CTA Hierarchy */}
        <div className="col-span-12 lg:col-span-7 flex flex-col justify-center">
          {/* Eyebrow Badge */}
          <div className="mb-6 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-coral/30 bg-coral/10 px-3.5 py-1 text-xs font-mono font-semibold tracking-[0.15em] uppercase text-coral">
              <span className="h-1.5 w-1.5 rounded-full bg-coral animate-pulse" />
              Hastivo Early Access
            </span>
            <span className="text-xs font-mono text-text-3 hidden sm:inline">Phase 1 Preview</span>
          </div>

          {signedIn ? (
            <>
              <AnimatedHeading
                as="h1"
                className="font-display text-4xl sm:text-6xl font-medium tracking-tight text-white leading-[1.08] max-w-[15ch]"
              >
                {guest ? "You're exploring as a guest." : "Welcome back to your workspace."}
              </AnimatedHeading>
              <p className="mt-6 max-w-xl text-lg sm:text-xl text-text-2 font-normal leading-relaxed">
                {guest ? (
                  "Your guest session is active on this device. Save your account with an email and password to preserve your XP, preferences, and custom vocabulary."
                ) : (
                  <>
                    Signed in as{" "}
                    <span className="text-white font-medium">
                      {email || "your Hastivo account"}
                    </span>
                    . Your communication dashboard and real-time translation pipelines are getting
                    ready.
                  </>
                )}
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                {guest && (
                  <Link
                    to="/upgrade-account"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-coral px-7 py-3.5 text-base font-medium text-charcoal shadow-lg hover:shadow-coral/25 hover:brightness-105 transition-all"
                  >
                    Save My Account
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                )}
                <button
                  type="button"
                  className="rounded-full border border-white/20 bg-white/5 px-6 py-3 text-base text-white/90 hover:bg-white/10 hover:border-white/40 transition-all"
                  onClick={handleSignOut}
                >
                  Sign Out
                </button>
              </div>
              {signOutError && (
                <p className="mt-4 text-sm text-coral" role="alert">
                  {signOutError}
                </p>
              )}
            </>
          ) : (
            <>
              {/* Value-Driven Headline */}
              <AnimatedHeading
                as="h1"
                className="font-display text-4xl sm:text-6xl lg:text-7xl font-medium tracking-tight text-white leading-[1.08] max-w-[15ch]"
              >
                A new way to connect is taking shape.
              </AnimatedHeading>

              {/* Upgrade Copy */}
              <p className="mt-6 max-w-xl text-lg sm:text-xl text-text-2 font-normal leading-relaxed">
                Claim your handle and explore the platform today. Real-time Indian Sign Language
                kinematics and spatial communication tools are rolling out soon.
              </p>

              {/* Refined CTA Hierarchy */}
              <div className={`mt-10 flex flex-col gap-5 ${checkingSession ? "opacity-0" : ""}`}>
                <div className="flex flex-wrap items-center gap-4">
                  {/* Primary Coral Action with Micro-interaction */}
                  <Link
                    to="/register"
                    className="group inline-flex items-center gap-3 rounded-full bg-coral px-8 py-3.5 text-base font-semibold text-charcoal shadow-xl hover:shadow-coral/30 hover:brightness-110 active:scale-95 transition-all"
                  >
                    <span>Create Account</span>
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>

                  {/* Secondary Outlined Ghost Action */}
                  <Link
                    to="/auth"
                    className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-base font-medium text-white/90 backdrop-blur-md hover:bg-white/10 hover:border-white/40 hover:text-white transition-all active:scale-95 shadow-sm"
                  >
                    Sign In
                  </Link>
                </div>

                {/* Demoted Low-Friction Guest Link */}
                <div className="pt-2">
                  <Link
                    to="/anonymous"
                    className="group inline-flex items-center gap-1.5 text-sm text-text-3 hover:text-white transition-colors"
                  >
                    <span>Or explore first as a guest</span>
                    <span className="text-coral group-hover:translate-x-0.5 transition-transform">
                      →
                    </span>
                  </Link>
                </div>
              </div>
            </>
          )}

          {/* Value Badges */}
          <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-white/10 pt-8 text-xs text-text-3">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-coral" />
              18M+ Deaf & HOH Community Focus
            </span>
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-blue" />
              Biometric Volatile RAM Privacy
            </span>
            <span className="flex items-center gap-2">
              <Lock size={15} className="text-yellow" />
              Anonymous Guest Sessions
            </span>
          </div>
        </div>

        {/* Right Column: Interactive 3D Showcase AI Studio with Subtle Parallax */}
        <div className="col-span-12 lg:col-span-5 flex justify-center lg:justify-end">
          <motion.div
            style={{
              transform: `translate3d(${mousePos.x * 0.7}px, ${mousePos.y * 0.7}px, 0)`,
              transition: "transform 0.15s ease-out",
            }}
            className="relative w-full max-w-[480px]"
          >
            {/* Ambient Back Glow */}
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-coral/25 via-blue/25 to-yellow/20 blur-3xl opacity-70 pointer-events-none" />

            {/* Showcase AI Visual */}
            <div className="relative shadow-2xl">
              <SignAvatarVisual
                className="h-[360px] sm:h-[440px] md:h-[480px] lg:h-[520px] xl:h-[560px] w-full shadow-[0_30px_70px_-15px_rgba(0,0,0,0.85)]"
                label="Hastivo Real-time Sign AI"
                status="Active Neural Representation"
                interactive={true}
                imageIndex={0}
              />
            </div>
          </motion.div>
        </div>
      </main>

      {/* 3. BOTTOM FOOTER METADATA: Balanced Status Badge on bottom-right */}
      <footer className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-end px-6 pb-6 md:px-12 pointer-events-none">
        {/* Right side status badge to balance audio pill on bottom-left */}
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3.5 py-1.5 text-[11px] font-mono text-text-3 backdrop-blur-xl shadow-xl">
          <span className="h-2 w-2 rounded-full bg-coral animate-ping" />
          <span className="text-white/80">Phase 1</span>
          <span className="text-white/30">•</span>
          <span className="text-coral">Early Access Preview</span>
        </div>
      </footer>
    </div>
  );
}
