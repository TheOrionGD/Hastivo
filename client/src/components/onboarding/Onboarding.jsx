import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Moon, Sun, Check, Globe, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/common/BrandMark";
import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";
import { useTheme } from "@/context/ThemeContext";
import { onboardingChapters, nextChapter } from "./onboardingContent";
import { PendulumScene3D } from "./PendulumScene3D";
import { SUPPORTED_LANGUAGES, getStoredLanguage, setStoredLanguage } from "@/lib/multilingual";

const accents = { coral: "text-coral", blue: "text-blue", yellow: "text-yellow" };
const progressColors = { coral: "bg-coral", blue: "bg-blue", yellow: "bg-yellow" };
const CHAPTER_IMAGES = [
  "/assets/showcase-ai/avatar-kinematics.png",
  "/assets/showcase-ai/bilateral-conversation.png",
  "/assets/showcase-ai/dialect-matrix.png",
  "/assets/showcase-ai/avatar-kinematics.png",
  "/assets/showcase-ai/prosodic-voice.png",
  "/assets/hero-editorial.jpg",
  "/assets/hastivo-icon.png",
  "/assets/hastivo-icon.jpg",
];

function ChapterArtwork({ motif, accent, selectedLanguage, onSelectLanguage }) {
  if (motif === "language_selection") {
    return (
      <div className="w-full max-w-3xl space-y-2 z-10">
        <div className="flex items-center justify-center gap-2 mb-3 px-1">
          <Globe className="w-4 h-4 text-charcoal" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Available Languages & Scripts
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = selectedLanguage === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => onSelectLanguage(lang.code)}
                className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  isSelected
                    ? "bg-blue/15 border-blue text-foreground font-semibold shadow-sm"
                    : "bg-surface/50 border-border/70 text-text-2 hover:bg-surface hover:text-foreground"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{lang.nativeName}</span>
                    <span className="text-xs text-text-3">({lang.name})</span>
                  </div>
                  <span className="text-[11px] text-text-3 block mt-0.5">
                    {lang.greeting} • {lang.script} script
                  </span>
                </div>
                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-blue text-charcoal flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={`onboarding-art ${accents[accent]}`} aria-hidden="true">
      {motif === "connection" && (
        <div className="onboarding-equation">
          You <span>↔</span> Me
        </div>
      )}
      {motif === "words" && (
        <div className="onboarding-equation">
          Hello<span className="text-foreground">.</span>
        </div>
      )}
      {motif === "meaning" && (
        <div className="onboarding-equation">
          movement <span>→</span> meaning
        </div>
      )}
      {motif === "conversation" && (
        <div className="onboarding-equation">
          Speak <span>↔</span> Sign
        </div>
      )}
      {motif === "expression" && <div className="onboarding-equation">Hands / Face / Space</div>}
      {motif === "accessibility" && (
        <div className="onboarding-equation">
          For you. <span>For everyone.</span>
        </div>
      )}
      {motif === "welcome" && (
        <div className="onboarding-equation">
          Hastivo<span className="text-foreground">.</span>
        </div>
      )}
    </div>
  );
}

/** Eight user-paced editorial chapters including stage 8 Multilingual Selection */
export function Onboarding({ onDone }) {
  const [index, setIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState(() => getStoredLanguage());
  const [showCustomise, setShowCustomise] = useState(false);
  const [customisations, setCustomisations] = useState(() => {
    try {
      const saved = localStorage.getItem("hastivo-onboarding-customisation");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [angle, setAngle] = useState(-0.35);
  const angleRef = useRef(-0.35);
  const velocityRef = useRef(0.018);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const dialog = useRef(null);
  const heading = useRef(null);
  const { theme, toggle } = useTheme();
  const current = onboardingChapters[index];
  const activeCustom = {
    ...current.customisationDefaults,
    ...(customisations[index] || {}),
  };

  function updateCustom(patch) {
    setCustomisations((prev) => {
      const next = {
        ...prev,
        [index]: { ...(prev[index] || current.customisationDefaults), ...patch },
      };
      try {
        localStorage.setItem("hastivo-onboarding-customisation", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  useEffect(() => {
    let rafId;
    const gravity = 0.0022;
    const damping = 0.992;

    function tick() {
      if (!draggingRef.current) {
        // Gentle automatic pendulum swing
        const accel = -gravity * Math.sin(angleRef.current);
        velocityRef.current = (velocityRef.current + accel) * damping;
        // Keep a subtle minimum swing so the wipe stays alive
        if (Math.abs(velocityRef.current) < 0.002 && Math.abs(angleRef.current) < 0.05) {
          velocityRef.current += angleRef.current >= 0 ? 0.004 : -0.004;
        }
        angleRef.current += velocityRef.current;
        setAngle(angleRef.current);
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  function handlePendulumPointerDown(e) {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function handlePendulumPointerMove(e) {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    const nextAngle = angleRef.current + dx * 0.008;
    velocityRef.current = dx * 0.0025;
    angleRef.current = nextAngle;
    setAngle(nextAngle);
  }

  function handlePendulumPointerUp() {
    draggingRef.current = false;
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const footer = document.querySelector(".site-footer");
    const wasInert = footer?.inert;
    if (footer) footer.inert = true;
    return () => {
      document.body.style.overflow = previousOverflow;
      if (footer) footer.inert = wasInert ?? false;
    };
  }, []);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    dialog.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [index]);

  function handleLanguageSelect(code) {
    setSelectedLanguage(code);
    setStoredLanguage(code);
  }

  useEffect(() => {
    function onWindowKeyDown(event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        const next = nextChapter(index);
        if (next === null) {
          setStoredLanguage(selectedLanguage);
          onDone();
        } else {
          setIndex(next);
        }
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((value) => Math.max(0, value - 1));
      }
    }
    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [index, selectedLanguage, onDone]);

  function handleKeys(event) {
    if (event.key !== "Tab") return;
    const controls = dialog.current?.querySelectorAll(
      'button:not([disabled]), [href], [tabindex="0"]',
    );
    if (!controls?.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (
      event.shiftKey &&
      (document.activeElement === first || document.activeElement === heading.current)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <section
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-heading"
      aria-describedby="onboarding-description"
      onKeyDown={handleKeys}
      className="onboarding-shell"
      data-onboarding-step={index + 1}
    >
      <header className="onboarding-header py-2 px-4 min-h-0">
        <div className="flex items-center gap-2">
          <BrandMark size={22} />
          <span className="font-display text-base font-medium">Hastivo</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={toggle}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title="Change theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" className="h-8 text-xs text-text-2 px-2.5" onClick={onDone}>
            Skip introduction <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>

      <div
        className="relative w-full flex-1 flex items-center overflow-hidden"
        style={{ overflow: "hidden", width: "100%" }}
      >
        {/* Real 3D Pendulum & Wipe Line (hidden on Section 8) */}
        {index !== 7 && (
          <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
            <div className="w-full h-full pointer-events-auto">
              <PendulumScene3D
                objectType={current.objectType}
                angle={angle}
                finish={activeCustom.finish}
                color={activeCustom.color}
                scale={activeCustom.scale}
                spin={activeCustom.spin}
                imageUrl={CHAPTER_IMAGES[index % CHAPTER_IMAGES.length]}
                onPointerDown={handlePendulumPointerDown}
                onPointerMove={handlePendulumPointerMove}
                onPointerUp={handlePendulumPointerUp}
              />
            </div>
          </div>
        )}

        {/* Horizontal Journey Track */}
        <div
          className="relative z-10 flex w-full h-full transition-transform duration-500 ease-out pointer-events-none"
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            transform: `translateX(-${index * 100}%)`,
          }}
        >
          {onboardingChapters.map((chapter, chapterIdx) => {
            const topX = 50;
            const tanVal = Math.abs(Math.cos(angle)) < 0.05 ? Math.sign(Math.sin(angle)) * 20 : Math.tan(angle);
            const bottomX = Math.max(-200, Math.min(300, 50 + tanVal * 60));
            return (
              <div
                key={chapter.note}
                className="relative shrink-0 w-full h-full overflow-hidden"
                style={{ flex: "0 0 100%", width: "100%", minWidth: "100%", height: "100%" }}
                aria-hidden={chapterIdx !== index}
              >
                {/* Layer 1 (Left of line): Brand Answer — full-bleed accent background */}
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
                  style={{ backgroundColor: chapter.palette.primary, color: "#111113" }}
                >
                  <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] opacity-80">
                    {chapter.note} · {chapter.chapter}
                  </p>
                  <h2
                    className={`max-w-4xl text-4xl sm:text-6xl md:text-7xl font-black uppercase leading-[0.95] ${chapter.typography || "font-display"}`}
                  >
                    {chapter.answer}
                  </h2>
                  <p className="mt-6 max-w-xl text-sm sm:text-base font-medium opacity-85">
                    {chapter.body}
                  </p>
                  {chapter.motif === "language_selection" && (
                    <div className="mt-6 pointer-events-auto">
                      <ChapterArtwork
                        motif={chapter.motif}
                        accent={chapter.accent}
                        selectedLanguage={selectedLanguage}
                        onSelectLanguage={handleLanguageSelect}
                      />
                    </div>
                  )}
                </div>

                {/* Layer 2 (Right of line): Visitor Question — dark background, diagonally clipped by the pendulum line (omitted on Section 8) */}
                {chapterIdx !== 7 && (
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center bg-[#111113]"
                    style={{
                      clipPath: `polygon(${topX}% 0%, 100% 0%, 100% 100%, ${bottomX}% 100%)`,
                    }}
                  >
                    <p
                      className="mb-4 text-xs font-semibold uppercase tracking-[0.2em]"
                      style={{ color: chapter.palette.primary }}
                    >
                      {chapter.note} · {chapter.chapter}
                    </p>
                    <AnimatedHeading
                      as="h1"
                      ref={chapterIdx === index ? heading : undefined}
                      id={chapterIdx === index ? "onboarding-heading" : undefined}
                      tabIndex={chapterIdx === index ? -1 : undefined}
                      className={`max-w-4xl text-4xl sm:text-6xl md:text-7xl font-black uppercase leading-[0.95] ${chapter.typography || "font-display"}`}
                      style={{ color: chapter.palette.primary }}
                    >
                      {chapter.question}
                    </AnimatedHeading>
                    <p
                      id={chapterIdx === index ? "onboarding-description" : undefined}
                      className="mt-6 max-w-xl text-sm sm:text-base text-white/70"
                    >
                      {chapter.title.join(" ")}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </section>
  );
}
