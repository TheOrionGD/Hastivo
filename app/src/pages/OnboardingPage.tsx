import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  Globe,
  Sparkles,
  MessageSquare,
  Video,
  Volume2,
  Shield,
  Layers,
  Compass,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { useTheme, SupportedLanguage, LANGUAGE_METADATA } from '../context/ThemeContext';
import {
  PerCharacterRise,
  PerWordCrossfade,
  ShineText,
  ScrambleHover,
  RevealText,
} from '../components/ui/smoothui';

interface OnboardingStepData {
  id: number;
  title: string;
  tagline: string;
  category: string;
  description: string;
  highlights: string[];
  features: { label: string; detail: string }[];
  illustrationTheme: {
    accent: string;
    badge: string;
    visualVariant: 'swiss-grid' | 'neural-flow' | 'camera-vision' | 'kinematics' | 'duplex-chat' | 'vault-security' | 'launch-pad' | 'pricing-matrix';
  };
}

const ONBOARDING_STORAGE_KEY = 'hastivo_onboarding_completed';

const FETCHED_ONBOARDING_CONTENT: OnboardingStepData[] = [
  {
    id: 1,
    title: 'Communication Has No Boundaries',
    tagline: 'Meet the Future of Human Connection',
    category: 'Welcome to Hastivo',
    description:
      'Imagine a world where sign language and spoken words understand each other instantly. Hastivo brings people together with instant, effortless communication that feels completely natural for everyone.',
    highlights: [
      'Bridges the gap between Deaf and hearing friends, families, and teams',
      'Zero complicated learning curve — designed for absolute simplicity',
      'Clean, comfortable visuals crafted to delight everyone from the very first second'
    ],
    features: [
      { label: 'For Everyone', detail: 'Created for genuine human connection without any barriers' },
      { label: 'Instant Clarity', detail: 'No complicated menus — just open, speak, sign, and connect' },
      { label: 'Beautifully Simple', detail: 'Comfortable to look at and intuitive to navigate anywhere' }
    ],
    illustrationTheme: {
      accent: 'var(--brand-coral, #FF6F61)',
      badge: 'PREVIEW 01 / OUR VISION',
      visualVariant: 'swiss-grid'
    }
  },
  {
    id: 2,
    title: 'Speak or Type. See Real Signs.',
    tagline: 'Your Words, Brought Instantly to Life',
    category: 'Express Yourself',
    description:
      'Say what is on your mind or type a quick note. Hastivo turns your everyday phrases into authentic sign language right before your eyes, conveying exact meaning with pure clarity.',
    highlights: [
      'Speak naturally like you always do — we take care of the rest',
      'Transforms sentences into genuine sign language expressions smoothly',
      'Helps everyone be heard, understood, and included anywhere you go'
    ],
    features: [
      { label: 'Effortless Voice', detail: 'Simply talk or type just as you do every single day' },
      { label: 'True Meaning', detail: 'Expresses your genuine ideas so signers feel right at home' },
      { label: 'Ready Everywhere', detail: 'Perfect for quick greetings, work chats, and classroom talks' }
    ],
    illustrationTheme: {
      accent: 'var(--brand-blue, #6FA3EF)',
      badge: 'PREVIEW 02 / WORDS TO SIGNS',
      visualVariant: 'neural-flow'
    }
  },
  {
    id: 3,
    title: 'Just Sign in Front of Your Camera',
    tagline: 'No Special Gadgets. No Wires.',
    category: 'Sign to Voice',
    description:
      'Use the everyday camera on your phone or computer. As you sign naturally, your gestures are instantly translated into clear text and spoken audio for everyone around you.',
    highlights: [
      'Works instantly with the standard camera on your phone or laptop',
      'No gloves, no wires, and zero expensive accessories required',
      'Speaks out loud so your conversation partner can easily listen'
    ],
    features: [
      { label: 'Use Any Device', detail: 'Your everyday phone, tablet, or laptop is all you will ever need' },
      { label: 'Free Hands', detail: 'Sign freely and naturally without holding awkward remotes' },
      { label: 'Instant Voice', detail: 'Reads your signs aloud in clear, friendly speech' }
    ],
    illustrationTheme: {
      accent: 'var(--brand-yellow, #FFC107)',
      badge: 'PREVIEW 03 / SIGN TO VOICE',
      visualVariant: 'camera-vision'
    }
  },
  {
    id: 4,
    title: 'Clear, Expressive Visuals',
    tagline: 'Every Gesture Full of Warmth & Meaning',
    category: 'Visual Experience',
    description:
      'Great conversations are full of emotion, smiles, and clarity. Hastivo delivers fluid, lifelike visual signs with adjustable speeds, making understanding feel second nature.',
    highlights: [
      'Fluid and lifelike motions that capture every nuance and emotion',
      'Slow down or speed up gestures anytime to learn or chat at your pace',
      'Clear, high-contrast visual display designed to be gentle on your eyes'
    ],
    features: [
      { label: 'Natural Flow', detail: 'Fluid gestures that move gracefully from one sign to the next' },
      { label: 'Your Pace', detail: 'Slow down gestures to learn easily, or speed up when chatting' },
      { label: 'Crystal Clear', detail: 'High-contrast visuals that stay easy to watch in any room' }
    ],
    illustrationTheme: {
      accent: 'var(--brand-coral, #FF6F61)',
      badge: 'PREVIEW 04 / VISUAL CLARITY',
      visualVariant: 'kinematics'
    }
  },
  {
    id: 5,
    title: 'Live, Back-and-Forth Conversations',
    tagline: 'True Two-Way Talk Without the Wait',
    category: 'Live Talk',
    description:
      'Have real, spontaneous conversations with friends, colleagues, and family. One person speaks, the other signs, and both experience an effortless conversation that flows naturally.',
    highlights: [
      'Speak and sign simultaneously without waiting for awkward pauses',
      'Live running notes so nobody ever loses track of the discussion',
      'Connect two devices instantly with a simple, shareable invite'
    ],
    features: [
      { label: 'Smooth Dialogue', detail: 'Enjoy natural back-and-forth rhythm just like talking over coffee' },
      { label: 'Running Notes', detail: 'Follow along easily with neat text logs of every phrase' },
      { label: 'One-Tap Pairing', detail: 'Jump into a shared conversation in seconds' }
    ],
    illustrationTheme: {
      accent: 'var(--brand-blue, #6FA3EF)',
      badge: 'PREVIEW 05 / LIVE CHAT',
      visualVariant: 'duplex-chat'
    }
  },
  {
    id: 6,
    title: 'Your Privacy Is Our Promise',
    tagline: 'Safe, Secure, and Exclusively Yours',
    category: 'Safety & Care',
    description:
      'Your private moments stay private. Hastivo processes camera movements right on your screen without recording your room, giving you complete peace of mind and control.',
    highlights: [
      'Your camera feed stays strictly on your device — never saved or uploaded',
      'Clear or save your conversation records whenever you want with one click',
      'Built with warmth, dignity, and deep respect for every individual'
    ],
    features: [
      { label: 'No Recording', detail: 'Your room and personal space are never recorded or stored' },
      { label: 'Total Control', detail: 'You decide what to keep and what to delete at any moment' },
      { label: 'Built on Trust', detail: 'Designed to protect your privacy and dignity every single day' }
    ],
    illustrationTheme: {
      accent: 'var(--brand-yellow, #FFC107)',
      badge: 'PREVIEW 06 / PRIVACY & TRUST',
      visualVariant: 'vault-security'
    }
  },
  {
    id: 7,
    title: 'Welcome to the New Era',
    tagline: 'Every Voice Heard. Every Sign Understood.',
    category: 'The Experience Begins',
    description:
      'The barrier is gone. Experience how simple, friendly, and empowering everyday communication can be across all your favorite languages and devices.',
    highlights: [
      'Ready to use across your smartphone, tablet, or desktop right now',
      'Switch freely between 7 languages including Hindi, Tamil, Telugu, and Urdu',
      'Step straight into the future of seamless human communication'
    ],
    features: [
      { label: 'Instant Access', detail: 'Jump straight into the workspace with zero delays or obstacles' },
      { label: '7 Languages', detail: 'Enjoy natural translation in the languages you love most' },
      { label: 'Ready to Shine', detail: 'Start connecting with people in ways never possible before' }
    ],
    illustrationTheme: {
      accent: 'var(--brand-coral, #FF6F61)',
      badge: 'PREVIEW 07 / UNLEASH CONNECTION',
      visualVariant: 'launch-pad'
    }
  },
  {
    id: 8,
    title: 'XP Milestones & Premium Features',
    tagline: 'Transparent Access & One-Time Paid Unlocks',
    category: 'Feature Access & Pricing',
    description:
      'Hastivo combines merit-based XP progression with affordable one-time UPI payment options for heavy desktop and live communication workflows. No hidden subscriptions.',
    highlights: [
      'Registration unlocks Text-to-Sign with +20 initial XP',
      'Profile completion awards +20 XP to unlock Sign-to-Text Studio (40 XP threshold)',
      'Spatial Translation Companion HUD available for ₹100 one-time UPI payment',
      'Real-Time Two-Way Communication verified for ₹200 one-time UPI payment'
    ],
    features: [
      { label: '₹100 Spatial HUD', detail: 'Cross-App Floating Companion for Google Meet, Zoom & Teams (One-time UPI)' },
      { label: '₹200 2-Way Live Talk', detail: 'Unlimited bidirectional voice-to-sign and sign-to-voice stream (One-time UPI)' },
      { label: 'XP Progression Tier', detail: 'Earn XP through learning & tutorials to unlock Video Studio (100 XP) and AI Orb (150 XP)' }
    ],
    illustrationTheme: {
      accent: 'var(--brand-yellow, #FFC107)',
      badge: 'PREVIEW 08 / ACCESS & PRICING',
      visualVariant: 'pricing-matrix'
    }
  }
];

// Architectural Graphic Illustration Component
const OnboardingGraphicIllustration: React.FC<{
  variant: OnboardingStepData['illustrationTheme']['visualVariant'];
  accent: string;
  badge: string;
  stepId: number;
}> = ({ variant, accent, badge, stepId }) => {
  return (
    <div className="w-full h-full min-h-[380px] lg:min-h-[460px] relative p-6 sm:p-8 flex flex-col justify-between overflow-hidden bg-[var(--surface-elevated,#F5F6F8)] border border-[var(--border,#D1CFCF)]">
      {/* Background Architectural Grid Lines */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: '32px 32px'
        }}
      />

      {/* Top Graphic Meta Tag */}
      <div className="relative z-10 flex items-center justify-between border-b border-[var(--border,#D1CFCF)] pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
          <span className="font-mono text-[11px] tracking-wider uppercase text-[var(--text-muted,#62666D)] font-semibold">
            {badge}
          </span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted,#62666D)]">
          PREVIEW 0{stepId}
        </span>
      </div>

      {/* Central Conceptual Graphic / Diagram */}
      <div className="relative z-10 my-auto py-6 flex items-center justify-center">
        {variant === 'swiss-grid' && (
          <div className="w-full max-w-sm space-y-3 font-sans">
            <div className="border border-[var(--border,#D1CFCF)] p-4 bg-[var(--surface,#ffffff)] shadow-sm">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border,#D1CFCF)]">
                <span className="font-serif text-sm font-bold text-[var(--text-primary)]">HASTIVO VISION</span>
                <span className="font-mono text-[10px] text-emerald-600 font-bold">ALL-IN-ONE</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-3">
                <div className="h-16 border border-dashed border-[var(--border)] flex flex-col justify-between p-2 bg-[var(--surface-elevated)]">
                  <span className="font-mono text-[10px] text-[var(--brand-coral,#FF6F61)] font-bold">SPEAK / WRITE</span>
                  <span className="text-[10px] text-[var(--text-secondary)] font-sans leading-tight">Everyday Words</span>
                </div>
                <div className="h-16 border border-dashed border-[var(--border)] flex flex-col justify-between p-2 bg-[var(--surface-elevated)]">
                  <span className="font-mono text-[10px] text-[var(--brand-blue,#6FA3EF)] font-bold">CONNECT</span>
                  <span className="text-[10px] text-[var(--text-secondary)] font-sans leading-tight">Instant Bridge</span>
                </div>
                <div className="h-16 border border-dashed border-[var(--border)] flex flex-col justify-between p-2 bg-[var(--surface-elevated)]">
                  <span className="font-mono text-[10px] text-[var(--brand-yellow,#FFC107)] font-bold">SIGN FREELY</span>
                  <span className="text-[10px] text-[var(--text-secondary)] font-sans leading-tight">Clear Gestures</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-secondary)] px-1">
              <span>DESIGNED FOR EVERYONE</span>
              <span>EFFORTLESS & NATURAL</span>
            </div>
          </div>
        )}

        {variant === 'neural-flow' && (
          <div className="w-full max-w-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 p-2.5 border border-[var(--border)] bg-[var(--surface)] text-center">
                <span className="font-mono text-[9px] uppercase text-[var(--text-muted)] block font-semibold">1. Your Voice</span>
                <span className="font-serif text-xs font-semibold text-[var(--text-primary)]">"Hello, good morning!"</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--brand-blue,#6FA3EF)] shrink-0" />
              <div className="flex-1 p-2.5 border border-[var(--brand-blue,#6FA3EF)] bg-[var(--surface)] text-center shadow-sm">
                <span className="font-mono text-[9px] uppercase text-[var(--brand-blue,#6FA3EF)] font-bold block">2. Smart Bridge</span>
                <span className="font-serif text-xs font-bold text-[var(--text-primary)]">Natural Flow</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--brand-blue,#6FA3EF)] shrink-0" />
              <div className="flex-1 p-2.5 border border-[var(--border)] bg-[var(--surface)] text-center">
                <span className="font-mono text-[9px] uppercase text-[var(--text-muted)] block font-semibold">3. Expressive Sign</span>
                <span className="font-serif text-xs font-semibold text-[var(--text-primary)]">[GREETING] [SUN-RISE]</span>
              </div>
            </div>
            <div className="p-3 border border-[var(--border)] bg-[var(--surface)]/80 text-[11px] font-sans text-[var(--text-secondary)] space-y-1">
              <div className="flex justify-between font-mono text-[10px]">
                <span className="text-[var(--text-muted)]">HOW IT FEELS:</span>
                <span className="text-emerald-600 font-bold">INSTANT & CLEAR</span>
              </div>
              <p className="text-xs text-[var(--text-primary)]">
                Just speak or type as you always do. Words come alive in authentic sign language right away.
              </p>
            </div>
          </div>
        )}

        {variant === 'camera-vision' && (
          <div className="w-full max-w-sm space-y-3">
            <div className="relative aspect-video border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 grid grid-cols-4 grid-rows-3 opacity-20 pointer-events-none">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="border border-[var(--border)]" />
                ))}
              </div>
              {/* Graphic Wireframe */}
              <div className="relative w-28 h-28 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full border border-dashed border-[var(--brand-yellow,#FFC107)] animate-pulse" />
                <div className="absolute w-2 h-2 rounded-full bg-[var(--brand-yellow,#FFC107)] top-2 left-6" />
                <div className="absolute w-2 h-2 rounded-full bg-[var(--brand-yellow,#FFC107)] top-10 right-4" />
                <div className="absolute w-2.5 h-2.5 rounded-full bg-[var(--brand-coral,#FF6F61)] center" />
                <div className="absolute w-2 h-2 rounded-full bg-[var(--brand-blue,#6FA3EF)] bottom-4 left-8" />
                <div className="absolute w-2 h-2 rounded-full bg-[var(--brand-yellow,#FFC107)] bottom-2 right-8" />
                <span className="font-mono text-[10px] font-bold text-[var(--text-primary)] bg-[var(--surface)] px-2 py-0.5 border border-[var(--border)] shadow-xs">
                  EVERYDAY CAMERA
                </span>
              </div>
              <div className="absolute bottom-2 left-3 right-3 flex justify-between font-mono text-[9px] text-[var(--text-muted)]">
                <span>GESTURES RECOGNIZED</span>
                <span className="text-emerald-600 font-bold">READY TO SPEAK</span>
              </div>
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-secondary)]">
              <span>WORKS WITH ANY CAMERA</span>
              <span>NO SPECIAL GEAR NEEDED</span>
            </div>
          </div>
        )}

        {variant === 'kinematics' && (
          <div className="w-full max-w-sm space-y-3">
            <div className="p-4 border border-[var(--border)] bg-[var(--surface)] space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border)] font-mono text-[10px]">
                <span className="text-[var(--text-secondary)]">VISUAL HARMONY</span>
                <span className="text-[var(--brand-coral,#FF6F61)] font-bold">LIFELIKE MOTION</span>
              </div>
              <div className="space-y-2.5 font-sans">
                <div>
                  <div className="flex justify-between text-[11px] text-[var(--text-muted)] mb-1">
                    <span>Smooth Natural Movements</span>
                    <span className="font-semibold text-emerald-600">Pure Fluidity</span>
                  </div>
                  <div className="w-full h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                    <div className="h-full bg-[var(--brand-coral,#FF6F61)] w-4/5" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-[var(--text-muted)] mb-1">
                    <span>Emotion & Expressive Nuance</span>
                    <span className="font-semibold text-[var(--brand-blue,#6FA3EF)]">True to Life</span>
                  </div>
                  <div className="w-full h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                    <div className="h-full bg-[var(--brand-blue,#6FA3EF)] w-full" />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
              <span>GENTLE ON EYES</span>
              <span>ADJUSTABLE SPEED (SLOW TO FAST)</span>
            </div>
          </div>
        )}

        {variant === 'duplex-chat' && (
          <div className="w-full max-w-sm space-y-2.5">
            <div className="border border-[var(--border)] p-3 bg-[var(--surface)] flex items-start gap-2.5 shadow-xs">
              <div className="w-6 h-6 rounded-full bg-[var(--brand-coral,#FF6F61)] text-white flex items-center justify-center font-mono text-[10px] shrink-0 font-bold">
                A
              </div>
              <div className="space-y-0.5 flex-1">
                <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)] block font-semibold">Someone Speaks:</span>
                <p className="text-xs font-sans text-[var(--text-primary)]">"Great to see you! How is everything going?"</p>
                <span className="font-mono text-[9px] text-[var(--brand-coral,#FF6F61)] block font-medium">&rarr; Clear signs appear immediately</span>
              </div>
            </div>
            <div className="border border-[var(--border)] p-3 bg-[var(--surface)] flex items-start gap-2.5 shadow-xs">
              <div className="w-6 h-6 rounded-full bg-[var(--brand-blue,#6FA3EF)] text-white flex items-center justify-center font-mono text-[10px] shrink-0 font-bold">
                B
              </div>
              <div className="space-y-0.5 flex-1">
                <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)] block font-semibold">Someone Signs:</span>
                <p className="text-xs font-sans text-[var(--text-primary)]">[HELLO] [FEELING-GREAT] [HAPPY-TO-TALK]</p>
                <span className="font-mono text-[9px] text-[var(--brand-blue,#6FA3EF)] block font-medium">&rarr; Speaks out loud naturally</span>
              </div>
            </div>
          </div>
        )}

        {variant === 'vault-security' && (
          <div className="w-full max-w-sm space-y-3">
            <div className="p-4 border border-[var(--border)] bg-[var(--surface)] space-y-3 text-center">
              <div className="w-12 h-12 rounded-full border border-[var(--brand-yellow,#FFC107)] bg-[var(--brand-yellow,#FFC107)]/10 flex items-center justify-center mx-auto text-[var(--brand-yellow,#FFC107)]">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-serif text-sm font-bold text-[var(--text-primary)]">YOUR PRIVACY, PROTECTED</h4>
                <p className="font-sans text-[11px] text-[var(--text-secondary)] mt-1">
                  Your camera is purely for you. We never record your video or store your personal space.
                </p>
              </div>
              <div className="pt-2 border-t border-[var(--border)] flex justify-between font-mono text-[9px] text-[var(--text-muted)]">
                <span className="text-emerald-600 font-bold">ZERO VIDEO SAVED</span>
                <span>TOTAL PEACE OF MIND</span>
              </div>
            </div>
          </div>
        )}

        {variant === 'launch-pad' && (
          <div className="w-full max-w-sm space-y-3">
            <div className="p-5 border border-[var(--brand-coral,#FF6F61)] bg-[var(--surface)] text-center space-y-3 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-[var(--brand-coral,#FF6F61)] text-white flex items-center justify-center mx-auto shadow-md">
                <Check className="w-6 h-6" />
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-coral,#FF6F61)] font-bold block">
                  READY TO CONNECT
                </span>
                <h4 className="font-serif text-base font-bold text-[var(--text-primary)] mt-1">
                  Experience Seamless Communication Today
                </h4>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border)] font-mono text-[9px] text-[var(--text-secondary)]">
                <div className="p-1 border border-[var(--border)]">7 LANGUAGES</div>
                <div className="p-1 border border-[var(--border)]">FREE & EASY</div>
                <div className="p-1 border border-[var(--border)]">ANY DEVICE</div>
              </div>
            </div>
          </div>
        )}

        {variant === 'pricing-matrix' && (
          <div className="w-full max-w-sm space-y-3 font-mono text-xs">
            {/* XP Criteria Card */}
            <div className="p-3 border border-[var(--border)] bg-[var(--surface)] shadow-xs space-y-2">
              <div className="flex items-center justify-between pb-1 border-b border-[var(--border)]">
                <span className="font-bold text-[var(--brand-coral,#FF6F61)] uppercase text-[10px]">XP CRITERIA</span>
                <span className="text-[10px] text-emerald-600 font-bold">MERIT UNLOCKS</span>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10px] text-[var(--text-secondary)]">
                <div>&bull; 20 XP: Text-to-Sign</div>
                <div>&bull; 40 XP: Sign-to-Text</div>
                <div>&bull; 100 XP: Video Studio</div>
                <div>&bull; 150 XP: AI Orb</div>
              </div>
            </div>

            {/* Paid Upgrades Card */}
            <div className="p-3 border border-[var(--brand-yellow,#FFC107)] bg-[var(--surface)] shadow-xs space-y-2">
              <div className="flex items-center justify-between pb-1 border-b border-[var(--border)]">
                <span className="font-bold text-[var(--brand-yellow,#FFC107)] uppercase text-[10px]">PAID UNLOCKS (ONE-TIME UPI)</span>
                <span className="text-[10px] text-[var(--text-muted)] font-semibold">ZERO SUBSCRIPTIONS</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between p-1.5 bg-[var(--surface-elevated)] border border-[var(--border)]">
                  <span className="font-bold text-[var(--text-primary)]">₹100 Spatial HUD</span>
                  <span className="text-[10px] text-emerald-500 font-bold">Floating Meet/Zoom HUD</span>
                </div>
                <div className="flex items-center justify-between p-1.5 bg-[var(--surface-elevated)] border border-[var(--border)]">
                  <span className="font-bold text-[var(--text-primary)]">₹200 2-Way Comm</span>
                  <span className="text-[10px] text-emerald-500 font-bold">Live Bidirectional Talk</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Technical Calibration Bar */}
      <div className="relative z-10 pt-3 border-t border-[var(--border,#D1CFCF)] flex items-center justify-between font-mono text-[10px] text-[var(--text-muted,#62666D)]">
        <span>HASTIVO PREVIEW</span>
        <span>SIMPLE & HUMAN-FIRST</span>
      </div>
    </div>
  );
};

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage } = useTheme();

  // Local state for fetched content, current step index, and completion status
  const [steps] = useState<OnboardingStepData[]>(FETCHED_ONBOARDING_CONTENT);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [hasCompletedBefore, setHasCompletedBefore] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);

  // FETCH: Check onboarding completion status from persistent storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      if (stored === 'true') {
        setHasCompletedBefore(true);
      }
    } catch {
      // Storage unavailable or blocked
    }
  }, []);

  const totalSteps = steps.length;
  const currentStep = steps[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === totalSteps - 1;
  const completionPercentage = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  // INPUT: Completion Action (sets status and navigates to main workspace)
  const handleComplete = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // ignore storage error
    }
    setHasCompletedBefore(true);
    navigate('/');
  };

  // INPUT: Skip Action
  const handleSkip = () => {
    handleComplete();
  };

  // INPUT: Next Action
  const handleNext = () => {
    if (!isLast) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  // INPUT: Previous Action
  const handlePrevious = () => {
    if (!isFirst) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  // Keyboard Navigation: Left / Right arrows
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (!isLast) setCurrentStepIndex(prev => prev + 1);
      } else if (e.key === 'ArrowLeft') {
        if (!isFirst) setCurrentStepIndex(prev => prev - 1);
      } else if (e.key === 'Escape') {
        navigate('/');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFirst, isLast, navigate]);

  return (
    <div
      className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between p-6 sm:p-12 z-10 bg-[var(--background,#ffffff)] text-[var(--text-primary,#2E2E2E)] transition-colors"
      style={{ fontFamily: "'Lato', sans-serif" }}
    >
      {/* TOP HEADER: Progress Indicator, Status, Language Selection & Skip Controls */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[var(--border,#D1CFCF)] pb-4 gap-4">
        {/* Left: Step counter & status */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--brand-coral,#FF6F61)] font-bold">
            STEP {currentStep.id} OF {totalSteps}
          </span>
          <span className="hidden sm:inline-block font-mono text-xs text-[var(--text-muted,#62666D)] border-l border-[var(--border,#D1CFCF)] pl-3">
            {completionPercentage}% COMPLETED
          </span>
          {hasCompletedBefore && (
            <span className="hidden md:inline-flex items-center gap-1 font-mono text-[10px] text-emerald-600 border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-none font-semibold">
              <CheckCircle2 className="w-3 h-3" />
              STATUS: PREVIOUSLY COMPLETED
            </span>
          )}
        </div>

        {/* Right: Language selection input & Skip control */}
        <div className="flex items-center gap-4">
          {/* INPUT: Language Selection Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsLanguageMenuOpen(prev => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border,#D1CFCF)] text-xs font-mono uppercase tracking-wider text-[var(--text-secondary,#62666D)] hover:border-[var(--brand-coral,#FF6F61)] transition-colors cursor-pointer bg-[var(--surface,#ffffff)]"
              aria-label="Select Onboarding Language"
              title="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--brand-blue,#6FA3EF)]" />
              <span className="font-bold">{language.toUpperCase()}</span>
              <span className="text-[10px] text-[var(--text-muted,#62666D)]">
                ({LANGUAGE_METADATA[language]?.label})
              </span>
            </button>

            {isLanguageMenuOpen && (
              <div className="absolute right-0 mt-1 w-48 border border-[var(--border,#D1CFCF)] bg-[var(--surface,#ffffff)] shadow-lg z-50 py-1">
                <div className="px-3 py-1 text-[10px] font-mono uppercase text-[var(--text-muted,#62666D)] border-b border-[var(--border,#D1CFCF)]">
                  Supported Languages
                </div>
                {(Object.keys(LANGUAGE_METADATA) as SupportedLanguage[]).map(code => (
                  <button
                    key={code}
                    onClick={() => {
                      setLanguage(code);
                      setIsLanguageMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-mono flex items-center justify-between hover:bg-[var(--surface-elevated,#f5f6f8)] cursor-pointer ${
                      language === code ? 'text-[var(--brand-coral,#FF6F61)] font-bold' : 'text-[var(--text-secondary,#62666D)]'
                    }`}
                  >
                    <span>{LANGUAGE_METADATA[code].label}</span>
                    <span className="text-[11px] font-sans opacity-70">{LANGUAGE_METADATA[code].nativeName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* INPUT: Skip button */}
          <button
            onClick={handleSkip}
            className="flex items-center gap-1 text-xs font-mono text-[var(--text-secondary,#62666D)] hover:text-[var(--brand-coral,#FF6F61)] transition-colors cursor-pointer"
            title="Skip Onboarding"
          >
            <span>Skip Guide</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* DISPLAY: Progress Indicator Bar (Interactive Segmented Timeline) */}
      <div className="my-5">
        <div className="grid grid-cols-7 gap-1.5">
          {steps.map((s, idx) => {
            const isCurrent = idx === currentStepIndex;
            const isPast = idx < currentStepIndex;
            return (
              <button
                key={s.id}
                onClick={() => setCurrentStepIndex(idx)}
                className={`h-2 transition-all cursor-pointer relative group ${
                  isCurrent
                    ? 'bg-[var(--brand-coral,#FF6F61)]'
                    : isPast
                    ? 'bg-[var(--text-primary,#2E2E2E)]'
                    : 'bg-[var(--border,#D1CFCF)]'
                }`}
                title={`Step ${s.id}: ${s.title}`}
              >
                <span className="sr-only">Step {s.id}</span>
              </button>
            );
          })}
        </div>
        <div className="flex justify-between items-center mt-2 font-mono text-[10px] text-[var(--text-muted,#62666D)] uppercase tracking-wider">
          <span>01 / VISION</span>
          <span>04 / EXPERIENCE</span>
          <span>07 / CONNECT</span>
        </div>
      </div>

      {/* MAIN CONTENT SPLIT GRID: Left (Introduction & Explanations) vs Right (Illustration) */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch my-auto py-4">
        {/* LEFT COLUMN: Introduction Text, Typography & Feature Explanations (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          {/* Category & Tagline Badge */}
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentStep.illustrationTheme.accent }} />
            <RevealText
              key={`cat-${currentStep.id}`}
              delay={20}
              className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted,#62666D)] font-semibold"
            >
              {`${currentStep.category} — ${currentStep.tagline}`}
            </RevealText>
          </div>

          {/* Heading with Cormorant Garamond */}
          <h1
            className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary,#2E2E2E)] leading-[1.15]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            <PerWordCrossfade key={`title-${currentStep.id}`} delay={50} stagger={40}>
              {currentStep.title}
            </PerWordCrossfade>
          </h1>

          {/* Introduction Text with Lato Body */}
          <div
            className="text-base sm:text-lg text-[var(--text-secondary,#62666D)] leading-relaxed max-w-xl font-normal"
            style={{ fontFamily: "'Lato', sans-serif" }}
          >
            <PerWordCrossfade key={`desc-${currentStep.id}`} delay={120} stagger={25}>
              {currentStep.description}
            </PerWordCrossfade>
          </div>

          {/* DISPLAY: Feature Explanations Grid */}
          <div className="pt-2 border-t border-[var(--border,#D1CFCF)] space-y-3">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted,#62666D)] font-bold block">
              What This Means For You:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {currentStep.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="p-3 border border-[var(--border,#D1CFCF)] bg-[var(--surface-elevated,#F5F6F8)] space-y-1"
                >
                  <RevealText
                    key={`feat-label-${currentStep.id}-${idx}`}
                    delay={140 + idx * 60}
                    className="font-mono text-[11px] font-bold text-[var(--text-primary,#2E2E2E)] block"
                  >
                    {feat.label}
                  </RevealText>
                  <RevealText
                    key={`feat-detail-${currentStep.id}-${idx}`}
                    delay={180 + idx * 60}
                    className="text-xs text-[var(--text-secondary,#62666D)] leading-snug block"
                  >
                    {feat.detail}
                  </RevealText>
                </div>
              ))}
            </div>
          </div>

          {/* Highlights Checklist */}
          <div className="space-y-2 pt-1">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted,#62666D)] block font-semibold">
              Key Highlights:
            </span>
            <ul className="space-y-1.5">
              {currentStep.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-primary,#2E2E2E)]">
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                    style={{ backgroundColor: currentStep.illustrationTheme.accent }}
                  />
                  <RevealText key={`highlight-${currentStep.id}-${i}`} delay={240 + i * 70}>
                    {h}
                  </RevealText>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* RIGHT COLUMN: Graphic Illustration System (Replacing 3D Avatar) (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <OnboardingGraphicIllustration
            variant={currentStep.illustrationTheme.visualVariant}
            accent={currentStep.illustrationTheme.accent}
            badge={currentStep.illustrationTheme.badge}
            stepId={currentStep.id}
          />
        </div>
      </main>

      {/* BOTTOM CONTROLS BAR: Previous, Next, Completion, and Step Summary */}
      <footer className="pt-6 border-t border-[var(--border,#D1CFCF)] flex items-center justify-between gap-4 mt-auto">
        {/* INPUT: Previous Button */}
        <button
          onClick={handlePrevious}
          disabled={isFirst}
          className={`flex items-center gap-2 px-5 py-2.5 text-xs font-mono uppercase tracking-wider border border-[var(--border,#D1CFCF)] transition-colors cursor-pointer ${
            isFirst
              ? 'opacity-30 cursor-not-allowed text-[var(--text-muted,#62666D)] bg-transparent'
              : 'text-[var(--text-primary,#2E2E2E)] hover:border-[var(--brand-coral,#FF6F61)] bg-[var(--surface,#ffffff)]'
          }`}
          aria-label="Previous step"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        {/* Keyboard hint */}
        <span className="hidden sm:inline-block font-mono text-[11px] text-[var(--text-muted,#62666D)]">
          Navigate with &larr; &rarr; Arrow Keys
        </span>

        {/* INPUT: Next or Complete Button */}
        <div className="flex items-center gap-3">
          {isLast ? (
            <button
              onClick={handleComplete}
              className="px-6 py-2.5 bg-[var(--brand-coral,#FF6F61)] text-white font-mono text-xs uppercase tracking-wider font-semibold flex items-center gap-2 hover:opacity-95 cursor-pointer shadow-sm"
              aria-label="Complete onboarding and start using Hastivo"
            >
              <span>Get Started</span>
              <Check className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-6 py-2.5 bg-[var(--text-primary,#2E2E2E)] text-[var(--background,#ffffff)] font-mono text-xs uppercase tracking-wider font-semibold flex items-center gap-2 hover:opacity-90 cursor-pointer shadow-sm"
              aria-label="Next step"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
