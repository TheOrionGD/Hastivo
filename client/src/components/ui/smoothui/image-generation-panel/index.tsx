"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Image as ImageIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function ImageGenerationPanel({
  onGenerate,
  className,
}: {
  onGenerate?: (prompt: string) => void;
  className?: string;
}) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGen = () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    onGenerate?.(prompt);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div
      className={cn(
        "p-4 rounded-2xl bg-surface/60 border border-border/80 shadow-md backdrop-blur-md",
        className,
      )}
    >
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-coral" />
        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
          AI Visual Canvas Generator
        </h4>
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe sign language visual or avatar pose..."
          className="flex-1 bg-surface/80 border border-border rounded-xl px-3 py-2 text-xs text-foreground outline-none focus:border-coral transition-colors"
        />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGen}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-coral text-charcoal font-bold text-xs flex items-center gap-1.5 shadow-md disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ImageIcon className="w-3.5 h-3.5" />
          )}
          <span>Generate</span>
        </motion.button>
      </div>
    </div>
  );
}
export default ImageGenerationPanel;
