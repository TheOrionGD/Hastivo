import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, MessageSquare, Send, CheckCircle2, Globe, Clock } from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton, GlassInput } from "@/components/glass/GlassControls";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { useLanguage } from "@/hooks/useLanguage";

export default function ContactUsPage() {
  const { translate, meta } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSent(true);
    }, 1200);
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
            Contact Us
          </span>
        </div>
        <ThemeSwitch />
      </header>

      <main className="flex-1 w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-blue/10 text-blue border border-blue/20">
            <Mail className="w-3.5 h-3.5" />
            <span>Direct Communication Line</span>
          </div>
          <AnimatedHeading
            as="h1"
            className="font-display text-4xl sm:text-5xl font-medium tracking-tight"
          >
            Get in touch with Hastivo
          </AnimatedHeading>
          <p className="text-text-2 text-base">
            Reach our research lab, enterprise partnership desk, or community outreach liaisons.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Contact Details */}
          <div className="space-y-6">
            <GlassCard className="p-6 space-y-4">
              <h2 className="font-heading text-xl font-bold text-foreground">
                Outreach Headquarters
              </h2>
              <div className="space-y-4 text-sm text-text-2">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-coral shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-foreground block">
                      Hastivo Assistive Technologies
                    </span>
                    <span>Technology Innovation Hub, IIIT Hyderabad Campus</span>
                    <br />
                    <span>Gachibowli, Hyderabad, Telangana 500032, India</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-coral shrink-0" />
                  <span>contact@hastivo.org / support@hastivo.org</span>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-coral shrink-0" />
                  <span>+91 (040) 6653-1000</span>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-coral shrink-0" />
                  <span>Monday – Friday: 09:00 – 18:00 IST</span>
                </div>
              </div>
            </GlassCard>

            <GlassCard borderBeam={true} className="p-6 space-y-3 bg-surface/50">
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                <Globe className="w-4 h-4" />
                <span>GLOBAL RESEARCH CONSORTIUM</span>
              </div>
              <h3 className="font-heading text-base font-bold text-foreground">
                Academic & Clinical Collaborations
              </h3>
              <p className="text-xs text-text-2 leading-relaxed">
                We partner with university accessibility labs, special education schools, and
                hospital networks. For research access, request institutional credentials.
              </p>
              <Link to="/research/corpus">
                <span className="text-xs text-coral font-semibold hover:underline">
                  Explore ISL Corpus Documentation &rarr;
                </span>
              </Link>
            </GlassCard>
          </div>

          {/* Contact Form */}
          <GlassCard className="p-6 sm:p-8 space-y-6">
            {sent ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-2xl font-bold text-foreground">
                  Message Dispatched
                </h3>
                <p className="text-sm text-text-2">
                  We have received your note and will reply to{" "}
                  <span className="font-semibold text-foreground">{email}</span> shortly.
                </p>
                <GlassButton variant="secondary" onClick={() => setSent(false)} className="mt-4">
                  Send Another Message
                </GlassButton>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-heading text-xl font-bold text-foreground">
                  Send us a message
                </h3>
                <div>
                  <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1 font-mono">
                    Your Name
                  </label>
                  <GlassInput
                    placeholder="e.g. Ananya Rao"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1 font-mono">
                    Email Address
                  </label>
                  <GlassInput
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1 font-mono">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="How can we help you?"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-2xl border border-border/80 bg-surface/60 p-4 text-sm text-foreground placeholder:text-text-3 focus:outline-none focus:ring-2 focus:ring-coral/40"
                  />
                </div>

                <GlassButton
                  type="submit"
                  variant="primary"
                  magnetic={true}
                  disabled={submitting}
                  className="w-full justify-center bg-coral text-charcoal font-semibold py-3"
                >
                  <Send className="w-4 h-4 mr-2" />
                  <span>{submitting ? "Sending…" : "Send Message"}</span>
                </GlassButton>
              </form>
            )}
          </GlassCard>
        </div>
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Hastivo Assistive Communication &copy; 2026.
      </footer>
    </div>
  );
}
