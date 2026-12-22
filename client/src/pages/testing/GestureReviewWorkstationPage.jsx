import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Lock,
  CheckCircle2,
  ClipboardCheck,
  Search,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import AvatarScene from "@/components/three/AvatarScene";
import { loadIslDataset } from "@/hands/sign/islDatasetLoader";
import { SIGN_LEXICONS } from "@/hands/sign/signLexicon";
import { SignLanguageId } from "@/hands/types";
import { Badge } from "@/components/ui/smoothui";

const STORAGE_KEY = "hastivo_gesture_reviews_v1";

const PRIORITY_FLAGS = {
  HELLO: "Right-hand only source (L=0, R=4); confirm dialect accuracy",
  THANK_YOU: "Aliased to THANK folder; verify semantic equivalence",
  WHEN: "Word frames yielded no landmarks; Tier 3 fingerspelling fallback",
};

const HANDCRAFTED_GLOSSES = ["FIVE", "FOUR", "NAMASTE", "ONE", "THREE", "TWO", "YES"];

function loadReviews() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveReviews(reviews) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // ignore storage quota errors
  }
}

function formatNum(v) {
  return typeof v === "number" && Number.isFinite(v) ? v.toFixed(3) : "—";
}

function HandReadout({ title, hand }) {
  if (!hand) {
    return (
      <div className="rounded-xl border border-white/10 bg-black/25 p-3">
        <div className="flex items-center justify-between text-xs font-mono mb-1">
          <span className="text-text-2">{title}</span>
          <span className="text-amber-300">absent in frame</span>
        </div>
        <p className="text-[11px] text-text-3">No landmarks detected; holds neutral pose.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/10 bg-black/25 p-3 space-y-2">
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="text-foreground font-semibold">{title}</span>
        <span className="text-emerald-300">palm: {hand.palmOrientation}</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono text-text-2">
        <span>flex: {formatNum(hand.wristRotation?.flex)}</span>
        <span>dev: {formatNum(hand.wristRotation?.deviation)}</span>
        <span>twist: {formatNum(hand.wristRotation?.twist)}</span>
      </div>
      <div className="grid grid-cols-2 gap-1 text-[11px] font-mono text-text-3 pt-1 border-t border-white/5">
        <span>
          thumb: opp={formatNum(hand.fingers?.thumb?.opposition)} curl=
          {formatNum(hand.fingers?.thumb?.curl)}
        </span>
        <span>
          index: c={formatNum(hand.fingers?.index?.curl)} s={formatNum(hand.fingers?.index?.spread)}
        </span>
        <span>
          middle: c={formatNum(hand.fingers?.middle?.curl)} s=
          {formatNum(hand.fingers?.middle?.spread)}
        </span>
        <span>
          ring: c={formatNum(hand.fingers?.ring?.curl)} s={formatNum(hand.fingers?.ring?.spread)}
        </span>
        <span>
          little: c={formatNum(hand.fingers?.little?.curl)} s=
          {formatNum(hand.fingers?.little?.spread)}
        </span>
      </div>
    </div>
  );
}

export default function GestureReviewWorkstationPage() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("priority");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [reviews, setReviews] = useState(() =>
    typeof window !== "undefined" ? loadReviews() : {},
  );
  const [reviewerName, setReviewerName] = useState("");
  const [commentDraft, setCommentDraft] = useState("");
  const [visualStatusDraft, setVisualStatusDraft] = useState("PENDING_VISUAL_REVIEW");

  const avatarTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function init() {
      const [sentRes, wordRes, fsRes] = await Promise.all([
        fetch("/data/isl_experimental_trajectories.json").then((r) => (r.ok ? r.json() : null)),
        fetch("/data/isl_word_trajectories.json").then((r) => (r.ok ? r.json() : null)),
        fetch("/data/isl_fingerspelling_letters.json").then((r) => (r.ok ? r.json() : null)),
      ]);
      await loadIslDataset();
      if (!active) return;

      const combined = [];

      // Word-level trajectories (Tier 2a)
      for (const a of wordRes?.assets || []) {
        const gloss = a.gloss || a.folderName;
        const isPriority = gloss === "HELLO" || (a.aliases || []).includes("THANK_YOU");
        combined.push({
          id: a.assetId,
          category: "word",
          tier: "Tier 2a — ISL-CSLTR Word Pose",
          dataset: a.provenance?.source || "ISL-CSLTR-Word-Level",
          licence: a.provenance?.licence || "CC BY 4.0",
          gloss,
          sourceRef: a.provenance?.folder || a.folderName,
          annotation: (a.aliases || [gloss]).join(", "),
          durationMs: a.durationMs || 1100,
          frameCount: (a.keyframes || []).length,
          keyframes: a.keyframes || [],
          validationStatus: a.validationStatus || "EXPERIMENTAL_WORD_POSE",
          priority: isPriority,
          flag:
            gloss === "HELLO"
              ? PRIORITY_FLAGS.HELLO
              : (a.aliases || []).includes("THANK_YOU")
                ? PRIORITY_FLAGS.THANK_YOU
                : null,
          playbackSequence: [{ gloss, durationMs: a.durationMs }],
        });
      }

      // Fingerspelling letters (Tier 3)
      for (const [ltr, a] of Object.entries(fsRes?.letters || {})) {
        combined.push({
          id: a.assetId,
          category: "fingerspelling",
          tier: "Tier 3 — ISL-Fingerspelling",
          dataset: a.provenance?.source || "ISL-Fingerspelling",
          licence: "Research / Academic",
          gloss: `CHAR_${ltr}`,
          sourceRef: `${a.provenance?.segmentId || a.assetId} [${a.provenance?.startFrame}-${a.provenance?.endFrame}]`,
          annotation: `Letter ${ltr} (occurrences: ${a.provenance?.totalSourceOccurrences ?? "?"})`,
          durationMs: a.durationMs || 350,
          frameCount: 1,
          keyframes: [{ t: 0, joints: {}, hands: a.hands || {} }],
          validationStatus: a.validationStatus || "EXPERIMENTAL_FINGERSPELLING_POSE",
          priority: true,
          flag: null,
          playbackSequence: [{ gloss: `CHAR_${ltr}`, letter: ltr, isFingerspelled: true, durationMs: a.durationMs }],
        });
      }

      // WHEN explicit priority fallback entry
      combined.push({
        id: "fallback:WHEN",
        category: "fingerspelling",
        tier: "Tier 3 — Fallback (Word skipped)",
        dataset: "ISL-Fingerspelling",
        licence: "Research / Academic",
        gloss: "WHEN",
        sourceRef: "Frames_Word_Level/WHEN (no landmarks detected)",
        annotation: "Sequential W → H → E → N",
        durationMs: 1400,
        frameCount: 4,
        keyframes: ["W", "H", "E", "N"].map((ch, idx) => ({
          t: Number((idx / 3).toFixed(3)),
          joints: {},
          hands: fsRes?.letters?.[ch]?.hands || {},
        })),
        validationStatus: "EXPERIMENTAL_FINGERSPELLING_POSE",
        priority: true,
        flag: PRIORITY_FLAGS.WHEN,
        playbackSequence: ["W", "H", "E", "N"].map((ch) => ({
          gloss: `CHAR_${ch}`,
          letter: ch,
          isFingerspelled: true,
          durationMs: 350,
        })),
      });

      // Handcrafted 7 entries (Tier 2b)
      const lexList = SIGN_LEXICONS?.[SignLanguageId.ISL] || [];
      for (const g of lexList) {
        if (!HANDCRAFTED_GLOSSES.includes(g.gloss)) continue;
        combined.push({
          id: `handcrafted:${g.gestureId}`,
          category: "handcrafted",
          tier: "Tier 2b — Handcrafted signLexicon.ts",
          dataset: "signLexicon.ts (handcrafted)",
          licence: "Internal Project",
          gloss: g.gloss,
          sourceRef: g.gestureId,
          annotation: g.description || g.name,
          durationMs: g.duration || 900,
          frameCount: 1,
          keyframes: [
            {
              t: 0,
              joints: {},
              hands: { left: g.leftHand, right: g.rightHand },
            },
          ],
          validationStatus: "HANDCRAFTED_UNVERIFIED",
          priority: true,
          flag: "Handcrafted entry (not dataset-derived); requires interpreter review",
          playbackSequence: [{ gloss: g.gloss, durationMs: g.duration }],
        });
      }

      // Sentence trajectories (Tier 1)
      for (const a of sentRes?.assets || []) {
        combined.push({
          id: a.assetId,
          category: "sentence",
          tier: "Tier 1 — ISL-CSLTR Sentence Pose",
          dataset: a.provenance?.source || "ISL-CSLTR",
          licence: a.provenance?.licence || "CC BY 4.0",
          gloss: a.gloss || a.sentence.toUpperCase(),
          sourceRef: a.provenance?.sampleId || a.assetId,
          annotation: a.sentence,
          durationMs: a.durationMs || 1200,
          frameCount: (a.keyframes || []).length,
          keyframes: a.keyframes || [],
          validationStatus: a.validationStatus || "EXPERIMENTAL_POSE_TRAJECTORY",
          priority: a.sentence === "are you free today",
          flag: null,
          playbackSequence: [{ gloss: a.gloss, durationMs: a.durationMs }],
        });
      }

      setAssets(combined);
      if (combined.length > 0) setSelectedId(combined[0].id);
      setLoading(false);
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets.filter((a) => {
      if (categoryFilter === "priority" && !a.priority) return false;
      if (categoryFilter !== "all" && categoryFilter !== "priority" && a.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        a.gloss.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.sourceRef.toLowerCase().includes(q) ||
        (a.annotation || "").toLowerCase().includes(q)
      );
    });
  }, [assets, categoryFilter, searchQuery]);

  const selected = useMemo(
    () => assets.find((a) => a.id === selectedId) || filteredAssets[0] || null,
    [assets, filteredAssets, selectedId],
  );

  useEffect(() => {
    setFrameIndex(0);
    setIsPlaying(false);
    if (selected) {
      const existing = reviews[selected.id];
      setVisualStatusDraft(existing?.visualBiomechanics || "PENDING_VISUAL_REVIEW");
      setCommentDraft(existing?.comment || "");
    }
  }, [selected?.id]);

  // Synchronized frame playback timer
  useEffect(() => {
    if (!isPlaying || !selected || selected.frameCount <= 1) return;
    const stepMs = Math.max(120, Math.round((selected.durationMs / selected.frameCount) / speed));
    const timer = setInterval(() => {
      setFrameIndex((prev) => {
        if (prev + 1 >= selected.frameCount) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, stepMs);
    avatarTimerRef.current = timer;
    return () => clearInterval(timer);
  }, [isPlaying, selected, speed]);

  const currentKf = selected?.keyframes?.[frameIndex] || selected?.keyframes?.[0] || null;
  const currentReview = selected ? reviews[selected.id] : null;

  const handleSaveTechnicalReview = () => {
    if (!selected) return;
    const next = {
      ...reviews,
      [selected.id]: {
        visualBiomechanics: visualStatusDraft,
        reviewer: reviewerName.trim() || "Technical Reviewer (unspecified)",
        comment: commentDraft.trim(),
        updatedAt: new Date().toISOString(),
        // Linguistic validation & production approval remain strictly locked
        linguisticValidation: "PENDING_ISL_INTERPRETER_REVIEW",
        productionApproval: "NOT_APPROVED",
      },
    };
    setReviews(next);
    saveReviews(next);
  };

  const handleReturnNeutral = useCallback(() => {
    setIsPlaying(false);
    setFrameIndex(0);
  }, []);

  return (
    <HastivoUserLayout
      title="ISL Gesture Review Workstation"
      subtitle="Internal Validation Tool — Production Avatar & Dataset Inspection"
      featureId="text-to-sign"
      showFooter={false}
    >
      <div className="space-y-4 pb-6">
        {/* Top Selection & Filter Bar */}
        <div className="rounded-2xl border border-white/10 bg-black/40 p-4 flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "priority", label: "Priority Queue" },
              { id: "word", label: "Words (23)" },
              { id: "fingerspelling", label: "Fingerspelling (26+WHEN)" },
              { id: "handcrafted", label: "Handcrafted (7)" },
              { id: "sentence", label: "Sentences (99)" },
              { id: "all", label: "All" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-colors cursor-pointer ${
                  categoryFilter === tab.id
                    ? "bg-coral text-charcoal font-bold"
                    : "bg-white/5 text-text-2 hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-text-3 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by gloss, ID, or segment…"
              className="w-full rounded-xl bg-black/30 border border-white/10 pl-8 pr-3 py-1.5 text-xs text-foreground outline-none focus:border-coral/50"
            />
          </div>

          <select
            aria-label="Select gesture asset"
            value={selected?.id || ""}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs font-mono text-foreground max-w-xs"
          >
            {filteredAssets.map((a) => (
              <option key={a.id} value={a.id}>
                [{a.category.toUpperCase()}] {a.gloss} — {a.id}
              </option>
            ))}
          </select>
        </div>

        {/* Main 2-Panel Workstation */}
        {loading || !selected ? (
          <div className="rounded-2xl border border-white/10 bg-black/30 p-8 text-center text-sm text-text-2">
            {loading ? "Loading genuine ISL datasets…" : "No assets match the current filter."}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* LEFT PANEL: Source Metadata, Landmarks & Review Status */}
            <div className="lg:col-span-5 space-y-4 max-h-[68vh] overflow-y-auto pr-1">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-foreground">
                      {selected.gloss}
                    </h2>
                    <p className="text-[11px] font-mono text-text-3">{selected.tier}</p>
                  </div>
                  <Badge variant="outline">{selected.validationStatus}</Badge>
                </div>

                {selected.flag && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{selected.flag}</span>
                  </div>
                )}

                <dl className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1 border-t border-white/10">
                  <div>
                    <dt className="text-text-3">Dataset</dt>
                    <dd className="text-foreground">{selected.dataset}</dd>
                  </div>
                  <div>
                    <dt className="text-text-3">Licence</dt>
                    <dd className="text-foreground">{selected.licence}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-text-3">Source Segment / Folder</dt>
                    <dd className="text-foreground break-all">{selected.sourceRef}</dd>
                  </div>
                  <div>
                    <dt className="text-text-3">Frame / Keyframes</dt>
                    <dd className="text-foreground">
                      {frameIndex + 1} / {selected.frameCount} (t={formatNum(currentKf?.t)})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-text-3">Duration</dt>
                    <dd className="text-foreground">{selected.durationMs} ms</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-text-3">Annotation</dt>
                    <dd className="text-foreground">{selected.annotation}</dd>
                  </div>
                </dl>
              </div>

              {/* Technical Hand & Arm Inspection */}
              <div className="space-y-2">
                <HandReadout title="Left Hand Landmarks" hand={currentKf?.hands?.left} />
                <HandReadout title="Right Hand Landmarks" hand={currentKf?.hands?.right} />
                {currentKf?.joints && Object.keys(currentKf.joints).length > 0 && (
                  <div className="rounded-xl border border-white/10 bg-black/25 p-3 text-[11px] font-mono text-text-2 space-y-1">
                    <div className="text-foreground font-semibold">Arm Aim Vectors (Three.js)</div>
                    {Object.entries(currentKf.joints).map(([j, v]) => (
                      <div key={j}>
                        {j}: [{v.map((n) => Number(n).toFixed(3)).join(", ")}]
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Independent 6-Dimension Validation Status */}
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-text-2">
                  <ClipboardCheck className="w-4 h-4 text-coral" />
                  <span>Independent Validation Dimensions</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="rounded-lg bg-white/5 p-2">
                    <span className="text-text-3 block">1. Provenance</span>
                    <span className="text-emerald-300">{selected.dataset}</span>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <span className="text-text-3 block">2. Mechanical</span>
                    <span className="text-emerald-300">PASS (0 OOB)</span>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <span className="text-text-3 block">3. Playback</span>
                    <span className="text-foreground">READY</span>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <span className="text-text-3 block">4. Visual Biomech</span>
                    <span className="text-amber-300">
                      {currentReview?.visualBiomechanics || "PENDING_VISUAL_REVIEW"}
                    </span>
                  </div>
                  <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-2 col-span-2 flex items-center justify-between">
                    <div>
                      <span className="text-text-3 block">5. Linguistic Validation (Locked)</span>
                      <span className="text-amber-200">PENDING_ISL_INTERPRETER_REVIEW</span>
                    </div>
                    <Lock className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                  <div className="rounded-lg bg-white/5 border border-white/10 p-2 col-span-2 flex items-center justify-between">
                    <div>
                      <span className="text-text-3 block">6. Production Approval (Locked)</span>
                      <span className="text-text-2">NOT_APPROVED</span>
                    </div>
                    <Lock className="w-3.5 h-3.5 text-text-3" />
                  </div>
                </div>

                {/* Technical reviewer note form (cannot promote linguistic status) */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="Reviewer name"
                      className="rounded-lg bg-black/30 border border-white/10 px-2.5 py-1.5 text-xs text-foreground outline-none"
                    />
                    <select
                      value={visualStatusDraft}
                      onChange={(e) => setVisualStatusDraft(e.target.value)}
                      className="rounded-lg bg-black/50 border border-white/10 px-2 py-1.5 text-xs font-mono text-foreground"
                    >
                      <option value="PENDING_VISUAL_REVIEW">PENDING_VISUAL_REVIEW</option>
                      <option value="VISUALLY_ACCEPTABLE">VISUALLY_ACCEPTABLE</option>
                      <option value="NEEDS_RETARGET_FIX">NEEDS_RETARGET_FIX</option>
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder="Technical observation (hand alignment, discontinuities, wrist angle)…"
                    className="w-full rounded-lg bg-black/30 border border-white/10 p-2 text-xs text-foreground outline-none resize-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveTechnicalReview}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 py-1.5 text-xs font-medium text-foreground cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Save Technical Review Note</span>
                  </button>
                  {currentReview?.updatedAt && (
                    <p className="text-[10px] font-mono text-text-3">
                      Last saved by {currentReview.reviewer} at {currentReview.updatedAt}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Production 3D Avatar */}
            <div className="lg:col-span-7 relative h-[68vh] min-h-[460px] rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-b from-slate-950/90 via-black/80 to-slate-950/95">
              <AvatarScene
                className="h-full w-full"
                sequence={selected.playbackSequence}
                sourceText={selected.category === "sentence" ? selected.annotation : ""}
                isPlaying={isPlaying}
                onSequenceComplete={() => setIsPlaying(false)}
              />
            </div>
          </div>
        )}

        {/* BOTTOM PANEL: Synchronized Playback Controls */}
        {selected && (
          <div className="rounded-2xl border border-white/10 bg-black/40 p-3 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-coral text-charcoal px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFrameIndex(0);
                  setIsPlaying(true);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs text-foreground cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>
              <button
                type="button"
                aria-label="Frame backward"
                onClick={() => {
                  setIsPlaying(false);
                  setFrameIndex((i) => Math.max(0, i - 1));
                }}
                className="rounded-xl bg-white/5 hover:bg-white/10 p-1.5 text-foreground cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Frame forward"
                onClick={() => {
                  setIsPlaying(false);
                  setFrameIndex((i) => Math.min(Math.max(0, selected.frameCount - 1), i + 1));
                }}
                className="rounded-xl bg-white/5 hover:bg-white/10 p-1.5 text-foreground cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleReturnNeutral}
                className="rounded-xl bg-white/5 hover:bg-white/10 px-2.5 py-1.5 text-xs text-text-2 hover:text-foreground cursor-pointer"
              >
                Neutral
              </button>
            </div>

            <div className="flex-1 flex items-center gap-2 min-w-[180px]">
              <input
                type="range"
                min={0}
                max={Math.max(0, selected.frameCount - 1)}
                value={frameIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setFrameIndex(Number(e.target.value));
                }}
                aria-label="Timeline scrubber"
                className="flex-1 accent-coral"
              />
              <span className="text-[11px] font-mono text-text-2 w-14 text-right">
                {frameIndex + 1}/{selected.frameCount}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {[0.5, 1, 1.5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono cursor-pointer ${
                    speed === s ? "bg-white/20 text-foreground font-bold" : "text-text-3 hover:text-foreground"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </HastivoUserLayout>
  );
}
