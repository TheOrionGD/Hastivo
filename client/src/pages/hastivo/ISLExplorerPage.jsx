import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { CountBadge, PerspectiveText3D, GravityLetters, TiltCard, Squircle } from "@/components/ui/smoothui";
import React, { useState, useEffect, useMemo } from "react";
import { BookOpen, Search, Bookmark, BookmarkCheck } from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassInput, GlassButton } from "@/components/glass/GlassControls";
import { GlassModal } from "@/components/glass/GlassModal";
import { useLanguage } from "@/hooks/useLanguage";

export default function ISLExplorerPage() {
  const { currentLang, t, meta } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [signs, setSigns] = useState([]);
  const [selectedSign, setSelectedSign] = useState(null);
  const [savedSigns, setSavedSigns] = useState([]);

  useEffect(() => {
    fetch("/api/v1/learn/isl-videos?limit=1500")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.videos?.length) {
          setSigns(
            data.videos.map((v) => ({
              id: v.id,
              name: v.title,
              category: v.split ? `Dataset (${v.split})` : "Dataset",
              meaning: v.glossSequence?.length
                ? `Gloss: ${v.glossSequence.join(" ")}`
                : "ISL Dataset MP4 Sign",
              videoUrl: v.videoUrl,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const categories = ["all", "Greetings", "Essential", "Emergency", "Education"];

  const filteredSigns = signs.filter((s) => {
    const matchesCat = selectedCategory === "all" || s.category === selectedCategory;
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const toggleSave = (signId) => {
    if (savedSigns.includes(signId)) {
      setSavedSigns(savedSigns.filter((id) => id !== signId));
    } else {
      setSavedSigns([...savedSigns, signId]);
    }
  };

  return (
    <HastivoUserLayout title={t.islExplorerTitle} subtitle={t.islExplorerSubtitle}>
      <div className="mb-6">
        <AnimatedHeading as="h1" className="font-heading text-3xl font-bold text-foreground">
          {t.islExplorerTitle}
        </AnimatedHeading>
        <p className="font-sans text-sm text-text-2 mt-1">
          Explore certified Indian Sign Language vocabulary signs, definitions, and 3D avatar
          gesture demonstrations in {meta.name}.
        </p>
      </div>

      {/* Search */}
      <div className="mb-8">
        <GlassInput
          placeholder={t.searchSignsPlaceholder}
          icon={Search}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full"
        />
      </div>

      <div className="mb-4 flex items-center gap-2 text-xs text-text-2">
        <span>Results:</span>
        <CountBadge count={filteredSigns.length} />
      </div>

      {/* Vocabulary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSigns.map((sign) => {
          const isSaved = savedSigns.includes(sign.id);
          return (
            <GlassCard
              borderBeam={true}
              key={sign.id}
              className="flex flex-col justify-between group hover:border-coral transition-colors"
              onClick={() => setSelectedSign(sign)}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-coral/15 text-coral text-[11px] font-bold">
                    {sign.category || "General"}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSave(sign.id);
                    }}
                    className="p-1 rounded-lg text-text-3 hover:text-coral"
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-4 h-4 text-coral" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <h3 className="font-heading text-xl font-bold text-foreground mb-1">{sign.name}</h3>
                <p className="font-sans text-xs text-text-2 line-clamp-2">{sign.meaning}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/60 flex justify-end">
                <span className="text-xs text-blue group-hover:underline font-medium">
                  {t.watchDemo}
                </span>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Sign Demonstration Modal */}
      <GlassModal
        isOpen={Boolean(selectedSign)}
        onClose={() => setSelectedSign(null)}
        title={selectedSign?.name}
        description={selectedSign?.meaning}
        size="lg"
      >
        <div className="h-80 rounded-2xl overflow-hidden bg-black border border-border/80 my-4 relative flex items-center justify-center">
          {selectedSign?.videoUrl ? (
            <video
              key={selectedSign.id}
              src={selectedSign.videoUrl}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-xs text-text-3">No MP4 video available for this sign.</span>
          )}
        </div>
      </GlassModal>
    </HastivoUserLayout>
  );
}
