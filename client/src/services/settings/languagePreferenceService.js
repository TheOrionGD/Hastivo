/**
 * Centralized Language Preference & Capabilities Service
 * Provides exact BCP-47 speech recognition and synthesis language codes.
 */

export const LANGUAGE_REGISTRY = {
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    sttCode: "en-IN",
    ttsCode: "en-IN",
    dir: "ltr",
  },
  hi: {
    code: "hi",
    name: "Hindi",
    nativeName: "हिंदी",
    sttCode: "hi-IN",
    ttsCode: "hi-IN",
    dir: "ltr",
  },
  ta: {
    code: "ta",
    name: "Tamil",
    nativeName: "தமிழ்",
    sttCode: "ta-IN",
    ttsCode: "ta-IN",
    dir: "ltr",
  },
  te: {
    code: "te",
    name: "Telugu",
    nativeName: "తెలుగు",
    sttCode: "te-IN",
    ttsCode: "te-IN",
    dir: "ltr",
  },
  kn: {
    code: "kn",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    sttCode: "kn-IN",
    ttsCode: "kn-IN",
    dir: "ltr",
  },
  ml: {
    code: "ml",
    name: "Malayalam",
    nativeName: "മലയാളം",
    sttCode: "ml-IN",
    ttsCode: "ml-IN",
    dir: "ltr",
  },
  ur: {
    code: "ur",
    name: "Urdu",
    nativeName: "اردو",
    sttCode: "ur-IN",
    ttsCode: "ur-IN",
    dir: "rtl",
  },
};

export const ACCENT_COLOR_OPTIONS = [
  { id: "coral", name: "Hastivo Coral", hex: "#FF6F59", bgClass: "bg-[#FF6F59]" },
  { id: "teal", name: "Vibrant Teal", hex: "#0D9488", bgClass: "bg-[#0D9488]" },
  { id: "indigo", name: "Deep Indigo", hex: "#6366F1", bgClass: "bg-[#6366F1]" },
  { id: "amber", name: "Warm Amber", hex: "#F59E0B", bgClass: "bg-[#F59E0B]" },
  { id: "rose", name: "Blush Rose", hex: "#F43F5E", bgClass: "bg-[#F43F5E]" },
  { id: "emerald", name: "Bright Emerald", hex: "#10B981", bgClass: "bg-[#10B981]" },
  { id: "violet", name: "Royal Violet", hex: "#8B5CF6", bgClass: "bg-[#8B5CF6]" },
];

export function getSTTLanguageCode(langCode) {
  return LANGUAGE_REGISTRY[langCode]?.sttCode || "en-IN";
}

export function getTTSLanguageCode(langCode) {
  return LANGUAGE_REGISTRY[langCode]?.ttsCode || "en-IN";
}

export function isRTLLanguage(langCode) {
  return LANGUAGE_REGISTRY[langCode]?.dir === "rtl";
}

export async function fetchUserSettings() {
  try {
    const res = await fetch("/api/v1/settings");
    if (!res.ok) return null;
    const data = await res.json();
    return data?.settings || null;
  } catch (err) {
    console.warn("[SETTINGS-SERVICE] Fetch error:", err);
    return null;
  }
}

export async function updateUserSettings(updates) {
  try {
    const res = await fetch("/api/v1/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.settings || null;
  } catch (err) {
    console.warn("[SETTINGS-SERVICE] Update error:", err);
    return null;
  }
}
