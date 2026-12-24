import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Sparkles,
  Camera,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  Video,
  Award,
  Search,
  Filter,
  Check,
  ChevronRight,
  ArrowRight,
  Clock,
  Layers,
  GraduationCap,
  Eye,
  Volume2,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { SpatialLandmarkCanvas } from "@/components/common/SpatialLandmarkCanvas";
import { AnimatedStepper, Badge, CountBadge } from "@/components/ui/smoothui";
import { AvatarScene } from "../../../../avatar-3d/AvatarScene.jsx";
import { useLanguage } from "@/hooks/useLanguage";

export default function ISLLearningStudioPage() {
  const navigate = useNavigate();
  const { translate } = useLanguage();

  // Courses & Lexicon State
  const [courses, setCourses] = useState([]);
  const [vocabulary, setVocabulary] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("courses"); // 'courses' | 'vocabulary' | 'videos'

  // ISL Dataset MP4 Videos State
  const [islVideos, setIslVideos] = useState([]);
  const [videoSearch, setVideoSearch] = useState("");
  const [videosLoading, setVideosLoading] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);

  // Active Lesson State
  const [activeLesson, setActiveLesson] = useState(null);
  const [lessonComplete, setLessonComplete] = useState(false);

  // Camera Sign Practice State
  const [practiceWord, setPracticeWord] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [practiceStatus, setPracticeStatus] = useState("idle"); // 'idle' | 'tracking' | 'success' | 'retry'
  const [recognitionFeedback, setRecognitionFeedback] = useState("");
  const [practiceConfidence, setPracticeConfidence] = useState(0);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (activeTab !== "videos") return;
    let cancelled = false;
    setVideosLoading(true);
    const params = new URLSearchParams({ limit: "24" });
    if (videoSearch.trim()) params.set("search", videoSearch.trim());
    fetch(`/api/v1/learn/isl-videos?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data?.success) {
          setIslVideos(data.videos || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setVideosLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, videoSearch]);

  // Fetch Courses & Vocabulary Lexicon
  useEffect(() => {
    fetch("/api/v1/learn/courses")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.courses) setCourses(d.courses);
      })
      .catch(() => {});

    fetch("/api/v1/learn/vocabulary")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.vocabulary?.length) {
          setVocabulary(d.vocabulary);
        }
      })
      .catch(() => {});
  }, []);

  // Filtered Vocabulary List
  const filteredVocabulary = vocabulary.filter((v) => {
    if (selectedCategory !== "All" && v.category.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        v.word.toLowerCase().includes(q) ||
        v.gloss.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Start Camera for ISL Gesture Practice
  const startCameraPractice = async (wordObj) => {
    setPracticeWord(wordObj);
    setPracticeStatus("tracking");
    setRecognitionFeedback(
      `Position your hands in front of the camera and form the sign for "${wordObj.word}"`,
    );
    setPracticeConfidence(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);

      // Capture real frame from webcam and verify against sign recognition API
      const verifyCapturedFrame = async () => {
        if (!videoRef.current || !streamRef.current) return;
        const video = videoRef.current;
        if (video.readyState < 2) {
          setPracticeStatus("retry");
          setRecognitionFeedback("Camera stream not ready. Please try again.");
          return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const frameDataUrl = canvas.toDataURL("image/jpeg", 0.8);

        try {
          const res = await fetch("/api/v1/sign/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              image: frameDataUrl,
              expectedWord: wordObj.word,
            }),
          });

          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }

          const result = await res.json();
          const predicted = (result?.prediction || result?.word || "").trim();
          const confidence = Number(result?.confidence ?? 0);
          setPracticeConfidence(confidence);

          const isMatch =
            predicted.toLowerCase() === wordObj.word.toLowerCase() &&
            confidence >= 0.65;

          if (isMatch) {
            setPracticeStatus("success");
            setRecognitionFeedback(
              `Verified! "${predicted}" matched with ${Math.round(confidence * 100)}% confidence.`,
            );
            fetch("/api/v1/learn/practice-record", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                word: wordObj.word,
                category: wordObj.category,
                confidence,
                passed: true,
              }),
            }).catch(() => {});
          } else {
            setPracticeStatus("retry");
            setRecognitionFeedback(
              predicted
                ? `Detected "${predicted}" (${Math.round(confidence * 100)}%). Try forming "${wordObj.word}" clearly.`
                : `Could not verify "${wordObj.word}". Adjust lighting/hand position and retry.`,
            );
          }
        } catch {
          setPracticeStatus("retry");
          setPracticeConfidence(0);
          setRecognitionFeedback(
            "Sign recognition service unavailable. Ensure the backend API is running to verify gestures.",
          );
        }
      };

      setTimeout(verifyCapturedFrame, 1800);
    } catch (e) {
      console.warn("Camera practice error:", e);
      setCameraActive(false);
      setPracticeStatus("retry");
      setRecognitionFeedback("Camera access required for live gesture verification.");
    }
  };

  const stopCameraPractice = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setPracticeWord(null);
    setPracticeStatus("idle");
  };

  return (
    <HastivoUserLayout
      title="ISL Learning Studio"
      subtitle="Interactive Indian Sign Language education, verified vocabulary, and live camera practice"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <AnimatedStepper
          currentStep={0}
          steps={[
            { label: "Select Course" },
            { label: "Practice Signs" },
            { label: "Camera Mastery" },
          ]}
        />
        <div className="flex items-center gap-2">
          <CountBadge count={courses.length} />
          <Badge variant="secondary">ISL Studio</Badge>
        </div>
      </div>
      <div className="w-full space-y-8">
        {/* ══════════════════════════════════════════════════════════════ */}
        {/* HEADER & NAVIGATION TABS                                       */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <GlassPanel
          elevation="z2"
          className="rounded-[32px] p-6 sm:p-8 bg-white/[0.08] dark:bg-black/40 border border-white/15 backdrop-blur-3xl shadow-2xl relative overflow-hidden"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-coral/10 border border-coral/20 text-coral text-xs font-mono font-semibold">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Verified ISL Curriculum</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Interactive ISL Learning Studio
              </h1>
              <p className="text-xs sm:text-sm text-text-2 max-w-xl">
                Master Indian Sign Language with 3D avatar kinematics, structured course tracks, and
                real-time camera gesture recognition.
              </p>
            </div>

            <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-surface/50 border border-white/10 text-xs">
              <button
                onClick={() => setActiveTab("courses")}
                className={`px-4 py-2 rounded-xl transition-all ${
                  activeTab === "courses"
                    ? "bg-coral text-charcoal font-bold shadow-md"
                    : "text-text-2 hover:text-foreground"
                }`}
              >
                Structured Courses
              </button>
              <button
                onClick={() => setActiveTab("vocabulary")}
                className={`px-4 py-2 rounded-xl transition-all ${
                  activeTab === "vocabulary"
                    ? "bg-coral text-charcoal font-bold shadow-md"
                    : "text-text-2 hover:text-foreground"
                }`}
              >
                Vocabulary Explorer
              </button>
              <button
                onClick={() => setActiveTab("videos")}
                className={`px-4 py-2 rounded-xl transition-all ${
                  activeTab === "videos"
                    ? "bg-coral text-charcoal font-bold shadow-md"
                    : "text-text-2 hover:text-foreground"
                }`}
              >
                Dataset Videos (MP4)
              </button>
            </div>
          </div>
        </GlassPanel>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* TAB 1: STRUCTURED COURSES & LESSONS                            */}
        {/* ══════════════════════════════════════════════════════════════ */}
        {activeTab === "courses" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map((course) => (
                <GlassCard
                  key={course.id}
                  elevation="z2"
                  className="rounded-[32px] p-6 sm:p-7 border border-white/10 space-y-4 hover:border-coral/40 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-300 font-mono text-xs font-semibold">
                        {course.level} Level
                      </span>
                      <span className="text-xs font-mono text-text-3 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {course.estimatedHours} Hours
                      </span>
                    </div>

                    <h3 className="font-heading text-xl font-bold text-foreground">
                      {course.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-text-2 leading-relaxed">
                      {course.description}
                    </p>

                    {/* Lesson Items */}
                    <div className="space-y-2 pt-2 border-t border-white/5">
                      <span className="text-[10px] uppercase font-mono text-text-3 font-semibold block">
                        Included Lessons ({course.lessons.length})
                      </span>
                      {course.lessons.map((les) => (
                        <div
                          key={les.id}
                          onClick={() => {
                            setActiveLesson(les);
                            setLessonComplete(false);
                          }}
                          className="p-3 rounded-2xl bg-surface/40 hover:bg-surface/80 border border-white/5 flex items-center justify-between cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <BookOpen className="w-4 h-4 text-coral shrink-0" />
                            <span className="text-xs font-medium text-foreground">{les.title}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-text-3" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5">
                    <GlassButton
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setActiveLesson(course.lessons[0]);
                        setLessonComplete(false);
                      }}
                      className="w-full bg-coral text-charcoal font-bold text-xs py-2.5"
                    >
                      Start Course Track
                    </GlassButton>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* TAB 2: INTERACTIVE ISL VOCABULARY EXPLORER                     */}
        {/* ══════════════════════════════════════════════════════════════ */}
        {activeTab === "vocabulary" && (
          <div className="space-y-6">
            {/* Search & Category Pills */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-3" />
                <input
                  type="text"
                  placeholder="Search ISL words, categories, or handshapes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-surface/50 border border-white/10 text-xs sm:text-sm text-foreground focus:outline-none focus:border-coral/60"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {["All", "Greetings", "Everyday", "Family", "Emergency", "Healthcare"].map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                        selectedCategory === cat
                          ? "bg-coral text-charcoal font-bold shadow-sm"
                          : "bg-surface/40 text-text-2 hover:bg-surface"
                      }`}
                    >
                      {cat}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Vocabulary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVocabulary.map((vocab) => (
                <GlassCard
                  key={vocab.id}
                  elevation="z2"
                  className="rounded-[28px] p-5 border border-white/10 space-y-3 flex flex-col justify-between hover:border-coral/40 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-300 font-mono text-[10px] font-bold">
                        {vocab.category}
                      </span>
                      <span className="text-[10px] font-mono text-text-3">{vocab.difficulty}</span>
                    </div>

                    <h4 className="font-heading text-lg font-bold text-foreground">{vocab.word}</h4>
                    <p className="text-xs text-text-2 leading-relaxed">{vocab.handshape}</p>
                    <p className="text-[11px] text-text-3 italic">"{vocab.exampleUsage}"</p>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                    <GlassButton
                      variant="primary"
                      size="sm"
                      icon={Camera}
                      onClick={() => startCameraPractice(vocab)}
                      className="flex-1 bg-coral text-charcoal font-bold text-xs py-2"
                    >
                      Practice Sign
                    </GlassButton>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* TAB 3: ISL DATASET MP4 VIDEOS                                  */}
        {/* ══════════════════════════════════════════════════════════════ */}
        {activeTab === "videos" && (
          <div className="space-y-6">
            <GlassPanel
              elevation="z1"
              className="rounded-3xl p-4 sm:p-6 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-text-3 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={videoSearch}
                  onChange={(e) => setVideoSearch(e.target.value)}
                  placeholder="Search ISL dataset MP4 videos by word or gloss..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-surface/60 border border-white/10 text-xs sm:text-sm text-foreground placeholder:text-text-3 focus:outline-none focus:border-coral/50"
                />
              </div>
              <span className="text-xs font-mono text-text-3">
                {videosLoading ? "Loading dataset..." : `${islVideos.length} MP4 clips shown`}
              </span>
            </GlassPanel>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {islVideos.map((vid) => (
                <GlassCard
                  key={vid.id}
                  elevation="z2"
                  className="rounded-[28px] p-5 border border-white/10 space-y-3 hover:border-coral/40 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="aspect-video rounded-2xl overflow-hidden bg-black/70 border border-white/10">
                      <video
                        src={vid.videoUrl}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <h3 className="font-heading text-base font-bold text-foreground capitalize truncate">
                        {vid.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-300 font-mono text-[10px]">
                        {vid.split}
                      </span>
                    </div>
                    {vid.glossSequence?.length > 0 && (
                      <p className="text-[11px] font-mono text-text-3 truncate">
                        Gloss: {vid.glossSequence.join(" ")}
                      </p>
                    )}
                  </div>
                  <GlassButton
                    variant="primary"
                    size="sm"
                    icon={Play}
                    onClick={() => setActiveVideo(vid)}
                    className="w-full bg-coral text-charcoal font-bold text-xs py-2"
                  >
                    Open in Studio Player
                  </GlassButton>
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {/* MP4 STUDIO PLAYER MODAL */}
        <AnimatePresence>
          {activeVideo && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-3xl bg-charcoal/95 border border-white/20 rounded-[32px] p-6 sm:p-8 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <span className="text-xs font-mono uppercase text-teal-400 font-bold block">
                      ISL Dataset MP4 Reference
                    </span>
                    <h3 className="font-heading text-xl font-bold text-foreground capitalize">
                      {activeVideo.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => setActiveVideo(null)}
                    className="p-1 rounded-full text-text-3 hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
                  <video
                    src={activeVideo.videoUrl}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-contain"
                  />
                </div>
                {activeVideo.glossSequence?.length > 0 && (
                  <p className="text-xs font-mono text-text-2">
                    Gloss Sequence: {activeVideo.glossSequence.join(" ")}
                  </p>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* INTERACTIVE LESSON MODAL PLAYER                               */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <AnimatePresence>
          {activeLesson && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-6xl bg-charcoal/95 border border-white/20 rounded-[32px] p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs font-mono uppercase text-teal-400 font-bold block">
                      Interactive ISL Lesson
                    </span>
                    <h3 className="font-heading text-xl font-bold text-foreground">
                      {activeLesson.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => setActiveLesson(null)}
                    className="p-1 rounded-full text-text-3 hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>

                {/* 3D Avatar Demonstration */}
                <div className="space-y-2">
                  <span className="text-xs font-mono uppercase text-text-3 font-semibold">
                    3D Avatar Demonstration
                  </span>
                  <div className="h-64 rounded-2xl overflow-hidden border border-white/10 bg-slate-50">
                    <AvatarScene
                      key={activeLesson.id}
                      text={(activeLesson.tokens || ["hello"]).join(" ")}
                      isPlaying={true}
                    />
                  </div>
                </div>

                {/* Lesson Content & Objectives */}
                <div className="space-y-3">
                  <p className="text-sm text-text-2 leading-relaxed">{activeLesson.content}</p>
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/5 space-y-2 text-xs">
                    <span className="font-mono uppercase text-coral font-bold block">
                      Learning Objectives:
                    </span>
                    <ul className="list-disc pl-5 space-y-1 text-text-2">
                      {activeLesson.objectives.map((obj, i) => (
                        <li key={i}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Footer Complete Button */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="text-xs text-text-3">
                    Tokens: {activeLesson.tokens.join(", ")}
                  </span>
                  <GlassButton
                    variant="primary"
                    size="sm"
                    icon={Check}
                    onClick={() => {
                      setLessonComplete(true);
                      fetch("/api/v1/learn/practice-record", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          lessonId: activeLesson.id,
                          courseId: "course_isl_101",
                        }),
                      }).catch(() => {});
                    }}
                    className="bg-emerald-500 text-charcoal font-bold text-xs px-5 py-2.5"
                  >
                    {lessonComplete ? "Lesson Completed!" : "Mark Lesson Complete"}
                  </GlassButton>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* CAMERA-BASED SIGN PRACTICE MODAL                               */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <AnimatePresence>
          {practiceWord && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-6xl bg-charcoal/95 border border-white/20 rounded-[32px] p-6 sm:p-8 shadow-2xl space-y-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs font-mono uppercase text-coral font-bold block">
                      Camera-Based Gesture Verification
                    </span>
                    <h3 className="font-heading text-xl font-bold text-foreground">
                      Practice: "{practiceWord.word}"
                    </h3>
                  </div>
                  <button
                    onClick={stopCameraPractice}
                    className="p-1 rounded-full text-text-3 hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  {/* Left: Live Camera Viewport with Kinetic Hand Landmarks */}
                  <div className="relative rounded-2xl aspect-[4/3] bg-black border border-white/10 overflow-hidden shadow-inner flex items-center justify-center">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />

                    <SpatialLandmarkCanvas
                      videoRef={videoRef}
                      isActive={cameraActive}
                      activeSign={practiceWord.word}
                    />

                    {/* Feedback Status Pill */}
                    <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/20 text-white font-mono text-xs flex items-center justify-between">
                      <span>Status: {practiceStatus.toUpperCase()}</span>
                      <span className="text-teal-400 font-bold">
                        {practiceConfidence > 0
                          ? `${(practiceConfidence * 100).toFixed(0)}% Match`
                          : "Tracking..."}
                      </span>
                    </div>
                  </div>

                  {/* Right: Reference Sign Instructions & Actionable Feedback */}
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                      <span className="text-xs font-mono uppercase text-text-3 font-semibold block">
                        Reference Instructions
                      </span>
                      <p className="text-sm font-semibold text-foreground">
                        {practiceWord.handshape}
                      </p>
                      <p className="text-xs text-text-2">{practiceWord.movement}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/20 space-y-1">
                      <span className="text-xs font-mono uppercase text-teal-400 font-semibold block">
                        Actionable Feedback
                      </span>
                      <p className="text-xs font-medium text-teal-200">{recognitionFeedback}</p>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <GlassButton variant="secondary" size="sm" onClick={stopCameraPractice}>
                        Finish Practice
                      </GlassButton>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </HastivoUserLayout>
  );
}
