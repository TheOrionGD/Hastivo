import React, { useState } from "react";
import {
  FileEdit,
  Save,
  Plus,
  Trash2,
  Sparkles,
  RotateCcw,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";

export function TranscriptEditor({ activeJob, onSaveTranscript }) {
  const [sentence, setSentence] = useState(
    activeJob?.synthesizedSentence || activeJob?.audioTranscript || "",
  );
  const [glossList, setGlossList] = useState(activeJob?.glossSequence || []);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newGloss, setNewGloss] = useState("");

  const handleUpdateGloss = (index, field, value) => {
    setGlossList((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value, manualOverride: true };
      return updated;
    });
  };

  const handleDeleteGloss = (index) => {
    setGlossList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddGloss = () => {
    if (!newGloss.trim()) return;
    const lastEndTime = glossList.length > 0 ? glossList[glossList.length - 1].endTime || 0 : 0;
    const newEntry = {
      gloss: newGloss.trim().toUpperCase(),
      startTime: Math.round(lastEndTime * 10) / 10,
      endTime: Math.round((lastEndTime + 1.5) * 10) / 10,
      confidence: 1.0,
      manualOverride: true,
    };
    setGlossList((prev) => [...prev, newEntry]);
    setNewGloss("");
  };

  const handleSave = async () => {
    if (!activeJob?.jobId) return;
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch(`/api/v1/video/jobs/${activeJob.jobId}/transcript`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          glossSequence: glossList,
          synthesizedSentence: sentence,
        }),
      });

      if (res.ok) {
        setSaveSuccess(true);
        if (onSaveTranscript) {
          onSaveTranscript({
            ...activeJob,
            glossSequence: glossList,
            synthesizedSentence: sentence,
          });
        }
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      console.warn("Failed to save transcript:", e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 6 cols: Reconstructed Sentence & Speech Reconciliation */}
      <GlassPanel
        elevation="z2"
        className="lg:col-span-6 rounded-[32px] p-6 space-y-5 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileEdit className="w-5 h-5 text-coral" />
            <h3 className="font-heading text-lg font-bold text-foreground">
              Sentence Transcript & Reconciliation
            </h3>
          </div>
          {saveSuccess && (
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle className="w-4 h-4" /> Saved
            </span>
          )}
        </div>

        {/* Editable Sentence Box */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-text-3 uppercase tracking-wider block">
            Reconstructed Natural Sentence
          </label>
          <textarea
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            rows={4}
            className="w-full rounded-2xl bg-surface/60 border border-white/10 p-4 text-sm text-foreground outline-none focus:border-coral/50 transition-colors leading-relaxed resize-none"
            placeholder="Edit translated sentence..."
          />
          <div className="flex items-center justify-between text-xs text-text-3 px-1">
            <span>Words: {sentence.trim() ? sentence.trim().split(/\s+/).length : 0}</span>
            <span>Character count: {sentence.length}</span>
          </div>
        </div>

        {/* Multimodal OCR vs STT Reconciliation */}
        <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 text-text-2 font-semibold">
            <Sparkles className="w-4 h-4 text-coral" />
            <span>Multimodal Source Reconciliation</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between p-2 rounded-xl bg-surface/50 border border-white/5">
              <span className="text-text-3">Audio STT Transcript:</span>
              <span className="font-medium text-foreground truncate max-w-[220px]">
                {activeJob?.audioTranscript || "No audio track"}
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-surface/50 border border-white/5">
              <span className="text-text-3">On-screen OCR Overlay:</span>
              <span className="font-medium text-foreground truncate max-w-[220px]">
                {activeJob?.ocrText || "No conflicting text"}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <GlassButton
            variant="primary"
            icon={Save}
            loading={isSaving}
            onClick={handleSave}
            className="w-full bg-coral text-charcoal font-bold text-xs py-2.5 shadow-lg shadow-coral/25"
          >
            Save Transcript Changes
          </GlassButton>
        </div>
      </GlassPanel>

      {/* Right 6 cols: Timestamped Gloss Sequence Editor */}
      <GlassPanel
        elevation="z2"
        className="lg:col-span-6 rounded-[32px] p-6 space-y-5 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl flex flex-col justify-between"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-foreground">
              ISL Gloss Sequence ({glossList.length} tokens)
            </h3>
            <span className="text-xs text-text-3 font-mono">Adjust timestamps & glosses</span>
          </div>

          {/* Add Gloss Input */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newGloss}
              onChange={(e) => setNewGloss(e.target.value)}
              placeholder="Add sign (e.g. NAMASTE, WATER)..."
              className="flex-1 rounded-xl bg-surface/60 border border-white/10 px-3 py-2 text-xs text-foreground outline-none uppercase font-mono"
            />
            <button
              onClick={handleAddGloss}
              className="px-3 py-2 rounded-xl bg-coral hover:bg-coral/90 text-charcoal font-bold text-xs flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {/* Gloss Tokens List */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {glossList.map((g, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-2.5 rounded-2xl bg-surface/50 border border-white/10 text-xs"
              >
                <span className="text-[10px] font-mono text-text-3 w-5">{idx + 1}.</span>
                <input
                  type="text"
                  value={g.gloss}
                  onChange={(e) => handleUpdateGloss(idx, "gloss", e.target.value.toUpperCase())}
                  className="flex-1 rounded-lg bg-surface/70 border border-white/10 px-2 py-1 text-xs font-mono font-bold text-foreground outline-none"
                />
                <div className="flex items-center gap-1 font-mono text-[11px]">
                  <input
                    type="number"
                    step="0.5"
                    value={g.startTime}
                    onChange={(e) =>
                      handleUpdateGloss(idx, "startTime", parseFloat(e.target.value) || 0)
                    }
                    className="w-12 rounded-lg bg-surface/70 border border-white/10 px-1 py-1 text-center outline-none"
                  />
                  <span className="text-text-3">-</span>
                  <input
                    type="number"
                    step="0.5"
                    value={g.endTime}
                    onChange={(e) =>
                      handleUpdateGloss(idx, "endTime", parseFloat(e.target.value) || 0)
                    }
                    className="w-12 rounded-lg bg-surface/70 border border-white/10 px-1 py-1 text-center outline-none"
                  />
                  <span className="text-text-3">s</span>
                </div>
                <button
                  onClick={() => handleDeleteGloss(idx)}
                  className="p-1.5 rounded-lg text-text-3 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-surface/30 border border-white/5 text-[11px] text-text-3 flex items-center justify-between">
          <span>Manual edits will update Cloudinary playback & avatar synthesis.</span>
        </div>
      </GlassPanel>
    </div>
  );
}

export default TranscriptEditor;
