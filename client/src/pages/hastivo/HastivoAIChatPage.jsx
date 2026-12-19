import React, { useState, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  Send,
  Camera,
  Mic,
  MicOff,
  RotateCcw,
  Volume2,
  VolumeX,
  Globe,
  Sparkles,
  BookOpen,
  CheckCircle,
  Clock,
  Layers,
  Wand2,
  Trash2,
  Plus,
  MessageSquare,
  Settings,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  AlertCircle,
  X,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { UniversalTutorialGate } from "@/components/tutorial/UniversalTutorialGate";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { AiContextMeter, AiLoader, AiOrbFace, Badge } from "@/components/ui/smoothui";
import { GlassButton } from "@/components/glass/GlassControls";
import { HastivoAIOrb } from "@/components/ai/HastivoAIOrb";
import { SignInputCapture } from "@/components/ai/SignInputCapture";
import { AIResponseSigningAvatar } from "@/components/ai/AIResponseSigningAvatar";
import { useLanguage } from "@/hooks/useLanguage";
import { useHastivoSpeech } from "@/hooks/useHastivoSpeech";
import { logStudioActivity } from "@/services/activity/ipActivityService";

const SUGGESTED_PROMPTS = [
  "Explain the difference between SVO and SOV in Indian Sign Language.",
  "Teach me 5 essential Indian Sign Language emergency signs.",
  "How do facial expressions change grammatical meaning in ISL?",
  "Translate 'Can you please help me find the doctor?' into ISL signs.",
];

export default function HastivoAIChatPage() {
  const {
    currentLang,
    changeLanguage,
    t,
    meta,
    supportedLanguages,
    spokenLanguageCode,
    textOutputLanguage,
    targetSignLanguage,
    ttsLanguageCode,
  } = useLanguage();

  // Assistant State Machine: 'idle' | 'listening' | 'capturing_sign' | 'processing' | 'generating' | 'speaking' | 'signing' | 'error'
  const [orbState, setOrbState] = useState("idle");

  // Conversation Session State
  const [conversationId, setConversationId] = useState(() => `conv_ai_${Date.now()}`);
  const [conversationTitle, setConversationTitle] = useState("New Conversation");
  const [messages, setMessages] = useState([]);
  const [conversationsList, setConversationsList] = useState([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Input Composer State: 'text' | 'voice' | 'sign'
  const [inputMode, setInputMode] = useState("text");
  const [inputText, setInputText] = useState("");
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  // Active AI Avatar Response for the signing preview area
  const [activeAvatarResponse, setActiveAvatarResponse] = useState({
    text: "",
    glossSequence: [],
  });

  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);

  // STT / TTS unified hook
  const {
    isListening,
    isSpeaking,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    speak,
    stopSpeaking,
  } = useHastivoSpeech({
    currentLanguage: currentLang,
    onTranscriptChange: (liveText) => {
      setVoiceTranscript((prev) => (prev ? `${prev} ${liveText}` : liveText));
    },
  });

  // Sync orb state with speaking / listening
  useEffect(() => {
    if (isListening) {
      setOrbState("listening");
    } else if (isSpeaking) {
      setOrbState("speaking");
    } else if (inputMode === "sign") {
      setOrbState("capturing_sign");
    } else if (isProcessing) {
      setOrbState("processing");
    } else {
      setOrbState("idle");
    }
  }, [isListening, isSpeaking, inputMode, isProcessing]);

  // Load Saved Conversations from Server
  const loadConversations = async () => {
    try {
      const res = await fetch("/api/ai/conversations");
      if (res.status === 401 || !res.ok) return;
      const data = await res.json();
      if (data?.success && data?.conversations) {
        setConversationsList(data.conversations);
      }
    } catch (e) {
      console.warn("Failed to load conversation history:", e);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  // Initialize Welcome Message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: `msg_welcome_${Date.now()}`,
          role: "assistant",
          content:
            t.aiGreeting ||
            "Hello! I am Hastivo AI. You can communicate with me through typed text, speech voice, or live sign language.",
          inputMethod: "text",
          timestamp: new Date(),
          glossSequence: ["HELLO", "WELCOME", "HASTIVO", "AI"],
        },
      ]);
      setActiveAvatarResponse({
        text: "Hello, welcome to Hastivo AI.",
        glossSequence: ["HELLO", "WELCOME", "HASTIVO", "AI"],
      });
    }
  }, [t.aiGreeting]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  // Handle Dispatching Message to Server Groq Engine
  const dispatchMessageToAI = async (messageText, method = "text", glosses = []) => {
    if (!messageText || !messageText.trim() || isProcessing) return;

    const cleanText = messageText.trim();
    setIsProcessing(true);
    setOrbState("processing");

    const userMsg = {
      id: `msg_u_${Date.now()}`,
      role: "user",
      content: cleanText,
      inputMethod: method,
      glossSequence: glosses,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setVoiceTranscript("");
    resetTranscript();

    try {
      setOrbState("generating");
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          message: cleanText,
          inputMethod: method,
          inputLanguage: spokenLanguageCode || currentLang,
          preferredTextLanguage: textOutputLanguage || currentLang,
          targetSignLanguage: targetSignLanguage || "ISL",
          conversationHistory: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      if (res.ok && data?.success) {
        const aiMsg = data.aiMessage || {
          id: `msg_a_${Date.now()}`,
          role: "assistant",
          content: data.reply,
          inputMethod: "text",
          timestamp: new Date(),
          glossSequence: data.islGlossSequence || [],
        };

        setMessages((prev) => [...prev, aiMsg]);
        setConversationId(data.conversationId);

        // Update signing avatar target
        setActiveAvatarResponse({
          text: data.reply,
          glossSequence: data.islGlossSequence || [],
        });

        // Auto speak response if enabled
        speak(data.reply);

        logStudioActivity("ai_chat", {
          title: "Multimodal AI Communication",
          summary: cleanText.length > 40 ? `${cleanText.substring(0, 40)}...` : cleanText,
          details: { inputMethod: method, language: currentLang },
          route: "/hastivo/ai",
        });

        loadConversations();
      } else {
        throw new Error(data?.message || "Failed to process message.");
      }
    } catch (err) {
      console.warn("AI Chat error:", err);
      setOrbState("error");
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          role: "assistant",
          content:
            "I encountered a processing delay connecting to the AI language engine. Please try again or select another communication mode.",
          inputMethod: "text",
          isError: true,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsProcessing(false);
      setOrbState("idle");
    }
  };

  // Keyboard navigation for text input
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      dispatchMessageToAI(inputText, "text");
    }
  };

  // Start a fresh conversation
  const handleNewConversation = () => {
    setConversationId(`conv_ai_${Date.now()}`);
    setConversationTitle("New Conversation");
    setMessages([
      {
        id: `msg_welcome_${Date.now()}`,
        role: "assistant",
        content: t.aiGreeting || "Hello! I am Hastivo AI. How may I assist you today?",
        inputMethod: "text",
        timestamp: new Date(),
        glossSequence: ["HELLO", "HASTIVO", "AI"],
      },
    ]);
  };

  // Delete Conversation
  const handleDeleteConversation = async (id, e) => {
    e.stopPropagation();
    try {
      await fetch(`/api/ai/conversations/${id}`, { method: "DELETE" });
      setConversationsList((prev) => prev.filter((c) => c.conversationId !== id));
      if (conversationId === id) handleNewConversation();
    } catch (err) {
      console.warn("Delete error:", err);
    }
  };

  // Switch to selected conversation from history
  const handleSelectConversation = async (id) => {
    try {
      const res = await fetch(`/api/ai/conversations/${id}`);
      const data = await res.json();
      if (data?.success && data?.conversation) {
        setConversationId(data.conversation.conversationId);
        setConversationTitle(data.conversation.title);
        setMessages(data.conversation.messages || []);
        setIsHistoryOpen(false);
      }
    } catch (err) {
      console.warn("Failed to load conversation:", err);
    }
  };

  // Record Feedback
  const handleFeedback = async (messageId, rating) => {
    try {
      await fetch("/api/ai/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, messageId, rating }),
      });
    } catch {}
  };

  const copyMessage = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <UniversalTutorialGate featureId="ai-chat">
      <HastivoUserLayout
        title="Hastivo AI Companion"
        subtitle="Multimodal Assistant (Text • Voice • Sign)"
        featureId="ai-chat"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AiOrbFace size={28} />
            <Badge variant="secondary">Hastivo AI Ready</Badge>
            <AiLoader />
          </div>
          <div className="w-40">
            <AiContextMeter used={28} max={100} />
          </div>
        </div>
        <div className="flex h-[calc(100vh-140px)] gap-6 relative">
          {/* History Drawer Sidebar */}
          <AnimatePresence>
            {isHistoryOpen && (
              <motion.aside
                initial={{ x: -280, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -280, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="w-72 rounded-3xl bg-surface/90 border border-white/10 backdrop-blur-2xl p-4 flex flex-col z-20 shadow-2xl shrink-0"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-coral" />
                    <span className="text-xs font-heading font-bold text-foreground">
                      Conversations
                    </span>
                  </div>
                  <button
                    onClick={() => setIsHistoryOpen(false)}
                    className="p-1 rounded-lg text-text-3 hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={handleNewConversation}
                  className="my-3 p-2.5 rounded-2xl bg-coral/20 border border-coral/40 text-xs font-semibold text-coral flex items-center justify-center gap-2 hover:bg-coral/30 transition-colors"
                >
                  <Plus className="w-4 h-4" /> New Conversation
                </button>

                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                  {conversationsList.map((c) => (
                    <div
                      key={c.conversationId}
                      onClick={() => handleSelectConversation(c.conversationId)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between group transition-colors ${
                        c.conversationId === conversationId
                          ? "bg-coral text-charcoal font-bold border-coral"
                          : "bg-surface/40 border-white/5 text-text-2 hover:bg-surface/70"
                      }`}
                    >
                      <span className="truncate max-w-[170px]">{c.title || "Dialogue"}</span>
                      <button
                        onClick={(e) => handleDeleteConversation(c.conversationId, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Main Conversation Workspace */}
          <div className="flex-1 flex flex-col min-w-0 h-full">
            {/* Header Bar */}
            <div className="p-3 px-4 rounded-3xl bg-surface/60 border border-white/10 backdrop-blur-xl mb-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsHistoryOpen((prev) => !prev)}
                  className="p-2 rounded-2xl border border-white/10 bg-surface/50 text-text-2 hover:text-foreground transition-colors"
                  title="Toggle Conversation History"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>

                <HastivoAIOrb state={orbState} size="sm" onClick={() => setOrbState("idle")} />

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-heading font-bold text-foreground">
                      {conversationTitle}
                    </h3>
                    <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[9px] font-bold">
                      Active
                    </span>
                  </div>
                  <span className="text-[11px] text-text-3 font-sans">
                    Mode: {inputMode.toUpperCase()} • Lang: {meta.name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleNewConversation}
                  className="p-2 rounded-2xl border border-white/10 bg-surface/40 text-text-2 hover:text-foreground text-xs flex items-center gap-1.5"
                  title="Start New Chat"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">New Chat</span>
                </button>

                <Link
                  to="/hastivo/settings"
                  className="p-2 rounded-2xl border border-white/10 bg-surface/40 text-text-2 hover:text-foreground text-xs"
                  title="Settings"
                >
                  <Settings className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Chat Stream Window */}
            <div className="flex-1 rounded-3xl bg-surface/40 border border-white/10 backdrop-blur-xl p-4 overflow-y-auto space-y-4 mb-3">
              {messages.map((m) => {
                const isUser = m.role === "user";
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[70%] p-3.5 rounded-2xl border text-sm leading-relaxed ${
                        isUser
                          ? "bg-coral text-charcoal font-medium border-coral/80 shadow-lg shadow-coral/20 rounded-br-none"
                          : m.isError
                            ? "bg-red-500/20 text-red-200 border-red-500/40 rounded-bl-none"
                            : "bg-surface/80 text-foreground border-white/10 rounded-bl-none shadow-md"
                      }`}
                    >
                      {/* Input Method Badge for User */}
                      {isUser && m.inputMethod && (
                        <span className="text-[10px] uppercase font-bold tracking-wider opacity-75 block mb-1">
                          via {m.inputMethod}
                        </span>
                      )}

                      <p className="whitespace-pre-wrap">{m.content}</p>

                      {/* Actions on AI Message */}
                      {!isUser && !m.isError && (
                        <div className="flex items-center gap-3 pt-2 mt-2 border-t border-white/10 text-text-3 text-xs">
                          <button
                            onClick={() => copyMessage(m.content, m.id)}
                            className="hover:text-foreground flex items-center gap-1"
                            title="Copy text"
                          >
                            {copiedId === m.id ? (
                              <Check className="w-3 h-3 text-teal-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                          <button
                            onClick={() => speak(m.content)}
                            className="hover:text-foreground flex items-center gap-1"
                            title="Speak voice"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-blue" />
                          </button>
                          <button
                            onClick={() =>
                              setActiveAvatarResponse({
                                text: m.content,
                                glossSequence: m.glossSequence || [],
                              })
                            }
                            className="hover:text-foreground flex items-center gap-1"
                            title="Animate on 3D Avatar"
                          >
                            <Layers className="w-3.5 h-3.5 text-yellow" />
                          </button>
                          <div className="ml-auto flex items-center gap-1.5">
                            <button
                              onClick={() => handleFeedback(m.id, "helpful")}
                              className="hover:text-emerald-400"
                              title="Helpful"
                            >
                              <ThumbsUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleFeedback(m.id, "unhelpful")}
                              className="hover:text-red-400"
                              title="Unhelpful"
                            >
                              <ThumbsDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <span className="text-[10px] text-text-3 mt-1 px-1">
                      {new Date(m.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                );
              })}

              {isProcessing && (
                <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-surface/50 border border-white/10 w-fit">
                  <span className="w-2 h-2 rounded-full bg-coral animate-ping" />
                  <span className="text-xs text-text-2 font-mono">Hastivo AI is thinking...</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Suggested Prompts if conversation is fresh */}
            {messages.length <= 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3 shrink-0">
                {SUGGESTED_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => dispatchMessageToAI(prompt, "text")}
                    className="p-2.5 rounded-2xl bg-surface/40 border border-white/10 text-left text-xs text-text-2 hover:text-foreground hover:bg-surface/70 hover:border-coral/50 transition-all flex items-center justify-between"
                  >
                    <span className="truncate">{prompt}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-coral shrink-0" />
                  </button>
                ))}
              </div>
            )}

            {/* Unified Input Composer */}
            <div className="p-3 rounded-3xl bg-surface/80 border border-white/10 backdrop-blur-2xl shrink-0 space-y-3">
              {/* Mode Switcher Tabs */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 bg-surface/60 border border-white/10 rounded-2xl p-1">
                  <button
                    onClick={() => setInputMode("text")}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                      inputMode === "text"
                        ? "bg-coral text-charcoal shadow-md"
                        : "text-text-3 hover:text-foreground"
                    }`}
                  >
                    Text Mode
                  </button>
                  <button
                    onClick={() => setInputMode("voice")}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      inputMode === "voice"
                        ? "bg-coral text-charcoal shadow-md"
                        : "text-text-3 hover:text-foreground"
                    }`}
                  >
                    <Mic className="w-3 h-3" /> Voice
                  </button>
                  <button
                    onClick={() => setInputMode("sign")}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      inputMode === "sign"
                        ? "bg-coral text-charcoal shadow-md"
                        : "text-text-3 hover:text-foreground"
                    }`}
                  >
                    <Camera className="w-3 h-3" /> Sign Camera
                  </button>
                </div>

                <span className="text-[11px] text-text-3 hidden sm:inline">
                  Enter to send • Shift+Enter newline
                </span>
              </div>

              {/* Mode 1: Text Mode */}
              {inputMode === "text" && (
                <div className="flex items-end gap-2">
                  <textarea
                    ref={textareaRef}
                    rows={2}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Ask Hastivo AI a question in ${meta.name}...`}
                    className="flex-1 p-3 rounded-2xl bg-surface/50 border border-white/10 text-sm font-sans text-foreground outline-none focus:border-coral/60 resize-none"
                  />
                  <GlassButton
                    variant="primary"
                    icon={Send}
                    onClick={() => dispatchMessageToAI(inputText, "text")}
                    disabled={!inputText.trim() || isProcessing}
                  >
                    Send
                  </GlassButton>
                </div>
              )}

              {/* Mode 2: Voice Mode */}
              {inputMode === "voice" && (
                <div className="p-4 rounded-2xl bg-surface/50 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-text-2 font-medium">
                      Microphone Input ({spokenLanguageCode || `${meta.code}-IN`})
                    </span>
                    <span className="text-[11px] text-coral font-mono">
                      {isListening ? "Listening..." : "Idle"}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-surface/70 border border-white/10 min-h-[50px] text-xs text-foreground">
                    {voiceTranscript || (
                      <span className="text-text-3 italic">
                        Click microphone below and speak into mic...
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <GlassButton
                      variant={isListening ? "danger" : "primary"}
                      size="sm"
                      icon={isListening ? Square : Mic}
                      onClick={() => {
                        if (isListening) stopListening();
                        else startListening();
                      }}
                    >
                      {isListening ? "Stop Listening" : "Start Speaking"}
                    </GlassButton>

                    <GlassButton
                      variant="primary"
                      size="sm"
                      icon={Send}
                      onClick={() => dispatchMessageToAI(voiceTranscript, "voice")}
                      disabled={!voiceTranscript.trim() || isProcessing}
                    >
                      Submit Voice
                    </GlassButton>
                  </div>
                </div>
              )}

              {/* Mode 3: Sign Language Camera Input */}
              {inputMode === "sign" && (
                <SignInputCapture
                  targetLanguage={textOutputLanguage || currentLang}
                  onSentenceReady={(sentence, glosses) => {
                    dispatchMessageToAI(sentence, "sign", glosses);
                    setInputMode("text");
                  }}
                  onCancel={() => setInputMode("text")}
                />
              )}
            </div>
          </div>

          {/* Right Pane: 3D Response Signing Avatar */}
          <div className="hidden lg:flex w-80 xl:w-96 flex-col shrink-0 h-full">
            <AIResponseSigningAvatar
              text={activeAvatarResponse.text}
              glossSequence={activeAvatarResponse.glossSequence}
              targetSignLanguage={targetSignLanguage || "ISL"}
              onSigningStateChange={(signing) => {
                if (signing && orbState !== "speaking" && orbState !== "listening") {
                  setOrbState("signing");
                } else if (!signing && orbState === "signing") {
                  setOrbState("idle");
                }
              }}
              className="h-full"
            />
          </div>
        </div>
      </HastivoUserLayout>
    </UniversalTutorialGate>
  );
}
