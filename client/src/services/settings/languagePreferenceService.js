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
  { id: "coral", name: "Coral (Brand)", hex: "#FF6F61", bgClass: "bg-coral" },
  { id: "blue", name: "Blue (Brand)", hex: "#6FA3EF", bgClass: "bg-blue" },
  { id: "yellow", name: "Yellow (Brand)", hex: "#FFC107", bgClass: "bg-yellow" },
  { id: "teal", name: "Teal", hex: "#20B2AA", bgClass: "bg-[#20B2AA]" },
  { id: "amethyst", name: "Amethyst", hex: "#9B51E0", bgClass: "bg-[#9B51E0]" },
  { id: "amber", name: "Amber", hex: "#F2994A", bgClass: "bg-[#F2994A]" },
  { id: "emerald", name: "Emerald", hex: "#27AE60", bgClass: "bg-[#27AE60]" },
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
