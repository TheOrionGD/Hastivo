import { useState, useEffect, useRef, useCallback } from "react";

/**
 * useSpeechAndTrigger
 * - Seamless Speech-to-Text via browser Web Speech API (webkitSpeechRecognition / SpeechRecognition)
 * - Automatic real-time zero-click trigger word detection for "Hastivo"
 * - When "Hastivo" is detected anywhere in typed text or live speech transcript:
 *   1. Strips the trigger word "Hastivo" (case-insensitive)
 *   2. Invokes onTrigger(cleanedPhrase) immediately with zero keypresses or clicks required
 */
export function useSpeechAndTrigger({ currentText = "", onTrigger, language = "en-IN" }) {
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const recognitionRef = useRef(null);
  const lastProcessedText = useRef("");
  const triggerDebounceTimer = useRef(null);

  // Check and extract phrase when "Hastivo" is detected
  const inspectAndTrigger = useCallback(
    (rawInput) => {
      if (!rawInput) return false;
      const text = String(rawInput);
      const match = text.match(/\bhastivo\b/i);

      if (match) {
        // Strip the trigger word "Hastivo" and trim residual spaces/punctuation
        const cleaned = text
          .replace(/\bhastivo\b/gi, "")
          .replace(/\s+/g, " ")
          .trim();

        // Prevent duplicate trigger execution on same text
        if (cleaned && cleaned !== lastProcessedText.current) {
          lastProcessedText.current = cleaned;
          if (onTrigger) {
            onTrigger(cleaned);
          }
          return true;
        }
      }
      return false;
    },
    [onTrigger],
  );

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
        let final = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcriptPiece;
          } else {
            interim += transcriptPiece;
          }
        }

        setInterimTranscript(interim);

        const candidate = final || interim;
        if (candidate) {
          inspectAndTrigger(candidate);
        }
      };

      recognition.onerror = (err) => {
        console.warn("[SPEECH] Speech recognition event error:", err.error);
        if (err.error !== "no-speech") {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript("");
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

  // Monitor typed manual text for "Hastivo" with responsive debounce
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
    } else {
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
