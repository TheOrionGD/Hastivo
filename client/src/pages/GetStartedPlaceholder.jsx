import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { useSession } from "@/hooks/useSession";
import { useFirebaseSession } from "@/hooks/useFirebaseSession";
import { friendlyError, signOut, signOutFirebase } from "@/services/auth/authService";
import { motion } from "framer-motion";

function ChromeObject3D({ shape }) {
  return (
    <div className="relative h-20 w-20 shrink-0 select-none">
      <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_14px_24px_rgba(255,255,255,0.12)]">
        <defs>
          <linearGradient id={`chrome-${shape}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="28%" stopColor="#d4d4d8" />
            <stop offset="52%" stopColor="#52525b" />
            <stop offset="75%" stopColor="#e4e4e7" />
            <stop offset="100%" stopColor="#27272a" />
          </linearGradient>
        </defs>
        {shape === "sphere" && <circle cx="50" cy="50" r="36" fill={`url(#chrome-${shape})`} />}
        {shape === "torus" && (
          <circle cx="50" cy="50" r="28" fill="none" stroke={`url(#chrome-${shape})`} strokeWidth="16" />
        )}
        {shape === "prism" && <polygon points="50,8 88,50 50,92 12,50" fill={`url(#chrome-${shape})`} />}
        {shape === "cube" && <rect x="18" y="18" width="64" height="64" rx="14" fill={`url(#chrome-${shape})`} />}
        {shape === "pill" && <rect x="14" y="28" width="72" height="44" rx="22" fill={`url(#chrome-${shape})`} />}
      </svg>
    </div>
  );
}

const BENTO_SERVICES = [
  {
    title: "Sign-to-Text Studio",
    description: "Point your camera and see your hand signs turn into clear, readable sentences in real time.",
    to: "/hastivo/sign-to-text",
    shape: "sphere",
    span: "col-span-12 lg:col-span-4 lg:row-span-2",
    layout: "tall",
  },
  {
    title: "Speech & Text to Sign",
    description: "Type or speak naturally and watch an expressive 3D signer perform every word.",
    to: "/hastivo/text-to-sign",
    shape: "torus",
    span: "col-span-12 lg:col-span-8",
    layout: "wide",
  },
  {
    title: "Live Two-Way Conversation",
    description: "Talk and sign together in the same room without waiting or switching apps.",
    to: "/hastivo/conversation",
    shape: "prism",
    span: "col-span-12 md:col-span-6 lg:col-span-4",
    layout: "compact",
  },
  {
    title: "Sign Vocabulary Explorer",
    description: "Browse everyday Indian Sign Language words, phrases, and regional variations.",
    to: "/hastivo/explorer",
    shape: "cube",
    span: "col-span-12 md:col-span-6 lg:col-span-4",
    layout: "compact",
  },
  {
    title: "Guest & Quick Access",
    description: "Try Hastivo right away without creating an account, or jump into your studio.",
    to: "/guest/dashboard",
    shape: "pill",
    span: "col-span-12 lg:col-span-8",
    layout: "wide",
  },
  {
    title: "ISL Learning Studio",
    description: "Practice everyday signs with guided lessons and instant feedback.",
    to: "/hastivo/learn/isl",
    shape: "sphere",
    span: "col-span-12 md:col-span-6 lg:col-span-4",
    layout: "compact",
  },
  {
    title: "Hastivo AI Assistant",
    description: "Ask questions, get sign explanations, and practice conversations anytime.",
    to: "/hastivo/ai-chat",
    shape: "prism",
    span: "col-span-12 md:col-span-6 lg:col-span-6",
    layout: "wide",
  },
  {
    title: "Translation History",
    description: "Review your past translations and saved sign phrases in one place.",
    to: "/hastivo/history",
    shape: "cube",
    span: "col-span-12 lg:col-span-6",
    layout: "wide",
  },
];

export default function GetStartedPlaceholder() {
  const { session } = useSession();
  const { user: firebaseUser } = useFirebaseSession();
  const [signOutError, setSignOutError] = useState("");
  const navigate = useNavigate();
  const email = session?.user?.email || firebaseUser?.email;
  const signedIn = Boolean(session || firebaseUser);

  useEffect(() => {
    if (!signedIn) return;
    try {
      if (localStorage.getItem("hastivo-get-started-seen") === "1") {
        navigate({ to: "/hastivo/dashboard", replace: true });
      } else {
        localStorage.setItem("hastivo-get-started-seen", "1");
      }
    } catch {}
  }, [signedIn, navigate]);

  const handleSignOut = async () => {
    setSignOutError("");
    try {
      await Promise.allSettled([signOut(), signOutFirebase()]);
      navigate({ to: "/" });
    } catch (err) {
      setSignOutError(friendlyError(err));
    }
  };

  return (
    <main className="min-h-[100svh] w-full px-4 py-6 sm:px-8 md:py-10">
      <div className="w-full">
        {signOutError && (
          <p className="mb-4 text-sm text-coral" role="alert">
            {signOutError}
          </p>
        )}

        {/* Full-Width Translucent Panel — Asymmetric 5-Card Service Bento */}
        <section
          aria-label="Hastivo Services"
          className="w-full rounded-[2rem] border border-white/10 bg-transparent p-6 text-white backdrop-blur-xl sm:p-10"
        >
          {/* Top Navigation Bar & Title inside Bento */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to home</span>
            </Link>
            <div className="text-center">
              <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                How Hastivo Helps
              </h1>
              <p className="mt-1 text-xs text-zinc-400">
                Sign language tools built for everyday conversations.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <BrandMark size={24} />
              {signedIn ? (
                <div className="flex items-center gap-3 text-xs text-zinc-300">
                  <span>{email || "Signed in"}</span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-full border border-white/15 px-3 py-1 text-white hover:bg-white/10"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4">
            {BENTO_SERVICES.map((service, i) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className={service.span}
              >
                <Link
                  to={service.to}
                  className={`group flex h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/[0.06] ${
                    service.layout === "tall"
                      ? "flex-col justify-between gap-8"
                      : "flex-row items-center justify-between gap-6"
                  }`}
                >
                  {service.layout === "tall" ? (
                    <>
                      <div className="flex items-start justify-between">
                        <ChromeObject3D shape={service.shape} />
                        <ArrowRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                      </div>
                      <div>
                        <h2 className="font-display text-xl font-semibold text-white">
                          {service.title}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                          {service.description}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <h2 className="font-display text-xl font-semibold text-white">
                          {service.title}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                          {service.description}
                        </p>
                      </div>
                      <ChromeObject3D shape={service.shape} />
                    </>
                  )}
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
