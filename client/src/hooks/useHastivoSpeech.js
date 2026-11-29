import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  getSTTLanguageCode,
  getTTSLanguageCode,
  LANGUAGE_REGISTRY,
} from "@/services/settings/languagePreferenceService";

/**
 * useHastivoSpeech: Universal React STT/TTS hook with 100% support for all 7 Hastivo languages:
 * - English (en-IN)
 * - Hindi (hi-IN)
 * - Tamil (ta-IN)
 * - Telugu (te-IN)
 * - Kannada (kn-IN)
 * - Malayalam (ml-IN)
 * - Urdu (ur-IN)
 *
 * Provides:
 * - Speech-to-Text (STT) via SpeechRecognition with automatic BCP-47 regional routing
 * - Text-to-Speech (TTS) via SpeechSynthesis with automatic voice selection matching the preferred language
 * - Zero-click "HASTIVO" trigger detection
 */
export function useHastivoSpeech({ currentLanguage = "en", onTrigger, onTranscriptChange } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [speechSupported, setSpeechSupported] = useState(false);

  const recognitionRef = useRef(null);
  const lastTriggeredText = useRef("");

  // Determine exact BCP-47 tags
  const sttLang = getSTTLanguageCode(currentLanguage);
  const ttsLang = getTTSLanguageCode(currentLanguage);

  // Load available system voices
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        setAvailableVoices(voices);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  // Zero-Click "HASTIVO" trigger detector
  const checkTrigger = useCallback(
    (text) => {
      if (!text) return;
      const match = text.match(/\bhastivo\b/i);
      if (match) {
        const cleaned = text
          .replace(/\bhastivo\b/gi, "")
          .replace(/\s+/g, " ")
          .trim();
        if (cleaned && cleaned !== lastTriggeredText.current) {
          lastTriggeredText.current = cleaned;
          if (onTrigger) onTrigger(cleaned);
        }
      }
    },
    [onTrigger],
  );

  // Initialize Web Speech Recognition
  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    setSpeechSupported(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = sttLang;

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += chunk;
        } else {
          interim += chunk;
        }
      }

      const activeText = final || interim;
      if (final) {
        setTranscript((prev) => (prev ? `${prev} ${final}` : final));
        if (onTranscriptChange) onTranscriptChange(final);
      }
      setInterimTranscript(interim);

      if (activeText) {
        checkTrigger(activeText);
      }
    };

    recognition.onerror = (event) => {
      console.warn("[HastivoSpeech] Recognition error:", event.error);
      if (event.error !== "no-speech") {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.abort();
      } catch {}
    };
  }, [sttLang, checkTrigger, onTranscriptChange]);

  // STT Controls
  const startListening = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.lang = sttLang;
      recognitionRef.current.start();
      setIsListening(true);
    } catch (err) {
      console.warn("[HastivoSpeech] start error:", err);
    }
  };

  const stopListening = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
      setIsListening(false);
    } catch (err) {
      console.warn("[HastivoSpeech] stop error:", err);
    }
  };

  const toggleListening = () => {
    if (isListening) stopListening();
    else startListening();
  };

  const resetTranscript = () => {
    setTranscript("");
    setInterimTranscript("");
    lastTriggeredText.current = "";
  };

  // TTS Speech Synthesis with language voice matching
  const speak = useCallback(
    (text, { rate = 1.0, pitch = 1.0, volume = 1.0 } = {}) => {
      if (!text || typeof window === "undefined" || !window.speechSynthesis) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = ttsLang;
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = volume;

      // Find matching language voice
      if (availableVoices.length > 0) {
        const langPrefix = currentLanguage.toLowerCase();
        const matchedVoice = availableVoices.find(
          (v) =>
            v.lang.toLowerCase() === ttsLang.toLowerCase() ||
            v.lang.toLowerCase().startsWith(langPrefix),
        );
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [ttsLang, currentLanguage, availableVoices],
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    isListening,
    isSpeaking,
    transcript,
    interimTranscript,
    speechSupported,
    sttLang,
    ttsLang,
    startListening,
    stopListening,
    toggleListening,
    resetTranscript,
    speak,
    stopSpeaking,
    availableVoices,
  };
}

export default useHastivoSpeech;
