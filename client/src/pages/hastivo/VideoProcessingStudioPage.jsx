import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  LayoutDashboard,
  UploadCloud,
  Cpu,
  FileEdit,
  UserCheck,
  Layers,
  Film,
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { UniversalTutorialGate } from "@/components/tutorial/UniversalTutorialGate";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";
import { logStudioActivity } from "@/services/activity/ipActivityService";
import { useLanguage } from "@/hooks/useLanguage";
import { AiLoader, Alert, AnimatedStepper, Badge, CountBadge } from "@/components/ui/smoothui";

// Studio Sub-Components
import StudioNavbar from "@/components/video-studio/StudioNavbar";
import VideoUploadTrimmer from "@/components/video-studio/VideoUploadTrimmer";
import AIAnalysisWorkspace from "@/components/video-studio/AIAnalysisWorkspace";
import TranscriptEditor from "@/components/video-studio/TranscriptEditor";
import AvatarMotionStudio from "@/components/video-studio/AvatarMotionStudio";
import ExportCenter from "@/components/video-studio/ExportCenter";
import VideoLibrary from "@/components/video-studio/VideoLibrary";

export default function VideoProcessingStudioPage() {
  const { currentLang } = useLanguage();

  // Navigation State: 'overview' | 'upload' | 'analysis' | 'editor' | 'avatar' | 'batch' | 'library' | 'export'
  const [activeTab, setActiveTab] = useState("overview");

  // Job and Processing State
  const [activeJob, setActiveJob] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState("");
  const [jobError, setJobError] = useState(null);
  const [videoHistory, setVideoHistory] = useState([]);

  // Fetch History on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/v1/video/history");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setVideoHistory(data);
          // Set latest job as active if none set
          if (!activeJob && data.length > 0) {
            setActiveJob(data[0]);
          }
        }
      }
    } catch {}
  };

  // Poll active job status
  useEffect(() => {
    let interval = null;
    if (activeJob?.jobId && isProcessing) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/v1/video/jobs/${activeJob.jobId}`);
          if (!res.ok) return;
          const data = await res.json();
          if (data?.job) {
            setUploadProgress(data.job.progress || 0);
            setCurrentStage(data.job.stage || "Processing...");
            setActiveJob(data.job);

            if (data.job.status === "COMPLETED") {
              setIsProcessing(false);
              fetchHistory();
              clearInterval(interval);
              // Switch to AI analysis tab on completion
              setActiveTab("analysis");
            } else if (data.job.status === "FAILED") {
              setIsProcessing(false);
              setJobError(data.job.error || "Video processing failed.");
              clearInterval(interval);
            }
          }
        } catch (err) {
          console.error("Job polling error", err);
        }
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [activeJob?.jobId, isProcessing]);

  // Handle Pipeline Trigger from Uploader
  const handleStartPipeline = async (payload) => {
    setIsProcessing(true);
    setUploadProgress(10);
    setCurrentStage("Uploading video container to Cloudinary...");
    setJobError(null);

    try {
      const res = await fetch("/api/v1/video/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data?.success) {
        setActiveJob(data.job);
        setUploadProgress(25);
        setCurrentStage("Extracting video frames and initializing BiLSTM...");
        logStudioActivity("video_processing", {
          title: `Video Intelligence: ${payload.filename}`,
          summary: `Mode: ${payload.mode} • Target FPS: ${payload.targetFps}`,
          details: { filename: payload.filename, mode: payload.mode, jobId: data.jobId },
          route: "/hastivo/video-studio",
        });
      } else {
        setIsProcessing(false);
        setJobError(data?.message || "Failed to initiate video processing.");
      }
    } catch (err) {
      setIsProcessing(false);
      setJobError(err.message || "Network error while uploading video.");
    }
  };

  return (
    <UniversalTutorialGate featureId="video-studio">
      <HastivoUserLayout
        title="ISL Video Intelligence Studio"
        subtitle="Enterprise Multimodal Indian Sign Language Video Analysis & Kinematic Avatar Synthesis"
        featureId="video-studio"
        showFooter={false}
      >
        <div className="w-full space-y-6 pb-12">
          {/* Top Navigation Bar */}
          <StudioNavbar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            counts={{ historyCount: videoHistory.length }}
          />

          {/* Global Error Banner */}
          {jobError && (
            <Alert variant="destructive" className="mb-4 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>{jobError}</span>
              </div>
              <button
                onClick={() => setJobError(null)}
                className="text-xs hover:underline font-semibold"
              >
                Dismiss
              </button>
            </Alert>
          )}

          {/* Pipeline Progression Stepper */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <AnimatedStepper
              currentStep={
                activeTab === "upload"
                  ? 0
                  : activeTab === "analysis"
                    ? 1
                    : activeTab === "avatar"
                      ? 2
                      : activeTab === "export"
                        ? 3
                        : 0
              }
              steps={[
                { label: "Upload" },
                { label: "AI Analysis" },
                { label: "Avatar Motion" },
                { label: "Export" },
              ]}
            />
            <div className="flex items-center gap-3">
              {isProcessing && <AiLoader />}
              {uploadProgress > 0 && <CountBadge count={uploadProgress} />}
              <Badge variant={isProcessing ? "default" : "secondary"}>
                {isProcessing ? currentStage || "Processing" : "Studio Ready"}
              </Badge>
            </div>
          </div>

          {/* Tab Content Display */}
          <div className="min-h-[500px]">
            {/* TAB 1: STUDIO OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Hero Banner */}
                <GlassPanel
                  elevation="z2"
                  className="rounded-[32px] p-8 bg-gradient-to-br from-white/[0.08] via-surface/40 to-black/40 border border-white/15 backdrop-blur-3xl shadow-2xl space-y-4"
                >
                  <div className="max-w-2xl space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-coral/15 border border-coral/30 text-coral text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Cloudinary Stored • MediaPipe BiLSTM ISL</span>
                    </div>
                    <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground">
                      Video Intelligence & Translation Studio
                    </h2>
                    <p className="font-sans text-sm text-text-2 leading-relaxed">
                      Convert recorded video files between Indian Sign Language gestures and natural
                      spoken speech. Extract 3D skeletal landmarks, edit timestamped glosses, and
                      preview kinematic avatar synthesis.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <GlassButton
                      variant="primary"
                      icon={UploadCloud}
                      onClick={() => setActiveTab("upload")}
                      className="bg-coral text-charcoal font-bold text-xs px-5 py-2.5 shadow-lg shadow-coral/25"
                    >
                      Start New Translation
                    </GlassButton>
                    {activeJob && (
                      <GlassButton
                        variant="secondary"
                        icon={Cpu}
                        onClick={() => setActiveTab("analysis")}
                        className="text-xs px-4 py-2.5"
                      >
                        Open Active Analysis
                      </GlassButton>
                    )}
                  </div>
                </GlassPanel>

                {/* Quick Workflow Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div
                    onClick={() => setActiveTab("upload")}
                    className="p-6 rounded-[28px] bg-surface/50 border border-white/10 hover:border-coral/40 transition-all cursor-pointer space-y-3 group"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-coral/20 text-coral flex items-center justify-center">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading font-bold text-base text-foreground group-hover:text-coral transition-colors">
                      1. Video Intake & Trimming
                    </h3>
                    <p className="text-xs text-text-3 leading-relaxed">
                      Upload MP4, WebM, or MOV files with drag-and-drop, automated orientation
                      detection, and segment trimming.
                    </p>
                  </div>

                  <div
                    onClick={() => setActiveTab("analysis")}
                    className="p-6 rounded-[28px] bg-surface/50 border border-white/10 hover:border-emerald-400/40 transition-all cursor-pointer space-y-3 group"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading font-bold text-base text-foreground group-hover:text-emerald-400 transition-colors">
                      2. AI Frame Analysis
                    </h3>
                    <p className="text-xs text-text-3 leading-relaxed">
                      Inspect frame-accurate 3D hand and pose landmarks, confidence metrics, and
                      segmented gesture timelines.
                    </p>
                  </div>

                  <div
                    onClick={() => setActiveTab("avatar")}
                    className="p-6 rounded-[28px] bg-surface/50 border border-white/10 hover:border-indigo-400/40 transition-all cursor-pointer space-y-3 group"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading font-bold text-base text-foreground group-hover:text-indigo-400 transition-colors">
                      3. Kinematic Avatar Motion
                    </h3>
                    <p className="text-xs text-text-3 leading-relaxed">
                      Replay gestures using 3D Mixamo avatars side-by-side with the original video
                      playback.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: NEW TRANSLATION */}
            {activeTab === "upload" && (
              <VideoUploadTrimmer
                onStartPipeline={handleStartPipeline}
                isProcessing={isProcessing}
                uploadProgress={uploadProgress}
                currentStage={currentStage}
              />
            )}

            {/* TAB 3: AI ANALYSIS WORKSPACE */}
            {activeTab === "analysis" && (
              <AIAnalysisWorkspace
                activeJob={activeJob}
                onSeekTime={(t) => {}}
                onUpdateGlosses={(glosses) =>
                  setActiveJob((prev) => ({ ...prev, glossSequence: glosses }))
                }
              />
            )}

            {/* TAB 4: TRANSCRIPT & GLOSS EDITOR */}
            {activeTab === "editor" && (
              <TranscriptEditor
                activeJob={activeJob}
                onSaveTranscript={(updated) => setActiveJob(updated)}
              />
            )}

            {/* TAB 5: AVATAR MOTION STUDIO */}
            {activeTab === "avatar" && (
              <AvatarMotionStudio activeJob={activeJob} onSeekTime={(t) => {}} />
            )}

            {/* TAB 6: BATCH QUEUE */}
            {activeTab === "batch" && (
              <GlassPanel
                elevation="z2"
                className="rounded-[32px] p-8 text-center space-y-4 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl"
              >
                <Layers className="w-10 h-10 mx-auto text-coral opacity-60" />
                <h3 className="font-heading text-xl font-bold text-foreground">
                  Batch Video Queue
                </h3>
                <p className="text-xs text-text-3 max-w-md mx-auto leading-relaxed">
                  Sequential and parallel batch processing allows translating multiple educational
                  or broadcast sign videos in the background.
                </p>
                <GlassButton
                  variant="primary"
                  onClick={() => setActiveTab("upload")}
                  className="bg-coral text-charcoal font-bold text-xs"
                >
                  Enqueue Video File
                </GlassButton>
              </GlassPanel>
            )}

            {/* TAB 7: VIDEO LIBRARY */}
            {activeTab === "library" && (
              <VideoLibrary
                history={videoHistory}
                activeJobId={activeJob?.jobId}
                onSelectJob={(job) => {
                  setActiveJob(job);
                  setActiveTab("analysis");
                }}
              />
            )}

            {/* TAB 8: EXPORT CENTER */}
            {activeTab === "export" && <ExportCenter activeJob={activeJob} />}
          </div>
        </div>
      </HastivoUserLayout>
    </UniversalTutorialGate>
  );
}
