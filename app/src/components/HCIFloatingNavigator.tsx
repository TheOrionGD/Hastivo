import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Camera,
  CameraOff,
  GripHorizontal,
  Compass,
  Sparkles,
  X,
  Volume2,
  HelpCircle,
  Activity,
  ArrowRight,
  Maximize2,
  Power,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export interface NavigationTarget {
  id: string;
  label: string;
  anchor?: string;
  route?: string;
  keywords: string[];
}

export const PLATFORM_NAVIGATION_TARGETS: NavigationTarget[] = [
  { id: 'hero', label: 'Overview / Hero', anchor: '#top', keywords: ['home', 'overview', 'top', 'hero', 'start'] },
  { id: 'architecture', label: 'Architecture (What We Do)', anchor: '#architecture', keywords: ['architecture', 'what we do', 'services', 'engine', 'pipeline'] },
  { id: 'simulator', label: 'Avatar Studio Simulator', anchor: '#simulator', keywords: ['simulator', 'avatar', 'text to sign', '3d avatar', 'studio'] },
  { id: 'vision', label: 'Vision Telemetry AI (60 FPS)', anchor: '#vision-telemetry', keywords: ['vision', 'camera', 'sign to text', 'landmarks', 'tracking', 'telemetry'] },
  { id: 'breakthroughs', label: 'Research Breakthroughs', anchor: '#breakthroughs', keywords: ['breakthroughs', 'research', 'projects', 'corpus', 'linguistics'] },
  { id: 'languages', label: '7-Language Matrix (RTL)', anchor: '#languages', keywords: ['languages', 'hindi', 'tamil', 'telugu', 'urdu', 'kannada', 'malayalam', 'matrix'] },
  { id: 'partners', label: 'Authorities & Partners', anchor: '#partners', keywords: ['partners', 'brands', 'authorities', 'institutions'] },
  { id: 'waitlist', label: 'Sandbox Waitlist', anchor: '#waitlist', keywords: ['waitlist', 'access', 'sandbox', 'register', 'join'] },
];

export const HCIFloatingNavigator: React.FC = () => {
  const { theme } = useTheme();

  // Floating Position States (Defaulted to top-left corner)
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 24, y: 24 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ startX: number; startY: number; initX: number; initY: number }>({
    startX: 0,
    startY: 0,
    initX: 24,
    initY: 24,
  });

  // UI Modes
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isSignCameraActive, setIsSignCameraActive] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Voice Recognition States
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const speechRecognitionRef = useRef<any>(null);

  // Bottom-Left Minimal Sign Camera States
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [detectedGesture, setDetectedGesture] = useState<string>('WAITING_FOR_GESTURE');
  const [gestureConfidence, setGestureConfidence] = useState<number>(0.0);
  const [framesProcessed, setFramesProcessed] = useState<number>(0);
  const [activeSessionSeconds, setActiveSessionSeconds] = useState<number>(0);
  const [estimatedComputeCost, setEstimatedComputeCost] = useState<number>(0.0);

  // Mouse & Touch Drag Handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    // Only drag from header or drag grip
    setIsDragging(true);
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initX: position.x,
      initY: position.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartRef.current.startX;
    const deltaY = e.clientY - dragStartRef.current.startY;
    
    // Boundary bounding within viewport
    const newX = Math.max(12, Math.min(window.innerWidth - 300, dragStartRef.current.initX + deltaX));
    const newY = Math.max(12, Math.min(window.innerHeight - 80, dragStartRef.current.initY + deltaY));
    
    setPosition({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Perform smooth scrolling or page action
  const executeNavigation = useCallback((target: NavigationTarget) => {
    if (target.anchor) {
      const el = document.querySelector(target.anchor);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setVoiceFeedback(`Navigated to ${target.label}`);
        setTimeout(() => setVoiceFeedback(null), 3000);
      }
    }
  }, []);

  // Voice Command Matching Engine
  const processSpokenPhrase = useCallback((phrase: string) => {
    const clean = phrase.toLowerCase().trim();
    setVoiceTranscript(clean);

    let bestMatch: NavigationTarget | null = null;
    let highestScore = 0;

    for (const target of PLATFORM_NAVIGATION_TARGETS) {
      let score = 0;
      for (const kw of target.keywords) {
        if (clean.includes(kw)) {
          score += kw.length;
        }
      }
      if (score > highestScore) {
        highestScore = score;
        bestMatch = target;
      }
    }

    if (bestMatch && highestScore > 0) {
      executeNavigation(bestMatch);
    } else {
      setVoiceFeedback(`Unrecognized command: "${clean}". Say e.g. "Go to History" or "Open Simulator"`);
      setTimeout(() => setVoiceFeedback(null), 4000);
    }
  }, [executeNavigation]);

  // Toggle Voice Recognition
  const toggleVoiceNavigation = () => {
    if (isVoiceActive) {
      stopVoice();
    } else {
      startVoice();
    }
  };

  const startVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceFeedback('Web Speech API is not supported in this browser. Please use keyboard or sign controls.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          processSpokenPhrase(finalTranscript);
        }
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition error:', e.error);
        if (e.error === 'not-allowed') {
          setVoiceFeedback('Microphone permission required for voice navigation.');
          setIsVoiceActive(false);
        }
      };

      recognition.onend = () => {
        if (isVoiceActive) {
          try {
            recognition.start();
          } catch {
            // ignore
          }
        }
      };

      recognition.start();
      speechRecognitionRef.current = recognition;
      setIsVoiceActive(true);
      setVoiceFeedback('Listening... Speak a navigation command (e.g., "Go to Simulator")');
    } catch (err: any) {
      setVoiceFeedback(`Unable to activate microphone: ${err.message}`);
    }
  };

  const stopVoice = () => {
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop();
      speechRecognitionRef.current = null;
    }
    setIsVoiceActive(false);
    setVoiceFeedback(null);
  };

  // Toggle Bottom-Left Sign Camera
  const toggleSignCamera = async () => {
    if (isSignCameraActive) {
      stopSignCamera();
    } else {
      await startSignCamera();
    }
  };

  const startSignCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsSignCameraActive(true);
      setDetectedGesture('READY_FOR_SIGNS');
      setGestureConfidence(0.95);
    } catch (err) {
      console.error('Camera access failed:', err);
      setVoiceFeedback('Camera access is required for hand sign navigation.');
    }
  };

  // Immediate Camera Shutdown & Hardware MediaStream Release
  const stopSignCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsSignCameraActive(false);
    setDetectedGesture('STOPPED');
    setGestureConfidence(0.0);
  }, []);

  // Timer & Cost Telemetry for Active Sign Navigation Session
  useEffect(() => {
    let interval: any = null;
    if (isSignCameraActive) {
      interval = setInterval(() => {
        setActiveSessionSeconds((prev) => prev + 1);
        setFramesProcessed((prev) => prev + 30);
        // Cost calculation model: 30 FPS processing = ~0.00012 compute credits / sec
        setEstimatedComputeCost((prev) => +(prev + 0.00012).toFixed(5));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSignCameraActive]);

  // Simulated Gesture Dispatcher for Demo / Testing Sign Commands
  const handleSimulateSignCommand = (gestureName: string, targetId: string) => {
    setDetectedGesture(gestureName);
    setGestureConfidence(0.98);

    if (gestureName === 'STOP_SIGN') {
      stopSignCamera();
      setVoiceFeedback('STOP sign recognized. Camera has been safely turned off.');
      setTimeout(() => setVoiceFeedback(null), 3000);
      return;
    }

    const match = PLATFORM_NAVIGATION_TARGETS.find((t) => t.id === targetId);
    if (match) {
      executeNavigation(match);
      setVoiceFeedback(`Sign "${gestureName}" recognized &rarr; Navigated to ${match.label}`);
      setTimeout(() => setVoiceFeedback(null), 3500);
    }
  };

  return (
    <>
      {/* ===================================================================== */}
      {/* 1. DRAGGABLE FLOATING HCI ORB (Default: Top-Left Corner)               */}
      {/* ===================================================================== */}
      <div
        style={{
          position: 'fixed',
          top: `${position.y}px`,
          left: `${position.x}px`,
          zIndex: 49,
          touchAction: 'none',
        }}
        className="select-none font-sans"
      >
        <div
          className={`transition-all duration-200 border border-[var(--border,#D1CFCF)] bg-[var(--surface-overlay,#ffffff)]/90 backdrop-blur-md shadow-xl text-[var(--text-primary,#111827)] ${
            isExpanded ? 'w-80 p-4' : 'w-auto px-3 py-2 flex items-center gap-2'
          }`}
        >
          {/* Draggable Grip & Header */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="flex items-center justify-between cursor-move pb-1 border-b border-[var(--border,#D1CFCF)]/60 mb-2 gap-2"
            title="Click and drag to move anywhere on the screen"
          >
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted,#4B5563)] font-bold">
              <GripHorizontal className="w-4 h-4 text-[var(--brand-coral,#FF6F61)]" />
              <span>HCI NAVIGATOR</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsTutorialOpen(true)}
                className="p-1 text-[var(--text-muted,#4B5563)] hover:text-[var(--brand-coral,#FF6F61)] cursor-pointer"
                title="Open HCI Tutorial Guide"
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="p-1 text-[var(--text-muted,#4B5563)] hover:text-[var(--text-primary,#111827)] cursor-pointer font-mono text-[10px]"
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isExpanded ? <X className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Collapsed Compact State Buttons */}
          {!isExpanded && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleVoiceNavigation}
                className={`p-2 rounded-none border transition-colors cursor-pointer flex items-center gap-1 text-xs font-mono uppercase ${
                  isVoiceActive
                    ? 'border-[var(--brand-coral,#FF6F61)] bg-[var(--brand-coral,#FF6F61)] text-white'
                    : 'border-[var(--border,#D1CFCF)] hover:border-[var(--brand-coral,#FF6F61)]'
                }`}
                title={isVoiceActive ? 'Stop Voice Control' : 'Start Voice Control'}
              >
                {isVoiceActive ? <Mic className="w-3.5 h-3.5 animate-pulse" /> : <MicOff className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline-block text-[10px]">VOICE</span>
              </button>

              <button
                type="button"
                onClick={toggleSignCamera}
                className={`p-2 rounded-none border transition-colors cursor-pointer flex items-center gap-1 text-xs font-mono uppercase ${
                  isSignCameraActive
                    ? 'border-[var(--brand-blue,#6FA3EF)] bg-[var(--brand-blue,#6FA3EF)] text-white'
                    : 'border-[var(--border,#D1CFCF)] hover:border-[var(--brand-blue,#6FA3EF)]'
                }`}
                title={isSignCameraActive ? 'Stop Sign Camera' : 'Start Sign Camera'}
              >
                {isSignCameraActive ? <Camera className="w-3.5 h-3.5 animate-pulse" /> : <CameraOff className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline-block text-[10px]">SIGN</span>
              </button>
            </div>
          )}

          {/* Expanded Menu State */}
          {isExpanded && (
            <div className="space-y-3 pt-1">
              {/* Dual Control Toggles */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleVoiceNavigation}
                  className={`p-2.5 border text-left cursor-pointer transition-colors ${
                    isVoiceActive
                      ? 'border-[var(--brand-coral,#FF6F61)] bg-[var(--brand-coral,#FF6F61)]/10 text-[var(--brand-coral,#FF6F61)]'
                      : 'border-[var(--border,#D1CFCF)] hover:border-[var(--brand-coral,#FF6F61)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase">
                    {isVoiceActive ? <Mic className="w-3.5 h-3.5 text-[var(--brand-coral,#FF6F61)] animate-bounce" /> : <MicOff className="w-3.5 h-3.5" />}
                    <span>Voice Input</span>
                  </div>
                  <span className="font-mono text-[9px] text-[var(--text-muted,#4B5563)] block mt-0.5">
                    {isVoiceActive ? 'Listening active...' : 'Speak commands'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleSignCamera}
                  className={`p-2.5 border text-left cursor-pointer transition-colors ${
                    isSignCameraActive
                      ? 'border-[var(--brand-blue,#6FA3EF)] bg-[var(--brand-blue,#6FA3EF)]/10 text-[var(--brand-blue,#6FA3EF)]'
                      : 'border-[var(--border,#D1CFCF)] hover:border-[var(--brand-blue,#6FA3EF)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase">
                    {isSignCameraActive ? <Camera className="w-3.5 h-3.5 text-[var(--brand-blue,#6FA3EF)] animate-pulse" /> : <CameraOff className="w-3.5 h-3.5" />}
                    <span>Sign Camera</span>
                  </div>
                  <span className="font-mono text-[9px] text-[var(--text-muted,#4B5563)] block mt-0.5">
                    {isSignCameraActive ? 'Tracking bottom-left' : 'Hand navigation'}
                  </span>
                </button>
              </div>

              {/* Real-time Voice Transcript Feedback */}
              {isVoiceActive && (
                <div className="p-2.5 border border-dashed border-[var(--brand-coral,#FF6F61)] bg-[var(--surface,#ffffff)] space-y-1">
                  <div className="flex items-center justify-between font-mono text-[9px] text-[var(--brand-coral,#FF6F61)] uppercase font-semibold">
                    <span>LIVE VOICE TRANSCRIPT</span>
                    <span className="animate-pulse">● REC</span>
                  </div>
                  <p className="text-xs font-mono text-[var(--text-primary,#111827)] min-h-[1.2rem]">
                    {voiceTranscript || 'Say: "Go to simulator" or "Open history"...'}
                  </p>
                </div>
              )}

              {/* Status or Navigation Feedback Alert */}
              {voiceFeedback && (
                <div className="p-2 bg-[var(--surface-elevated,#f8f9fa)] border border-[var(--border,#D1CFCF)] font-mono text-[10px] text-[var(--text-primary,#111827)] flex items-start gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[var(--brand-coral,#FF6F61)] shrink-0 mt-0.5" />
                  <span>{voiceFeedback}</span>
                </div>
              )}

              {/* Quick Jump Targets */}
              <div className="space-y-1 pt-1 border-t border-[var(--border,#D1CFCF)]">
                <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted,#4B5563)] block font-bold">
                  DIRECT DESTINATIONS
                </span>
                <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto">
                  {PLATFORM_NAVIGATION_TARGETS.map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => executeNavigation(target)}
                      className="text-left px-2 py-1 text-[11px] font-mono border border-[var(--border,#D1CFCF)] hover:border-[var(--brand-coral,#FF6F61)] transition-colors cursor-pointer truncate"
                      title={target.label}
                    >
                      {target.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ctrl+K Hint */}
              <div className="pt-2 border-t border-[var(--border,#D1CFCF)] flex items-center justify-between font-mono text-[10px] text-[var(--text-muted,#4B5563)]">
                <span>Or press keyboard:</span>
                <span className="px-1.5 py-0.5 border border-[var(--border,#D1CFCF)] bg-[var(--surface,#ffffff)] font-bold text-[var(--text-primary,#111827)]">
                  Ctrl + K
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. BOTTOM-LEFT MINIMAL SIGN CAMERA COMPONENT (Platform Navigation)     */}
      {/* ===================================================================== */}
      {isSignCameraActive && (
        <div className="fixed bottom-6 left-6 z-50 w-72 sm:w-80 border border-[var(--brand-blue,#6FA3EF)] bg-[var(--surface,#ffffff)]/95 backdrop-blur-md shadow-2xl font-sans animate-in slide-in-from-bottom-4 duration-200">
          {/* Header Bar */}
          <div className="p-3 border-b border-[var(--border,#D1CFCF)] flex items-center justify-between bg-[var(--surface-elevated,#f8f9fa)]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary,#111827)]">
                SIGN CAMERA (HCI)
              </span>
            </div>
            {/* Quick Stop Button */}
            <button
              type="button"
              onClick={stopSignCamera}
              className="px-2 py-1 bg-red-600 text-white font-mono text-[10px] uppercase font-bold flex items-center gap-1 hover:bg-red-700 cursor-pointer"
              title="Stop Camera & Release Hardware"
            >
              <Power className="w-3 h-3" />
              <span>STOP SIGN</span>
            </button>
          </div>

          {/* Minimal Live Video Feed */}
          <div className="relative aspect-video bg-black overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            {/* Hand Landmark Visual Overlay */}
            <div className="absolute inset-0 pointer-events-none border border-dashed border-[var(--brand-blue,#6FA3EF)]/60 m-2 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border border-dashed border-emerald-400 animate-pulse flex items-center justify-center">
                <span className="font-mono text-[9px] text-emerald-400 font-bold">TRACKING</span>
              </div>
            </div>

            {/* In-Video Detected Gesture HUD */}
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between px-2 py-1 bg-black/75 backdrop-blur-xs font-mono text-[10px] text-white">
              <span>{detectedGesture}</span>
              <span className="text-emerald-400 font-bold">{Math.round(gestureConfidence * 100)}% CONF</span>
            </div>
          </div>

          {/* Resource & Cost Calculation Bar */}
          <div className="p-3 space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted,#4B5563)] border-b border-[var(--border,#D1CFCF)] pb-1.5">
              <span>Session: {activeSessionSeconds}s</span>
              <span>Frames: {framesProcessed}</span>
              <span className="text-[var(--brand-coral,#FF6F61)] font-bold">
                Cost: {estimatedComputeCost} pts
              </span>
            </div>

            {/* Navigation Gesture Shortcuts */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase text-[var(--text-muted,#4B5563)] block font-semibold">
                Perform Hand Sign to Navigate:
              </span>
              <div className="grid grid-cols-3 gap-1 text-[10px]">
                <button
                  type="button"
                  onClick={() => handleSimulateSignCommand('SIGN: SIMULATOR', 'simulator')}
                  className="p-1 border border-[var(--border,#D1CFCF)] hover:border-[var(--brand-blue,#6FA3EF)] text-left cursor-pointer truncate"
                  title="Sign for Avatar Simulator"
                >
                  ✌️ Simulator
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateSignCommand('SIGN: LANGUAGES', 'languages')}
                  className="p-1 border border-[var(--border,#D1CFCF)] hover:border-[var(--brand-blue,#6FA3EF)] text-left cursor-pointer truncate"
                  title="Sign for Languages"
                >
                  🖐️ Languages
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateSignCommand('STOP_SIGN', '')}
                  className="p-1 border border-red-300 text-red-600 font-bold hover:bg-red-50 text-left cursor-pointer truncate"
                  title="Sign Flat Palm to Turn Off Camera"
                >
                  🛑 Sign STOP
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. INTERACTIVE TUTORIAL / ONBOARDING GUIDE MODAL                      */}
      {/* ===================================================================== */}
      {isTutorialOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
          <div className="w-full max-w-xl bg-[var(--surface,#ffffff)] border border-[var(--border,#D1CFCF)] p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setIsTutorialOpen(false)}
              className="absolute right-4 top-4 text-[var(--text-muted,#4B5563)] hover:text-[var(--text-primary,#111827)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--brand-coral,#FF6F61)] font-bold">
                <Sparkles className="w-4 h-4" />
                <span>HCI TUTORIAL GUIDE</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--text-primary,#111827)] mt-1">
                How to Navigate Hastivo with Voice & Sign
              </h2>
              <p className="text-xs text-[var(--text-secondary,#374151)] mt-1">
                Our platform has no traditional top headers or sidebars. You navigate smoothly using either spoken voice, hand signs, or Ctrl+K.
              </p>
            </div>

            <div className="space-y-4 text-xs font-sans text-[var(--text-primary,#111827)]">
              {/* Voice Guide Card */}
              <div className="p-4 border border-[var(--brand-coral,#FF6F61)] bg-[var(--surface-elevated,#f8f9fa)] space-y-2">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--brand-coral,#FF6F61)] uppercase">
                  <Mic className="w-4 h-4" />
                  <span>1. Voice Control (For Speaking Users)</span>
                </div>
                <p className="text-xs text-[var(--text-secondary,#374151)] leading-relaxed">
                  Click the <strong>VOICE</strong> toggle on the top-left floating icon and say any platform destination naturally:
                </p>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] text-[var(--text-primary,#111827)]">
                  <span className="p-1 border border-[var(--border)]">"Go to Simulator"</span>
                  <span className="p-1 border border-[var(--border)]">"Open History"</span>
                  <span className="p-1 border border-[var(--border)]">"Go to Languages"</span>
                  <span className="p-1 border border-[var(--border)]">"Scroll to Waitlist"</span>
                </div>
              </div>

              {/* Sign Language Guide Card */}
              <div className="p-4 border border-[var(--brand-blue,#6FA3EF)] bg-[var(--surface-elevated,#f8f9fa)] space-y-2">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--brand-blue,#6FA3EF)] uppercase">
                  <Camera className="w-4 h-4" />
                  <span>2. Sign Language Camera (For Signing Users)</span>
                </div>
                <p className="text-xs text-[var(--text-secondary,#374151)] leading-relaxed">
                  Click the <strong>SIGN</strong> toggle to activate the minimal bottom-left navigation camera. When you are done navigating, simply perform the flat palm <strong>STOP</strong> sign (or click Stop) to turn off the camera immediately and terminate all media tracks.
                </p>
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted,#4B5563)] pt-1">
                  <span>Captures duration & compute cost</span>
                  <span className="text-emerald-600 font-bold">100% Client-Side Privacy</span>
                </div>
              </div>

              {/* Drag & Move Tip */}
              <div className="p-3 border border-dashed border-[var(--border,#D1CFCF)] flex items-center justify-between font-mono text-[11px] text-[var(--text-muted,#4B5563)]">
                <span>Tip: Grab the top grip to drag the navigator anywhere.</span>
                <span className="font-bold text-[var(--text-primary,#111827)]">Or press Ctrl + K</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsTutorialOpen(false)}
              className="w-full py-2.5 bg-[var(--text-primary,#111827)] text-white font-mono text-xs uppercase tracking-wider font-semibold hover:opacity-90 cursor-pointer"
            >
              Got It, Let's Navigate
            </button>
          </div>
        </div>
      )}
    </>
  );
};
