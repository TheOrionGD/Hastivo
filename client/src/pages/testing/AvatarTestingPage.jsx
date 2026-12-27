import React, { useState } from "react";
import { AvatarScene } from "../../../../avatar-3d/AvatarScene.jsx";

const QUICK_WORDS = ["hello", "welcome", "thank", "you", "yes", "no"];

export default function AvatarTestingPage() {
  const [text, setText] = useState("hello welcome thank you");
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeWord, setActiveWord] = useState("");

  const handlePlay = () => {
    setIsPlaying(false);
    requestAnimationFrame(() => setIsPlaying(true));
  };

  const handleQuickWord = (word) => {
    setText(word);
    setIsPlaying(false);
    requestAnimationFrame(() => setIsPlaying(true));
  };

  return (
    <div className="min-h-screen vision-backdrop p-4 sm:p-6 lg:p-8 text-foreground">
      <div className="vision-window mx-auto max-w-5xl p-6 sm:p-8 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
          <div>
            <h1 className="text-2xl font-display font-semibold tracking-tight">
              3D Avatar Testing Preview
            </h1>
            <p className="text-sm text-text-2">
              Pure Three.js interpreter — hand/arm signing, procedural eye blink, and word-dictated mouth movement.
            </p>
          </div>
          <div className="vision-ornament px-4 py-1.5 text-sm font-medium">
            Active Word:{" "}
            <span className="font-semibold text-emerald-700">
              {activeWord || "Idle (blinking)"}
            </span>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* 3D Avatar Viewport */}
          <div className="h-[520px] overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <AvatarScene
              text={text}
              isPlaying={isPlaying}
              onActiveWordChange={setActiveWord}
            />
          </div>

          {/* Controls */}
          <aside className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div>
              <label
                htmlFor="avatar-test-input"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Words / Sentence to Sign
              </label>
              <textarea
                id="avatar-test-input"
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter words to sign..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handlePlay}
                className="flex-1 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Play Sign
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Stop
              </button>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Quick Test Words
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_WORDS.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => handleQuickWord(word)}
                    className="rounded-md bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                  >
                    {word}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
