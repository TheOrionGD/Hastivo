import React, { createContext, useContext, useState, useEffect } from "react";
import {
  getStoredLanguage,
  setStoredLanguage,
  getLocalizedStrings,
  getLanguageMetadata,
  createTranslator,
  SUPPORTED_LANGUAGES,
} from "@/lib/multilingual";
import {
  LANGUAGE_REGISTRY,
  getSTTLanguageCode,
  getTTSLanguageCode,
  isRTLLanguage,
  fetchUserSettings,
  updateUserSettings,
} from "@/services/settings/languagePreferenceService";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [currentLang, setCurrentLang] = useState(() => getStoredLanguage() || "en");
  const [settings, setSettings] = useState(null);

  // Sync RTL and lang attribute
  useEffect(() => {
    if (typeof document !== "undefined") {
      const isRtl = isRTLLanguage(currentLang);
      document.documentElement.dir = isRtl ? "rtl" : "ltr";
      document.documentElement.setAttribute("lang", currentLang);
    }
  }, [currentLang]);

  // Load centralized settings from backend
  useEffect(() => {
    let active = true;
    fetchUserSettings().then((s) => {
      if (active && s) {
        setSettings(s);
        if (s.uiLanguage && s.uiLanguage !== currentLang) {
          setCurrentLang(s.uiLanguage);
          setStoredLanguage(s.uiLanguage);
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Listen to cross-module language updates
  useEffect(() => {
    const handleLangChange = (e) => {
      if (e.detail && e.detail !== currentLang) {
        setCurrentLang(e.detail);
      }
    };
    window.addEventListener("hastivo-language-changed", handleLangChange);
    return () => window.removeEventListener("hastivo-language-changed", handleLangChange);
  }, [currentLang]);

  const changeLanguage = async (code) => {
    setStoredLanguage(code);
    setCurrentLang(code);
    window.dispatchEvent(new CustomEvent("hastivo-language-changed", { detail: code }));

    // Persist to MongoDB UserPreferences
    await updateUserSettings({ uiLanguage: code });
  };

  const t = getLocalizedStrings(currentLang);
  const translate = createTranslator(currentLang);
  const meta = getLanguageMetadata(currentLang);

  // Decoupled language parameters for modules
  const spokenLanguageCode = getSTTLanguageCode(settings?.preferredSpokenLanguage || currentLang);
  const textOutputLanguage = settings?.preferredTextLanguage || currentLang;
  const targetSignLanguage = settings?.targetSignLanguage || "ISL";
  const ttsLanguageCode = getTTSLanguageCode(settings?.speechOutputLanguage || currentLang);

  const value = {
    currentLang,
    changeLanguage,
    t,
    translate,
    meta,
    settings,
    supportedLanguages: SUPPORTED_LANGUAGES,
    registry: LANGUAGE_REGISTRY,
    isRTL: isRTLLanguage(currentLang),
    spokenLanguageCode,
    textOutputLanguage,
    targetSignLanguage,
    ttsLanguageCode,
    getSTTLanguageCode,
    getTTSLanguageCode,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    // Fallback if rendered outside LanguageProvider
    const lang = getStoredLanguage() || "en";
    return {
      currentLang: lang,
      changeLanguage: setStoredLanguage,
      t: getLocalizedStrings(lang),
      translate: createTranslator(lang),
      meta: getLanguageMetadata(lang),
      settings: null,
      supportedLanguages: SUPPORTED_LANGUAGES,
      registry: LANGUAGE_REGISTRY,
      isRTL: isRTLLanguage(lang),
      spokenLanguageCode: getSTTLanguageCode(lang),
      textOutputLanguage: lang,
      targetSignLanguage: "ISL",
      ttsLanguageCode: getTTSLanguageCode(lang),
      getSTTLanguageCode,
      getTTSLanguageCode,
    };
  }
  return context;
}

export default useLanguage;
