import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  HelpCircle,
  ChevronDown,
  Sparkles,
  Camera,
  Layers,
  Shield,
  UserCheck,
  Search,
} from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { SoftBlurIn, Badge } from "@/components/ui/smoothui";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassInput } from "@/components/glass/GlassControls";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { useLanguage } from "@/hooks/useLanguage";

const FAQ_SECTIONS = [
  {
    category: "General & Platform",
    icon: Sparkles,
    items: [
      {
        q: "What is Hastivo and who is it designed for?",
        a: "Hastivo is an assistive Indian Sign Language (ISL) communication platform engineered for the deaf and hard-of-hearing community, healthcare professionals, educators, and enterprise teams seeking real-time bidirectional translation between spoken/written language and ISL.",
      },
      {
        q: "Do I need special hardware or sensors to use Hastivo?",
        a: "No special hardware is required. Hastivo operates using any standard web camera or mobile camera via client-side computer vision models running directly in your browser.",
      },
    ],
  },
  {
    category: "Indian Sign Language & Models",
    icon: Layers,
    items: [
      {
        q: "Which sign language standard is used?",
        a: "Hastivo specifically translates Indian Sign Language (ISL) conforming to the linguistic corpus and standardized grammar established by the Indian Sign Language Research and Training Centre (ISLRTC).",
      },
      {
        q: "How accurate is the 3D Avatar synthesis?",
        a: "Our avatar utilizes high-fidelity skeletal kinematics, facial morphtargets, and verified fingerspelling rigs to ensure natural, anatomically accurate expression.",
      },
    ],
  },
  {
    category: "Security & Account Recovery",
    icon: Shield,
    items: [
      {
        q: "How does 2-Way Account Verification work?",
        a: "Hastivo allows you to verify your identity using either a 6-digit email confirmation code (dispatched directly to your inbox) or a 6-character personal Security Key configured during registration or account upgrade.",
      },
      {
        q: "Are my camera video frames uploaded to your servers?",
        a: "No. Video frames are processed in volatile memory inside your local browser to extract skeletal landmarks. Raw video footage is never stored, recorded, or sent to cloud servers.",
      },
    ],
  },
];

export default function HelpFaqPage() {
  const [openItems, setOpenItems] = useState({});
  const [searchQuery, setSearchQuery] = useState("");

  const toggleItem = (key) => {
    setOpenItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-[100svh] bg-background text-foreground flex flex-col justify-between selection:bg-coral selection:text-charcoal">
      <header className="vision-ornament mx-auto w-full max-w-6xl px-5 py-3 sm:px-8 flex items-center justify-between mb-4 sticky top-0 bg-background/85 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3">
            <BrandMark size={28} />
            <span className="font-display text-lg font-medium tracking-tight">Hastivo</span>
          </Link>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono border border-coral/40 text-coral rounded-full bg-coral/5">
            Help & FAQ
          </span>
        </div>
        <ThemeSwitch />
      </header>

      <main className="flex-1 w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16 space-y-10">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-coral/10 text-coral border border-coral/20">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Frequently Asked Questions</span>
          </div>
          <AnimatedHeading
            as="h1"
            className="font-display text-4xl sm:text-5xl font-medium tracking-tight"
          >
            Frequently Asked Questions
          </AnimatedHeading>
          <p className="text-text-2 text-base max-w-xl mx-auto">
            Everything you need to know about Indian Sign Language synthesis, camera kinematics, and
            account options.
          </p>

          <div className="max-w-md mx-auto pt-2">
            <GlassInput
              placeholder="Search questions or keywords…"
              icon={Search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-8">
          {FAQ_SECTIONS.map((section, sIdx) => {
            const SectionIcon = section.icon;
            const items = section.items.filter(
              (i) =>
                i.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
                i.a.toLowerCase().includes(searchQuery.toLowerCase()),
            );

            if (items.length === 0) return null;

            return (
              <div key={sIdx} className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-text-2 uppercase tracking-wider font-mono">
                  <SectionIcon className="w-4 h-4 text-coral" />
                  <span>{section.category}</span>
                </div>

                <div className="space-y-3">
                  {items.map((item, iIdx) => {
                    const key = `${sIdx}-${iIdx}`;
                    const isOpen = Boolean(openItems[key]);
                    return (
                      <GlassCard key={iIdx} className="overflow-hidden transition-all duration-200">
                        <button
                          type="button"
                          onClick={() => toggleItem(key)}
                          className="w-full p-5 text-left flex items-center justify-between gap-4 font-heading font-semibold text-foreground text-base sm:text-lg focus:outline-none"
                        >
                          <span>{item.q}</span>
                          <ChevronDown
                            className={`w-5 h-5 text-text-2 transition-transform duration-200 shrink-0 ${
                              isOpen ? "rotate-180 text-coral" : ""
                            }`}
                          />
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="px-5 pb-5 text-sm sm:text-base text-text-2 leading-relaxed border-t border-border/40 pt-3"
                            >
                              {item.a}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </GlassCard>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Still have questions?{" "}
        <Link to="/contact" className="text-coral hover:underline">
          Contact our support team &rarr;
        </Link>
      </footer>
    </div>
  );
}
