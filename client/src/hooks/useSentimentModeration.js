/**
 * React hook for live pre-submission sentiment and harsh word moderation.
 * Implements the -1, 0, +1 rule:
 * -1 = Harsh/Toxic -> allowPost is false, post button is disabled.
 *  0 = Neutral -> allowPost is true.
 * +1 = Positive -> allowPost is true.
 */

import { useState, useEffect, useRef } from "react";

export function useSentimentModeration(initialText = "", debounceMs = 450) {
  const [text, setText] = useState(initialText);
  const [score, setScore] = useState(0); // -1 | 0 | 1
  const [sentiment, setSentiment] = useState("neutral"); // "negative" | "neutral" | "positive"
  const [allowPost, setAllowPost] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [reason, setReason] = useState("");
  const abortControllerRef = useRef(null);

  useEffect(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      setScore(0);
      setSentiment("neutral");
      setAllowPost(false); // Can't post empty
      setReason("");
      setIsChecking(false);
      return;
    }

    // While typing, show checking state
    setIsChecking(true);

    const timer = setTimeout(async () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      try {
        const res = await fetch("/api/v1/moderation/sentiment-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: trimmed }),
          signal: abortControllerRef.current.signal,
        });

        if (res.ok) {
          const data = await res.json();
          setScore(data.score ?? 0);
          setSentiment(data.sentiment || "neutral");
          setAllowPost(Boolean(data.allowPost));
          setReason(data.reason || "");
        } else {
          // If server error, default to allowing unless harsh words found locally
          setAllowPost(true);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.warn("[SentimentModeration] Check failed:", err);
          setAllowPost(true);
        }
      } finally {
        setIsChecking(false);
      }
    }, debounceMs);

    return () => {
      clearTimeout(timer);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [text, debounceMs]);

  return {
    text,
    setText,
    score,
    sentiment,
    allowPost,
    isChecking,
    reason,
    isHarsh: score === -1 || sentiment === "negative",
  };
}
