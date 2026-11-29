import React, { createContext, useContext, useState, useEffect } from "react";
import { TUTORIAL_REGISTRY } from "@/config/tutorialRegistry";
import { useXP } from "@/context/XPContext";

export const TutorialContext = createContext(null);

export function TutorialProvider({ children }) {
  const { refreshXP } = useXP();
  const [tutorialProgress, setTutorialProgress] = useState({});
  const [activeTutorialId, setActiveTutorialId] = useState(null);
  const [activeDocsId, setActiveDocsId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch tutorial completion status from backend
  const fetchTutorialStatus = async () => {
    try {
      const res = await fetch("/api/v1/tutorials/status");
      if (res.ok) {
        const data = await res.json();
        setTutorialProgress(data.tutorialProgress || {});
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    fetchTutorialStatus();
  }, []);

  const isTutorialCompleted = (featureId) => {
    return tutorialProgress[featureId]?.status === "completed";
  };

  const completeTutorial = async (featureId) => {
    try {
      const res = await fetch("/api/v1/tutorials/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featureId }),
      });
      if (res.ok) {
        const data = await res.json();
        setTutorialProgress((prev) => ({
          ...prev,
          [featureId]: {
            status: "completed",
            completedAt: new Date().toISOString(),
            xpAwarded: data.xpAwarded || 0,
          },
        }));
        if (data.xpAwarded > 0) {
          refreshXP?.();
        }
        return data;
      }
    } catch {}
    // Fallback local update
    setTutorialProgress((prev) => ({
      ...prev,
      [featureId]: { status: "completed", completedAt: new Date().toISOString(), xpAwarded: 5 },
    }));
    return { success: true, xpAwarded: 5 };
  };

  const logLearnMoreViewed = async (featureId) => {
    try {
      await fetch("/api/v1/tutorials/learn-more", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featureId }),
      });
    } catch {}
  };

  const openTutorial = (featureId) => {
    setActiveTutorialId(featureId);
  };

  const closeTutorial = () => {
    setActiveTutorialId(null);
  };

  const openDocs = (featureId) => {
    logLearnMoreViewed(featureId);
    setActiveDocsId(featureId);
  };

  const closeDocs = () => {
    setActiveDocsId(null);
  };

  return (
    <TutorialContext.Provider
      value={{
        tutorialProgress,
        loading,
        activeTutorialId,
        activeDocsId,
        isTutorialCompleted,
        completeTutorial,
        openTutorial,
        closeTutorial,
        openDocs,
        closeDocs,
        registry: TUTORIAL_REGISTRY,
        refreshTutorials: fetchTutorialStatus,
      }}
    >
      {children}
    </TutorialContext.Provider>
  );
}

export function useTutorial() {
  const context = useContext(TutorialContext);
  if (!context) {
    return {
      tutorialProgress: {},
      loading: false,
      activeTutorialId: null,
      activeDocsId: null,
      isTutorialCompleted: () => true,
      completeTutorial: async () => ({}),
      openTutorial: () => {},
      closeTutorial: () => {},
      openDocs: () => {},
      closeDocs: () => {},
      registry: TUTORIAL_REGISTRY,
    };
  }
  return context;
}
