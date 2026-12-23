import { useState, useEffect, useRef, useCallback } from "react";

/**
 * useSpeechAndTrigger
 * - Seamless Speech-to-Text via browser Web Speech API (webkitSpeechRecognition / SpeechRecognition)
 * - Automatic real-time zero-click trigger word detection for "convert"
 * - When "Hastivo" is detected anywhere in typed text or live speech transcript:
 *   1. Strips the trigger word "convert" (case-insensitive)
 *   2. Invokes onTrigger(cleanedPhrase) immediately with zero keypresses or clicks required
 */
export function useSpeechAndTrigger({ currentText = "", onTrigger, language = "en-IN" }) {
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const recognitionRef = useRef(null);
  const lastProcessedText = useRef("");
  const finalTranscriptRef = useRef("");
  const triggerDebounceTimer = useRef(null);
  const onTriggerRef = useRef(onTrigger);

  useEffect(() => {
    onTriggerRef.current = onTrigger;
  }, [onTrigger]);

  // Check and extract phrase when sentence ends (. ! ?) or "convert" is detected
  const inspectAndTrigger = useCallback((rawInput) => {
    if (!rawInput) return false;
    const text = String(rawInput).trim();
    const hasSentenceEnd = /[.!?]$/.test(text);
    const hasConvert = /\bconvert\b/i.test(text);

    if (hasSentenceEnd || hasConvert) {
      const cleaned = text
        .replace(/\bconvert\b/gi, "")
        .replace(/\s+/g, " ")
        .trim();

      // Prevent duplicate trigger execution on same text
      if (cleaned && cleaned !== lastProcessedText.current) {
        lastProcessedText.current = cleaned;
        if (onTriggerRef.current) {
          onTriggerRef.current(cleaned);
        }
        return true;
      }
    }
    return false;
  }, []);

  // Initialize Speech Recognition instance
  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRec) {
      setSpeechSupported(true);
      const recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language || "en-IN";

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let interim = "";
        let newlyFinal = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            newlyFinal += transcriptPiece + " ";
          } else {
            interim += transcriptPiece;
          }
        }

        if (newlyFinal) {
          finalTranscriptRef.current = `${finalTranscriptRef.current} ${newlyFinal}`
            .replace(/\s+/g, " ")
            .trim();
        }

        const combined = `${finalTranscriptRef.current} ${interim}`.replace(/\s+/g, " ").trim();
        setInterimTranscript(combined);

        if (combined) {
          const triggered = inspectAndTrigger(combined);
          if (triggered) {
            finalTranscriptRef.current = "";
          }
        }
      };

      recognition.onerror = (err) => {
        if (err.error === "aborted") {
          setIsListening(false);
          return;
        }
        console.warn("[SPEECH] Speech recognition event error:", err.error);
        if (err.error !== "no-speech") {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const pending = finalTranscriptRef.current.trim();
        if (pending && pending !== lastProcessedText.current) {
          const cleaned = pending
            .replace(/\bconvert\b/gi, "")
            .replace(/\s+/g, " ")
            .trim();
          if (cleaned) {
            lastProcessedText.current = cleaned;
            onTriggerRef.current?.(cleaned);
          }
          finalTranscriptRef.current = "";
        }
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, [language, inspectAndTrigger]);

  // Monitor typed manual text for "convert" with responsive debounce
  useEffect(() => {
    if (!currentText) return;
    if (triggerDebounceTimer.current) {
      clearTimeout(triggerDebounceTimer.current);
    }

    triggerDebounceTimer.current = setTimeout(() => {
      inspectAndTrigger(currentText);
    }, 250);

    return () => {
      if (triggerDebounceTimer.current) {
        clearTimeout(triggerDebounceTimer.current);
      }
    };
  }, [currentText, inspectAndTrigger]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      const pending = (finalTranscriptRef.current || interimTranscript).trim();
      if (pending && pending !== lastProcessedText.current) {
        const cleaned = pending
          .replace(/\bconvert\b/gi, "")
          .replace(/\s+/g, " ")
          .trim();
        if (cleaned) {
          lastProcessedText.current = cleaned;
          onTriggerRef.current?.(cleaned);
        }
        finalTranscriptRef.current = "";
      }
    } else {
      finalTranscriptRef.current = "";
      setInterimTranscript("");
      lastProcessedText.current = "";
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn("[SPEECH] Start recognition exception:", err);
      }
    }
  };

  const resetTriggerMemory = () => {
    lastProcessedText.current = "";
  };

  return {
    isListening,
    speechSupported,
    interimTranscript,
    toggleListening,
    resetTriggerMemory,
  };
}
