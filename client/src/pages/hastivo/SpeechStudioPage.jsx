import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { AiLoader, AiOrbFace, AiResponse, Badge, WaveText, BottomUpLetters, SiriOrb, SmoothButton } from "@/components/ui/smoothui";
import React, { useState } from "react";
import { Mic, MicOff, Volume2, Play, Square, RotateCcw } from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";
import { useLanguage } from "@/hooks/useLanguage";
import { logStudioActivity } from "@/services/activity/ipActivityService";

export default function SpeechStudioPage() {
  const { currentLang, t, meta, spokenLanguageCode, ttsLanguageCode } = useLanguage();
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [synthText, setSynthText] = useState("");
  const recognitionRef = React.useRef(null);

  const toggleRecording = () => {
    if (!recording) {
      if (typeof window !== "undefined") {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          try {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = true;
            recognition.lang = spokenLanguageCode || (meta?.code ? `${meta.code}-IN` : "en-IN");

            recognition.onresult = (event) => {
              let text = "";
              for (let i = 0; i < event.results.length; i++) {
                text += event.results[i][0].transcript;
              }
              const clean = text.trim();
              if (clean) {
                setTranscript(clean);
                logStudioActivity("speech_studio", {
                  title: "Speech to Text Transcription",
                  summary: clean,
                  details: { language: currentLang, mode: "speech_to_text" },
                  route: "/hastivo/speech",
                });
              }
            };

            recognition.onend = () => {
              setRecording(false);
            };

            recognitionRef.current = recognition;
            recognition.start();
            setRecording(true);
            return;
          } catch (e) {
            console.warn("Speech recognition error:", e);
          }
        }
      }
      setRecording(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setRecording(false);
    }
  };

  const speakText = () => {
    if (!synthText.trim() || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(synthText);
    utter.lang = ttsLanguageCode || (meta?.code ? `${meta.code}-IN` : "en-IN");
    window.speechSynthesis.speak(utter);
    logStudioActivity("speech_studio", {
      title: "Text to Speech Synthesis",
      summary: synthText.length > 60 ? `${synthText.substring(0, 60)}...` : synthText,
      details: { text: synthText, language: currentLang, mode: "text_to_speech" },
      route: "/hastivo/speech",
    });
  };

  return (
    <HastivoUserLayout title={t.speechTitle} subtitle={t.speechSubtitle}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <AnimatedHeading as="h1" className="font-heading text-3xl font-bold text-foreground">
            {t.speechTitle}
          </AnimatedHeading>
          <p className="font-sans text-sm text-text-2 mt-1">
            Convert speech audio into accessible text transcripts, or synthesize written sentences
            into expressive natural speech voices in {meta.name}.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <AiOrbFace size={32} />
          {recording && <AiLoader />}
          <Badge variant={recording ? "default" : "secondary"}>
            {recording ? "Listening" : "Ready"}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Speech-to-Text */}
        <GlassPanel elevation="z2" className="p-6">
          <h2 className="font-heading text-xl font-bold text-foreground mb-4">
            Speech-to-Text (STT) — {meta.nativeName}
          </h2>

          <div
            dir={meta.dir}
            className="min-h-[140px] p-4 rounded-2xl bg-surface/50 border border-border/70 text-sm font-sans text-foreground mb-4"
          >
            {transcript ? (
              <AiResponse>{transcript}</AiResponse>
            ) : (
              <span className="text-text-3 italic">
                Click record and speak into your microphone in {meta.name}...
              </span>
            )}
          </div>

          <GlassButton
            magnetic={true}
            variant={recording ? "danger" : "primary"}
            icon={recording ? Square : Mic}
            onClick={toggleRecording}
          >
            {recording ? t.stopRecording : t.startRecording}
          </GlassButton>
        </GlassPanel>

        {/* Right: Text-to-Speech */}
        <GlassPanel elevation="z2" className="p-6">
          <h2 className="font-heading text-xl font-bold text-foreground mb-4">
            Text-to-Speech (TTS) — {meta.name} Voice
          </h2>

          <textarea
            dir={meta.dir}
            rows={4}
            value={synthText}
            onChange={(e) => setSynthText(e.target.value)}
            className="w-full rounded-2xl bg-surface/50 border border-border/70 p-4 text-sm font-sans text-foreground outline-none focus:border-blue mb-4"
          />

          <GlassButton magnetic={true} variant="secondary" icon={Volume2} onClick={speakText}>
            {t.synthesizeVoice}
          </GlassButton>
        </GlassPanel>
      </div>
    </HastivoUserLayout>
  );
}
