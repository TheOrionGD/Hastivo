import React from "react";
import { Film, Play, Clock, Sparkles, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";

export function VideoLibrary({ history = [], onSelectJob, activeJobId }) {
  return (
    <GlassPanel
      elevation="z2"
      className="rounded-[32px] p-6 space-y-5 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Film className="w-5 h-5 text-coral" />
          <h3 className="font-heading text-lg font-bold text-foreground">
            Video Intelligence Library ({history.length} records)
          </h3>
        </div>
        <span className="text-xs text-text-3 font-mono">Stored in MongoDB & Cloudinary</span>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-12 text-text-3 space-y-2">
          <Film className="w-10 h-10 mx-auto opacity-30 text-coral" />
          <p className="text-sm">No video translations processed yet.</p>
          <span className="text-xs">
            Upload your first sign or speech video to start your library.
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {history.map((item) => {
            const isSelected = activeJobId === item.jobId || activeJobId === item.id;
            return (
              <div
                key={item.id || item.jobId}
                onClick={() => onSelectJob(item)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  isSelected
                    ? "bg-coral/15 border-coral shadow-lg shadow-coral/15"
                    : "bg-surface/50 border-white/10 hover:border-white/20 hover:bg-surface/70"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="px-2 py-0.5 rounded-full font-mono text-[10px] bg-white/10 text-text-2 uppercase">
                      {item.mode}
                    </span>
                    <span className="text-[10px] font-mono text-text-3">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>

                  <h4 className="font-heading font-bold text-sm text-foreground truncate mb-1">
                    {item.filename || "Untitled Video"}
                  </h4>

                  <p className="text-xs text-text-3 line-clamp-2 italic">
                    "{item.synthesizedSentence || item.extractedText || "No translated sentence"}"
                  </p>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] text-coral font-semibold">
                    {item.glossSequence?.length || 0} Signs
                  </span>
                  <span className="text-xs text-coral font-semibold flex items-center gap-1">
                    View Studio <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </GlassPanel>
  );
}

export default VideoLibrary;
