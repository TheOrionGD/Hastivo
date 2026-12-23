import React, { createContext, useContext, useState, useEffect } from "react";
import { sessionManager } from "@/services/auth/sessionManager";

export const XPContext = createContext(null);

export const FEATURE_THRESHOLDS = {
  "text-to-sign": 20,
  "sign-to-text": 40,
  conversation: 60,
  "learn-isl": 80,
  "video-studio": 100,
  "reviews-post": 120,
  community: 130,
  "create-group": 140,
  "ai-orb": 150,
};

export function XPProvider({ children }) {
  const [session, setSession] = useState(() => sessionManager.getUser());
  const [xp, setXp] = useState(20);
  const [percentile, setPercentile] = useState(0);
  const [unlockedFeatures, setUnlockedFeatures] = useState(["text-to-sign"]);
  const [milestonePending, setMilestonePending] = useState(null);
  const [loading, setLoading] = useState(true);

  const isFullAccessUser = session?.email?.toLowerCase() === "godfrey.prof@gmail.com";

  const fetchXPStatus = async () => {
    if (isFullAccessUser) {
      setXp(150);
      setPercentile(100);
      setUnlockedFeatures(Object.keys(FEATURE_THRESHOLDS));
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/v1/xp/status");
      if (res.ok) {
        const data = await res.json();
        setXp(data.xp || 20);
        setPercentile(data.percentile || 0);
        setUnlockedFeatures(data.unlockedFeatures || ["text-to-sign"]);
        if (data.milestonePending) {
          setMilestonePending(data.milestonePending);
        }
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    fetchXPStatus();
    return sessionManager.subscribe((u) => {
      setSession(u);
      fetchXPStatus();
    });
  }, []);

  const awardXP = async (action, amount = 10) => {
    try {
      const res = await fetch("/api/v1/xp/award", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, amount }),
      });
      if (res.ok) {
        const data = await res.json();
        setXp(data.totalXp);
        setUnlockedFeatures(data.unlockedFeatures || []);
        if (data.milestoneReached) {
          setMilestonePending(data.milestoneReached);
        }
        return data;
      }
    } catch {}
    return null;
  };

  const claimMilestone = async (milestone) => {
    try {
      await fetch("/api/v1/xp/claim-milestone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ milestone }),
      });
    } catch {}
    setMilestonePending(null);
  };

  const isFeatureUnlocked = (featureKey) => {
    if (session?.role === "admin" || isFullAccessUser || xp >= 150) return true;
    return unlockedFeatures.includes(featureKey);
  };

  return (
    <XPContext.Provider
      value={{
        xp,
        percentile,
        unlockedFeatures,
        milestonePending,
        thresholds: FEATURE_THRESHOLDS,
        loading,
        awardXP,
        claimMilestone,
        isFeatureUnlocked,
        refreshXP: fetchXPStatus,
      }}
    >
      {children}
    </XPContext.Provider>
  );
}

export function useXP() {
  const context = useContext(XPContext);
  if (!context) {
    return {
      xp: 20,
      percentile: 0,
      unlockedFeatures: ["text-to-sign"],
      thresholds: FEATURE_THRESHOLDS,
      milestonePending: null,
      isFeatureUnlocked: () => true,
      awardXP: async () => {},
      claimMilestone: async (_milestone) => {},
    };
  }
  return context;
}
