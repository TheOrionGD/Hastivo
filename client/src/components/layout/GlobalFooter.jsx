import React from "react";
import { Link } from "@tanstack/react-router";
import { ScrambleHover } from "@/components/ui/smoothui";
import { footerConfig as cfg } from "./footerConfig";
import { useLanguage } from "@/hooks/useLanguage";

export function GlobalFooter() {
  const { translate } = useLanguage();
  return (
    <footer
      aria-label="Hastivo Footer"
      className="relative mt-20 overflow-hidden border-t border-white/15 bg-surface/45 dark:bg-black/25 backdrop-blur-2xl text-foreground rounded-t-[2rem]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-6 pt-16 pb-6 md:px-10">
        {/* Minimalist Navigation Columns with Thin Hairline Dividers */}
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {cfg.sections?.map((section) => (
            <div key={section.title}>
              <h3 className="border-b border-white/15 pb-3 mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-text-3">
                {section.title}
              </h3>
              <ul className="space-y-2.5">
                {(section.links || section.tiles)?.map((item) => (
                  <li key={item.to + item.label}>
                    <Link
                      to={item.to}
                      className="text-sm text-text-2 transition-colors hover:text-foreground"
                    >
                      <ScrambleHover>{item.label}</ScrambleHover>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Support & Status Column */}
          <div>
            <h3 className="border-b border-white/15 pb-3 mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-text-3">
              {translate("footer.supportAndStatus")}
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/help-faq" className="text-sm text-text-2 transition-colors hover:text-foreground">
                  <ScrambleHover>{translate("footer.helpFaq")}</ScrambleHover>
                </Link>
              </li>
              <li>
                <Link to="/system-status" className="text-sm text-text-2 transition-colors hover:text-foreground">
                  <ScrambleHover>{translate("footer.systemStatus")}</ScrambleHover>
                </Link>
              </li>
              <li>
                <Link to="/release-notes" className="text-sm text-text-2 transition-colors hover:text-foreground">
                  <ScrambleHover>{translate("footer.releaseNotes")}</ScrambleHover>
                </Link>
              </li>
              <li>
                <Link to="/feedback" className="text-sm text-text-2 transition-colors hover:text-foreground">
                  <ScrambleHover>{translate("footer.shareFeedback")}</ScrambleHover>
                </Link>
              </li>
            </ul>
            <div className="mt-6">
              <Link
                to="/hastivo/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-foreground transition-colors hover:bg-white/10"
              >
                {translate("footer.openStudio")}
              </Link>
            </div>
          </div>
        </div>

        {/* Copyright Row */}
        <div className="mt-14 flex flex-wrap items-center gap-6 text-xs text-text-3">
          <span>{translate("footer.copyright")}</span>
          <span>{translate("footer.engineeredWith")}</span>
        </div>
      </div>

      {/* Massive Cropped Brand Wordmark (Upper Half) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden h-[11vw] px-4 pt-2 leading-[0.78]"
      >
        <div className="font-display text-[22vw] font-bold tracking-[-0.04em] lowercase bg-gradient-to-b from-white/75 via-blue/40 to-transparent bg-clip-text text-transparent text-center">
          hastivo
        </div>
      </div>
    </footer>
  );
}
