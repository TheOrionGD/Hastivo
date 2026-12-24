import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  ExternalLink,
  Layers,
  Sparkles,
  Maximize2,
  Tv,
  CheckCircle2,
  Info,
  Radio,
  Volume2,
  Camera,
  ArrowRight,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { UniversalTutorialGate } from "@/components/tutorial/UniversalTutorialGate";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { SpatialCompanionHUD } from "@/components/companion/SpatialCompanionHUD";
import { companionManager } from "@/services/companion/companionWindowManager";
import { useXP } from "@/context/XPContext";
import { useLanguage } from "@/hooks/useLanguage";

export default function SpatialCompanionPage() {
  const { awardXP } = useXP();
  const { translate } = useLanguage();
  const [isDetached, setIsDetached] = useState(false);
  const [dpipSupported, setDpipSupported] = useState(false);
  const [pipContainer, setPipContainer] = useState(null);

  useEffect(() => {
    setDpipSupported(companionManager.isSupported());
    return companionManager.subscribe((msg) => {
      if (msg.type === "COMPANION_OPENED") setIsDetached(true);
      if (msg.type === "COMPANION_CLOSED") {
        setIsDetached(false);
        setPipContainer(null);
      }
    });
  }, []);

  const handleLaunchDetached = async () => {
    const pipWin = await companionManager.requestCompanionWindow({ width: 640, height: 440 });
    if (pipWin && pipWin.document) {
      let mount = pipWin.document.getElementById("hastivo-pip-root");
      if (!mount) {
        mount = pipWin.document.createElement("div");
        mount.id = "hastivo-pip-root";
        mount.className = "w-full h-screen bg-neutral-950 text-foreground";
        pipWin.document.body.appendChild(mount);
      }
      pipWin.addEventListener("pagehide", () => {
        setPipContainer(null);
        setIsDetached(false);
      });
      setPipContainer(mount);
    }
    setIsDetached(true);
    awardXP?.("conversations", 15);
  };

  return (
    <UniversalTutorialGate featureId="floating-companion">
      <HastivoUserLayout
        title="Spatial Floating Companion HUD"
        subtitle="Cross-App Overlay for Google Meet, WhatsApp, Microsoft Teams, & Zoom"
        featureId="floating-companion"
      >
        <div className="w-full space-y-8 pb-12">
          {/* Header Action Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-surface/80 border border-white/20 shadow-2xl backdrop-blur-2xl">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-coral animate-pulse" />
                <span className="text-xs font-mono uppercase text-coral font-bold">
                  Always-on-Top OS Overlay
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue/10 border border-blue/30 text-blue text-[10px] font-mono">
                  {dpipSupported ? "Document PiP Active" : "Popup Overlay Fallback"}
                </span>
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground">
                Participate in External Video Calls with Full Signing Autonomy
              </h2>
              <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                Launch Hastivo as a detached, floating spatial window that hovers on top of Google
                Meet on Microsoft Edge, WhatsApp, Zoom, or YouTube lectures.
              </p>
            </div>

            <GlassButton
              variant="primary"
              magnetic={true}
              onClick={handleLaunchDetached}
              className="px-6 py-3.5 text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-coral/20 shrink-0"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{isDetached ? "Focus Floating HUD" : "Launch Floating Companion"}</span>
            </GlassButton>
          </div>

          {/* Interactive Live Embedded HUD Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
                <Tv className="w-5 h-5 text-coral" />
                <span>Live Companion Workspace Preview</span>
              </h3>
              <span className="text-xs font-mono text-muted-foreground">Embedded Preview Mode</span>
            </div>

            <div className="w-full max-w-3xl mx-auto h-[460px] rounded-3xl overflow-hidden border border-border/80 shadow-2xl bg-neutral-950">
              <SpatialCompanionHUD initialMode="full" />
            </div>
            {pipContainer &&
              createPortal(
                <SpatialCompanionHUD
                  initialMode="full"
                  onClose={() => pipContainer.ownerDocument?.defaultView?.close()}
                />,
                pipContainer,
              )}
          </div>

          {/* How It Works Across External Meetings Guide */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <GlassCard hoverTilt={true} className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-coral/10 text-coral flex items-center justify-center">
                <Radio className="w-5 h-5" />
              </div>
              <h4 className="font-display font-bold text-base text-foreground">
                1. External Meeting Audio $\to$ Sign
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Click "Listen" inside the floating HUD. Spoken audio from participants is
                transformed into verified ISL grammar and animated on the 3D avatar.
              </p>
            </GlassCard>

            <GlassCard hoverTilt={true} className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-blue/10 text-blue flex items-center justify-center">
                <Camera className="w-5 h-5" />
              </div>
              <h4 className="font-display font-bold text-base text-foreground">
                2. Camera Gestures $\to$ Voice
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Perform ISL signs directly into your camera. The companion dictates your words aloud
                into the meeting call and provides one-click copy to chat.
              </p>
            </GlassCard>

            <GlassCard hoverTilt={true} className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="font-display font-bold text-base text-foreground">
                3. Cross-Browser Persistence
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Works seamlessly when Hastivo is running in Google Chrome and your meeting is
                happening in Microsoft Edge or Zoom desktop.
              </p>
            </GlassCard>
          </div>
        </div>
      </HastivoUserLayout>
    </UniversalTutorialGate>
  );
}
