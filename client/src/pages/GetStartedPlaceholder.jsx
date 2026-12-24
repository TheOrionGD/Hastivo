import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { useSession } from "@/hooks/useSession";
import { useFirebaseSession } from "@/hooks/useFirebaseSession";
import { friendlyError, signOut, signOutFirebase } from "@/services/auth/authService";
import { motion } from "framer-motion";
import { useLanguage } from "@/hooks/useLanguage";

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

const MODULE_SECTIONS = [
  {
    heading: "Core Translation & Hastivo Studios",
    items: [
      { title: "Hastivo Dashboard", description: "Your central command hub for translations, studios, and quick actions.", to: "/hastivo/dashboard", shape: "sphere", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Text-to-Sign Studio", description: "Type or speak naturally and watch an expressive 3D signer perform every word.", to: "/hastivo/text-to-sign", shape: "torus", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Sign-to-Text Studio", description: "Point your camera and see your hand signs turn into clear, readable sentences in real time.", to: "/hastivo/sign-to-text", shape: "prism", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Live Two-Way Conversation", description: "Talk and sign together in the same room without waiting or switching apps.", to: "/hastivo/conversation", shape: "cube", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Spatial Companion", description: "Floating always-on-top sign companion for seamless multitasking.", to: "/hastivo/companion", shape: "pill", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Video Studio", description: "Record, review, and annotate sign language video clips.", to: "/hastivo/video-studio", shape: "sphere", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Hastivo AI", description: "Ask questions, get sign explanations, and practice conversations anytime.", to: "/hastivo/ai", shape: "torus", span: "col-span-12 lg:col-span-12" },
    ],
  },
  {
    heading: "Learning & ISL Exploration",
    items: [
      { title: "ISL Learning Studio", description: "Practice everyday signs with guided lessons, dataset MP4s, and camera feedback.", to: "/hastivo/learn-isl", shape: "sphere", span: "col-span-12 md:col-span-6 lg:col-span-6" },
      { title: "ISL Explorer", description: "Browse 1,000+ Indian Sign Language words with MP4 video demonstrations.", to: "/hastivo/explorer", shape: "cube", span: "col-span-12 md:col-span-6 lg:col-span-6" },
      { title: "Language Journey", description: "Track your vocabulary mastery, daily practice heatmap, and learning goals.", to: "/hastivo/language-journey", shape: "prism", span: "col-span-12 md:col-span-6 lg:col-span-6" },
      { title: "XP & Milestones", description: "View your earned XP, streaks, and learning achievements.", to: "/hastivo/xp", shape: "pill", span: "col-span-12 md:col-span-6 lg:col-span-6" },
    ],
  },
  {
    heading: "Community & Collaboration",
    items: [
      { title: "Community & Collaboration", description: "Share moderated posts, follow broadcast channels, and collaborate in groups.", to: "/hastivo/community", shape: "torus", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Community Hub", description: "Explore trending discussions and peer-shared sign insights.", to: "/hastivo/community-hub", shape: "sphere", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Community Activity", description: "Monitor your recent posts, likes, and community interactions.", to: "/hastivo/activity", shape: "cube", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Group Invitations", description: "Review and respond to private interest group invitations.", to: "/hastivo/group-invitation", shape: "pill", span: "col-span-12 md:col-span-6 lg:col-span-6" },
      { title: "Peer Reviews", description: "Collaborate on sign accuracy reviews and technical feedback.", to: "/hastivo/reviews", shape: "prism", span: "col-span-12 md:col-span-6 lg:col-span-6" },
    ],
  },
  {
    heading: "User Account, History & Settings",
    items: [
      { title: "Profile", description: "Manage your personal details, accessibility preferences, and account.", to: "/hastivo/profile", shape: "sphere", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Translation History", description: "Review your past translations and sign sessions in one place.", to: "/hastivo/history", shape: "cube", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Saved Signs", description: "Access your bookmarked signs and favorite phrases quickly.", to: "/hastivo/saved", shape: "torus", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Notifications", description: "Stay updated on group invites, replies, and system alerts.", to: "/hastivo/notifications", shape: "pill", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Settings", description: "Customize camera, avatar, language, and interface preferences.", to: "/hastivo/settings", shape: "prism", span: "col-span-12 md:col-span-6 lg:col-span-4" },
      { title: "Privacy & Safety", description: "Control data sharing, visibility, and moderation safeguards.", to: "/hastivo/privacy", shape: "sphere", span: "col-span-12 md:col-span-6 lg:col-span-4" },
    ],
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

          <div className="space-y-12">
            {MODULE_SECTIONS.map((section) => (
              <div key={section.heading} className="space-y-4">
                <h2 className="font-display text-lg font-semibold tracking-tight text-zinc-200">
                  {section.heading}
                </h2>
                <div className="grid grid-cols-12 gap-4">
                  {section.items.map((service, i) => (
                    <motion.div
                      key={service.to}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: i * 0.04 }}
                      className={service.span}
                    >
                      <Link
                        to={service.to}
                        className="group flex h-full flex-row items-center justify-between gap-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/[0.06]"
                      >
                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-semibold text-white">
                            {service.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                            {service.description}
                          </p>
                        </div>
                        <ChromeObject3D shape={service.shape} />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
