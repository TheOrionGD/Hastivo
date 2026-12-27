import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  LifeBuoy,
  MessageCircle,
  BookOpen,
  FileQuestion,
  Headphones,
  Search,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Zap,
  Mail,
  CheckCircle,
} from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton, GlassInput } from "@/components/glass/GlassControls";
import { useLanguage } from "@/hooks/useLanguage";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";

const SUPPORT_CATEGORIES = [
  {
    title: "Getting Started & Tutorials",
    desc: "Understand ISL translation modes, 3D avatar gestures, and spatial detection setup.",
    icon: BookOpen,
    link: "/help-faq",
    action: "Browse Guides",
  },
  {
    title: "Account & 2-Way Security",
    desc: "Learn about email OTP, 6-character security keys, profile upgrades, and session recovery.",
    icon: ShieldCheck,
    link: "/security",
    action: "View Security",
  },
  {
    title: "Report an Issue or Bug",
    desc: "Encountered a gesture detection glitch or translation mismatch? File a detailed bug report.",
    icon: Zap,
    link: "/report-bug",
    action: "Submit Report",
  },
  {
    title: "Contact Engineering Support",
    desc: "Reach out to our assistive tech engineers directly via email or scheduled consultation.",
    icon: Headphones,
    link: "/contact",
    action: "Contact Us",
  },
];

export default function SupportCenterPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCategories = SUPPORT_CATEGORIES.filter(
    (cat) =>
      cat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.desc.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-[100svh] bg-background text-foreground flex flex-col justify-between selection:bg-coral selection:text-charcoal">
      <header className="vision-ornament mx-auto w-full max-w-6xl px-5 py-3 sm:px-8 flex items-center justify-between mb-4 sticky top-0 bg-background/85 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3">
            <BrandMark size={28} />
            <span className="font-display text-lg font-medium tracking-tight">Hastivo</span>
          </Link>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono border border-coral/40 text-coral rounded-full bg-coral/5">
            Support Center
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/help-faq" className="text-xs font-mono text-text-2 hover:text-foreground">
            Help & FAQ
          </Link>
          <ThemeSwitch />
        </div>
      </header>

      <main className="flex-1 w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-blue/10 text-blue border border-blue/20">
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>24/7 Assistive Care & Documentation</span>
          </div>
          <AnimatedHeading
            as="h1"
            className="font-display text-4xl sm:text-5xl font-medium tracking-tight"
          >
            How can we assist you today?
          </AnimatedHeading>
          <p className="text-text-2 text-base">
            Find immediate answers to common spatial questions, camera troubleshooting, or contact
            our team.
          </p>

          <div className="pt-2 max-w-lg mx-auto">
            <GlassInput
              placeholder="Search help articles, topics, or error codes…"
              icon={Search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCategories.map((item, idx) => {
            const Icon = item.icon;
            return (
              <GlassCard
                key={idx}
                hoverTilt={true}
                glowHover={true}
                className="p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="p-3 w-fit rounded-2xl bg-coral/10 text-coral">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-foreground">{item.title}</h3>
                  <p className="text-sm text-text-2 leading-relaxed">{item.desc}</p>
                </div>
                <Link to={item.link}>
                  <GlassButton
                    variant="secondary"
                    magnetic={true}
                    className="w-full justify-between"
                  >
                    <span>{item.action}</span>
                    <ArrowRight className="w-4 h-4" />
                  </GlassButton>
                </Link>
              </GlassCard>
            );
          })}
        </div>

        {/* Live Support Ping Banner */}
        <GlassCard
          borderBeam={true}
          className="p-8 bg-surface/40 flex flex-col sm:flex-row items-center justify-between gap-6"
        >
          <div className="space-y-2 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>SUPPORT CLUSTER OPERATIONAL</span>
            </div>
            <h3 className="font-heading text-xl font-bold text-foreground">
              Need direct human consultation?
            </h3>
            <p className="text-sm text-text-2">
              Our sign language specialists and accessibility developers respond within 24 hours.
            </p>
          </div>
          <Link to="/contact">
            <GlassButton
              variant="primary"
              magnetic={true}
              className="shrink-0 bg-coral text-charcoal font-semibold"
            >
              <Mail className="w-4 h-4 mr-2" />
              <span>Open Support Ticket</span>
            </GlassButton>
          </Link>
        </GlassCard>
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Hastivo Assistive ISL Platform &copy; 2026. All rights reserved.
      </footer>
    </div>
  );
}
