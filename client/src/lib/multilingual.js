/**
 * Hastivo Multilingual Language System — Comprehensive Platform Dictionary
 * Supported Languages & Scripts:
 * - en: English (Latin)
 * - hi: Hindi (हिंदी) [Devanagari: \u0900-\u097F]
 * - ta: Tamil (தமிழ்) [Tamil: \u0B80-\u0BFF]
 * - te: Telugu (తెలుగు) [Telugu: \u0C00-\u0C7F]
 * - kn: Kannada (ಕನ್ನಡ) [Kannada: \u0C80-\u0CFF]
 * - ml: Malayalam (മലയാളം) [Malayalam: \u0D00-\u0D7F]
 * - ur: Urdu (اردو) [Arabic/Nastaliq: \u0600-\u06FF, RTL]
 */

import { LOCALE_EXTENSIONS } from "./locales/extensions.js";

export const SUPPORTED_LANGUAGES = [
  {
    code: "en",
    name: "English",
    nativeName: "English",
    script: "Latin",
    dir: "ltr",
    greeting: "Hello",
    welcome: "Welcome to Hastivo",
  },
  {
    code: "hi",
    name: "Hindi",
    nativeName: "हिंदी",
    script: "Devanagari",
    dir: "ltr",
    greeting: "नमस्ते (Namaste)",
    welcome: "हस्तिवो में आपका स्वागत है",
  },
  {
    code: "ta",
    name: "Tamil",
    nativeName: "தமிழ்",
    script: "Tamil",
    dir: "ltr",
    greeting: "வணக்கம் (Vanakkam)",
    welcome: "ஹஸ்டிவோவிற்கு வரவேற்கிறோம்",
  },
  {
    code: "te",
    name: "Telugu",
    nativeName: "తెలుగు",
    script: "Telugu",
    dir: "ltr",
    greeting: "నమస్కారం (Namaskaram)",
    welcome: "హస్తివోకు స్వాగతం",
  },
  {
    code: "kn",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    script: "Kannada",
    dir: "ltr",
    greeting: "ನಮಸ್ಕಾರ (Namaskara)",
    welcome: "ಹಸ್ತಿವೋಗೆ ಸುಸ್ವಾಗತ",
  },
  {
    code: "ml",
    name: "Malayalam",
    nativeName: "മലയാളം",
    script: "Malayalam",
    dir: "ltr",
    greeting: "നമസ്കാരം (Namaskaram)",
    welcome: "ഹസ്റ്റിവോയിലേക്ക് സ്വാഗതം",
  },
  {
    code: "ur",
    name: "Urdu",
    nativeName: "اردو",
    script: "Arabic",
    dir: "rtl",
    greeting: "السلام علیکم (Adaab / Salam)",
    welcome: "ہستیوو میں خوش آمدید",
  },
];

export const LANGUAGE_STORAGE_KEY = "hastivo-preferred-language";

export function getStoredLanguage() {
  if (typeof window === "undefined") return "en";
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) || "en";
  } catch {
    return "en";
  }
}

export function setStoredLanguage(code) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
    window.dispatchEvent(new CustomEvent("hastivo-language-changed", { detail: code }));
  } catch {}
}

export function getLanguageMetadata(code) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0];
}

export const MULTILINGUAL_DICTIONARY = {
  en: {
    // Navigation & Common
    dashboard: "Dashboard",
    videoStudio: "Video Studio",
    signToText: "Sign-to-Text",
    textToSign: "Text-to-Sign",
    conversation: "Conversation",
    translation: "Translation",
    speech: "Speech Studio",
    explorer: "ISL Explorer",
    history: "History",
    ai: "Hastivo AI",
    community: "Community",
    reviews: "Feedback",
    saved: "Saved Content",
    profile: "Profile",
    settings: "Settings",
    notifications: "Notifications",
    activity: "My Activity",
    privacy: "Privacy Controls",
    avatarCustomizer: "Avatar Customizer",
    signOut: "Sign Out",
    saveChanges: "Save Changes",

    // Dashboard
    greeting: "Hello",
    welcomeTitle: "Welcome back",
    workspaceSubtitle: "Primary Assistive Workspace",
    studioModulesTitle: "Communication & Video Studios",
    studioSuiteBadge: "Full Studio Suite",
    recentActivityTitle: "Recent Activity",
    systemStatusTitle: "System Status",
    noRecentActivity:
      "No recent translations or video sessions found. Start a new session from the studios above.",

    // Studios
    videoStudioTitle: "Video Processing Studio",
    videoStudioSubtitle: "Prerecorded Bi-Directional Conversion",
    videoStudioDesc:
      "Prerecorded video conversion: Speech-to-Sign (3D Avatar) & Sign-to-Speech (BiLSTM & Voice synthesis).",
    startVideoPipeline: "Start Video Pipeline",
    processingVideo: "Processing Video...",

    signToTextTitle: "Sign-to-Text Studio",
    signToTextSubtitle: "Real-Time MediaPipe Gesture Recognition",
    signToTextDesc:
      "Live camera gesture tracking with MediaPipe 21 3D hand landmarks and real-time sentence transcription.",
    startCamera: "Start Camera",
    stopCamera: "Stop Camera",
    clearOutput: "Clear Output",
    targetLanguage: "Target Language",
    confidence: "Confidence",
    copy: "Copy",
    copied: "Copied",
    speakText: "Speak Text",

    textToSignTitle: "Text-to-Sign Studio",
    textToSignSubtitle: "3D Avatar ISL Animation Synthesis",
    textToSignDesc:
      "Synthesize natural ISL sign sequences with 3D avatar animation, word-level timeline, and fingerspelling.",
    playSequence: "Play Sequence",
    pauseSequence: "Pause",
    replay: "Replay",
    synthesizeSequence: "Synthesize Sign Sequence",

    conversationTitle: "Real-Time Conversation Room",
    conversationSubtitle: "Synchronized Two-Way Communication",
    leaveRoom: "Leave Room",
    liveCaptions: "Live Captions & Transcript",

    translationTitle: "Translation Workspace",
    translationSubtitle: "Multilingual Assistive Workspace",
    translateText: "Translate Text",

    speechTitle: "Speech Studio",
    speechSubtitle: "Speech Recognition & Audio Synthesis",
    startRecording: "Start Recording",
    stopRecording: "Stop Recording",
    synthesizeVoice: "Synthesize Voice",

    islExplorerTitle: "Indian Sign Language Explorer",
    islExplorerSubtitle: "Comprehensive Indian Sign Language Vocabulary",
    searchSignsPlaceholder: "Search signs by name or keyword...",
    allCategories: "All Categories",
    watchDemo: "Watch 3D Avatar Demo →",

    // AI Chat
    aiGreeting:
      "Hello! I am Hastivo AI. You can communicate with me through typed text, live sign language, or speech.",
    aiPlaceholder: "Ask Hastivo AI a question or start signing...",
    send: "Send",
    confirmAndSend: "Confirm & Send",
  },
  hi: {
    dashboard: "डैशबोर्ड",
    videoStudio: "वीडियो स्टूडियो",
    signToText: "संकेत-से-पाठ",
    textToSign: "पाठ-से-संकेत",
    conversation: "वार्तालाप",
    translation: "अनुवाद",
    speech: "ध्वनि स्टूडियो",
    explorer: "ISL अन्वेषक",
    history: "इतिहास",
    ai: "हस्तिवो AI",
    community: "समुदाय",
    reviews: "प्रतिक्रिया",
    saved: "सहेजी गई सामग्री",
    profile: "प्रोफ़ाइल",
    settings: "सेटिंग्स",
    notifications: "सूचनाएं",
    activity: "मेरी गतिविधि",
    privacy: "गोपनीयता नियंत्रण",
    avatarCustomizer: "अवतार कस्टमाइज़र",
    signOut: "साइन आउट",
    saveChanges: "परिवर्तन सहेजें",

    greeting: "नमस्ते (Namaste)",
    welcomeTitle: "पुनः स्वागत है",
    workspaceSubtitle: "प्राथमिक सहायक कार्यक्षेत्र",
    studioModulesTitle: "संचार एवं वीडियो स्टूडियो",
    studioSuiteBadge: "पूर्ण स्टूडियो सुइट",
    recentActivityTitle: "हाल की गतिविधि",
    systemStatusTitle: "सिस्टम स्थिति",
    noRecentActivity: "कोई हालिया अनुवाद नहीं मिला। नए सत्र के लिए ऊपर दिए गए स्टूडियो का उपयोग करें।",

    videoStudioTitle: "वीडियो प्रोसेसिंग स्टूडियो",
    videoStudioSubtitle: "पूर्व-रिकॉर्ड किया गया द्वि-दिशात्मक रूपांतरण",
    videoStudioDesc:
      "पूर्व-रिकॉर्ड किया गया वीडियो रूपांतरण: वाक्-से-संकेत (3D अवतार) एवं संकेत-से-वाक् (BiLSTM और ध्वनि संश्लेषण)।",
    startVideoPipeline: "वीडियो पाइपलाइन शुरू करें",
    processingVideo: "वीडियो प्रोसेस हो रहा है...",

    signToTextTitle: "संकेत-से-पाठ स्टूडियो",
    signToTextSubtitle: "रीयल-टाइम मीडियापाइप इशारा पहचान",
    signToTextDesc: "MediaPipe 21 3D हाथ के संकेतों के साथ रीयल-टाइम सांकेतिक भाषा पहचान।",
    startCamera: "कैमरा चालू करें",
    stopCamera: "कैमरा बंद करें",
    clearOutput: "साफ़ करें",
    targetLanguage: "लक्षित भाषा",
    confidence: "सटीकता",
    copy: "कॉपी करें",
    copied: "कॉपी किया गया",
    speakText: "पाठ बोलें",

    textToSignTitle: "पाठ-से-संकेत स्टूडियो",
    textToSignSubtitle: "3D अवतार ISL एनीमेशन संश्लेषण",
    textToSignDesc: "3D अवतार एनीमेशन, शब्द-स्तरीय समयरेखा और अंगुली-वर्तनी के साथ प्राकृतिक ISL संकेत बनाएं।",
    playSequence: "चलाएं",
    pauseSequence: "रोकें",
    replay: "पुनः चलाएं",
    synthesizeSequence: "संकेत क्रम बनाएं",

    conversationTitle: "रीयल-टाइम वार्तालाप कक्ष",
    conversationSubtitle: "तुल्यकालिक दो-तरफ़ा संचार",
    leaveRoom: "कक्ष छोड़ें",
    liveCaptions: "लाइव कैप्शन और ट्रांसक्रिप्ट",

    translationTitle: "अनुवाद कार्यक्षेत्र",
    translationSubtitle: "बहुभाषी सहायक कार्यक्षेत्र",
    translateText: "अनुवाद करें",

    speechTitle: "ध्वनि स्टूडियो",
    speechSubtitle: "वाक् पहचान एवं ध्वनि संश्लेषण",
    startRecording: "रिकॉर्डिंग शुरू करें",
    stopRecording: "रिकॉर्डिंग रोकें",
    synthesizeVoice: "आवाज़ बनाएं",

    islExplorerTitle: "भारतीय सांकेतिक भाषा अन्वेषक",
    islExplorerSubtitle: "व्यापक भारतीय सांकेतिक भाषा शब्दावली",
    searchSignsPlaceholder: "नाम या कीवर्ड द्वारा संकेत खोजें...",
    allCategories: "सभी श्रेणियां",
    watchDemo: "3D अवतार डेमो देखें →",

    aiGreeting:
      "नमस्ते! मैं हस्तिवो एआई हूँ। आप मुझसे टाइप किए गए पाठ, लाइव सांकेतिक भाषा, या आवाज़ के माध्यम से संवाद कर सकते हैं।",
    aiPlaceholder: "हस्तिवो एआई से कोई प्रश्न पूछें या साइन करना शुरू करें...",
    send: "भेजें",
    confirmAndSend: "पुष्टि करें और भेजें",
  },
  ta: {
    dashboard: "முகப்பு",
    videoStudio: "வீடியோ ஸ்டுடியோ",
    signToText: "சைகை-உரை",
    textToSign: "உரை-சைகை",
    conversation: "உரையாடல்",
    translation: "மொழிபெயர்ப்பு",
    speech: "குரல் ஸ்டுடியோ",
    explorer: "ISL தேடல்",
    history: "வரலாறு",
    ai: "ஹஸ்டிவோ AI",
    community: "சமூகம்",
    reviews: "கருத்துகள்",
    saved: "சேமிக்கப்பட்டவை",
    profile: "சுயவிவரம்",
    settings: "அமைப்புகள்",
    notifications: "அறிவிப்புகள்",
    activity: "எனது செயல்பாடு",
    privacy: "தனியுரிமை",
    avatarCustomizer: "அவதார் தனிப்பயனாக்கம்",
    signOut: "வெளியேறு",
    saveChanges: "சேமிக்கவும்",

    greeting: "வணக்கம் (Vanakkam)",
    welcomeTitle: "மீண்டும் வருக",
    workspaceSubtitle: "முதன்மை உதவி பணியிடம்",
    studioModulesTitle: "தொடர்பு & வீடியோ அரங்கங்கள்",
    studioSuiteBadge: "முழு அரங்கம்",
    recentActivityTitle: "சமீபத்திய செயல்பாடு",
    systemStatusTitle: "கணினி நிலை",
    noRecentActivity: "சமீபத்திய மொழிபெயர்ப்புகள் எதுவும் இல்லை.",

    videoStudioTitle: "வீடியோ செயலாக்க ஸ்டுடியோ",
    videoStudioSubtitle: "முன்பதிவு செய்யப்பட்ட இருவழி மாற்றம்",
    videoStudioDesc:
      "முன் பதிவு செய்யப்பட்ட வீடியோ மாற்றம்: பேச்சு-சைகை (3D அவதார்) & சைகை-பேச்சு (BiLSTM மற்றும் குரல் உருவாக்கம்).",
    startVideoPipeline: "செயலாக்கத்தைத் தொடங்கு",
    processingVideo: "செயலாக்கப்படுகிறது...",

    signToTextTitle: "சைகை-உரை அரங்கம்",
    signToTextSubtitle: "நேரடி சைகை கண்காணிப்பு",
    signToTextDesc: "MediaPipe 21 3D கை அடையாளங்களுடன் நேரடி சைகை கண்காணிப்பு மற்றும் உரை மொழிபெயர்ப்பு.",
    startCamera: "கேமராவைத் தொடங்கு",
    stopCamera: "கேமராவை நிறுத்து",
    clearOutput: "அழி",
    targetLanguage: "இலக்கு மொழி",
    confidence: "நம்பகத்தன்மை",
    copy: "நகலெடு",
    copied: "நகலெடுக்கப்பட்டது",
    speakText: "பேசு",

    textToSignTitle: "உரை-சைகை அரங்கம்",
    textToSignSubtitle: "3D அவதார் ISL சைகை உருவாக்கம்",
    textToSignDesc: "3D அவதார் அனிமேஷன் மற்றும் சொல் காலவரிசையுடன் இயற்கையான ISL சைகைகளை உருவாக்கவும்.",
    playSequence: "இயக்கு",
    pauseSequence: "நிறுத்து",
    replay: "மீண்டும் இயக்கு",
    synthesizeSequence: "சைகை வரிசையை உருவாக்கு",

    conversationTitle: "நேரலை உரையாடல் அறை",
    conversationSubtitle: "இருவழி தொடர்பு",
    leaveRoom: "வெளியேறு",
    liveCaptions: "நேரலை வரிகள்",

    translationTitle: "மொழிபெயர்ப்பு பணியிடம்",
    translationSubtitle: "பன்மொழி உதவி",
    translateText: "மொழிபெயர்",

    speechTitle: "குரல் அரங்கம்",
    speechSubtitle: "பேச்சு அங்கீகாரம் & ஒலி உருவாக்கம்",
    startRecording: "பதிவைத் தொடங்கு",
    stopRecording: "பதிவை நிறுத்து",
    synthesizeVoice: "குரலை உருவாக்கு",

    islExplorerTitle: "இந்திய சைகை மொழி தேடல்",
    islExplorerSubtitle: "முழுமையான சைகை அகராதி",
    searchSignsPlaceholder: "சைகைகளைத் தேடுங்கள்...",
    allCategories: "அனைத்து பிரிவுகளும்",
    watchDemo: "3D அவதார் டெமோ →",

    aiGreeting:
      "வணக்கம்! நான் ஹஸ்டிவோ AI. தட்டச்சு செய்த உரை, நேரடி சைகை மொழி அல்லது பேச்சு மூலம் நீங்கள் என்னுடன் தொடர்பு கொள்ளலாம்.",
    aiPlaceholder: "ஹஸ்டிவோ AI-யிடம் ஒரு கேள்வி கேளுங்கள்...",
    send: "அனுப்பு",
    confirmAndSend: "உறுதிசெய்து அனுப்பு",
  },
  te: {
    dashboard: "డాష్‌బోర్డ్",
    videoStudio: "వీడియో స్టూడియో",
    signToText: "సంకేతం-వచనం",
    textToSign: "వచనం-సంకేతం",
    conversation: "సంభాషణ",
    translation: "అనువాదం",
    speech: "వాయిస్ స్టూడియో",
    explorer: "ISL అన్వేషకుడు",
    history: "చరిత్ర",
    ai: "హస్తివో AI",
    community: "సంఘం",
    reviews: "అభిప్రాయం",
    saved: "సేవ్ చేసినవి",
    profile: "ప్రొఫైల్",
    settings: "సెట్టింగ్‌లు",
    notifications: "నోటిఫికేషన్‌లు",
    activity: "నా కార్యాచరణ",
    privacy: "గోప్యతా నియంత్రణలు",
    avatarCustomizer: "అవతార్ మార్పులు",
    signOut: "సైన్ అవుట్",
    saveChanges: "మార్పులను సేవ్ చేయండి",

    greeting: "నమస్కారం (Namaskaram)",
    welcomeTitle: "తిరిగి స్వాగతం",
    workspaceSubtitle: "ప్రధాన సహాయక వర్క్‌స్పేస్",
    studioModulesTitle: "కమ్యూనికేషన్ & వీడియో స్టూడియోలు",
    studioSuiteBadge: "పూర్తి స్టూడియో సూట్",
    recentActivityTitle: "ఇటీవలి కార్యాచరణ",
    systemStatusTitle: "సిస్టమ్ స్థితి",
    noRecentActivity: "ఇటీవలి అనువాదాలు ఏవీ లేవు.",

    videoStudioTitle: "వీడియో ప్రాసెసింగ్ స్టూడియో",
    videoStudioSubtitle: "ముందస్తు రికార్డ్ చేసిన మార్పిడి",
    videoStudioDesc:
      "ముందస్తు రికార్డ్ చేసిన వీడియో మార్పిడి: సంభాషణ-సంకేతం (3D అవతార్) & సంకేతం-సంభాషణ (BiLSTM మరియు వాయిస్ సింథసిస్).",
    startVideoPipeline: "పైప్‌లైన్‌ను ప్రారంభించండి",
    processingVideo: "ప్రాసెస్ అవుతోంది...",

    signToTextTitle: "సంకేతం-వచనం స్టూడియో",
    signToTextSubtitle: "ప్రత్యక్ష సంకేత ట్రాకింగ్",
    signToTextDesc: "MediaPipe 21 3D చేతి మైలురాళ్ళతో ప్రత్యక్ష సంకేత ట్రాకింగ్ మరియు నిజ-సమయ వచన లిప్యంతరీకరణ.",
    startCamera: "కెమెరాను ప్రారంభించండి",
    stopCamera: "కెమెరాను ఆపివేయండి",
    clearOutput: "క్లియర్ చేయండి",
    targetLanguage: "లక్ష్య భాష",
    confidence: "విశ్వసనీయత",
    copy: "కాపీ చేయండి",
    copied: "కాపీ చేయబడింది",
    speakText: "వచనాన్ని చదవండి",

    textToSignTitle: "వచనం-సంకేతం స్టూడియో",
    textToSignSubtitle: "3D అవతార్ ISL యానిమేషన్",
    textToSignDesc: "3D అవతార్ యానిమేషన్ మరియు పద-స్థాయి కాలక్రమంతో సహజమైన ISL సంకేతాలను రూపొందించండి.",
    playSequence: "ప్లే చేయండి",
    pauseSequence: "పాజ్ చేయండి",
    replay: "మళ్లీ ప్లే చేయండి",
    synthesizeSequence: "సంకేత క్రమాన్ని రూపొందించండి",

    conversationTitle: "నిజ-సమయ సంభాషణ గది",
    conversationSubtitle: "ద్విముఖ కమ్యూనికేషన్",
    leaveRoom: "గదిని వదలండి",
    liveCaptions: "ప్రత్యక్ష శీర్షికలు",

    translationTitle: "అనువాద వర్క్‌స్పేస్",
    translationSubtitle: "బహుభాషా సహాయం",
    translateText: "అనువదించండి",

    speechTitle: "స్పీచ్ స్టూడియో",
    speechSubtitle: "వాయిస్ గుర్తింపు & సంశ్లేషణ",
    startRecording: "రికార్డింగ్ ప్రారంభించండి",
    stopRecording: "రికార్డింగ్ ఆపండి",
    synthesizeVoice: "వాయిస్ రూపొందించండి",

    islExplorerTitle: "భారతీయ సంకేత భాష అన్వేషకుడు",
    islExplorerSubtitle: "సమగ్ర సంకేత పదజాలం",
    searchSignsPlaceholder: "సంకేతాలను శోధించండి...",
    allCategories: "అన్ని వర్గాలు",
    watchDemo: "3D అవతార్ డెమో →",

    aiGreeting: "నమస్కారం! నేను హస్తివో AI. టైప్ చేసిన వచనం, లైవ్ సంకేత భాష లేదా సంభాషణ ద్వారా మీరు నాతో మాట్లాడవచ్చు.",
    aiPlaceholder: "హస్తివో AI ని ప్రశ్న అడగండి...",
    send: "పంపండి",
    confirmAndSend: "నిర్ధారించి పంపండి",
  },
  kn: {
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    videoStudio: "ವೀಡಿಯೊ ಸ್ಟುಡಿಯೋ",
    signToText: "ಸಂಕೇತ-ಪಠ್ಯ",
    textToSign: "ಪಠ್ಯ-ಸಂಕೇತ",
    conversation: "ಸಂಭಾಷಣೆ",
    translation: "ಅನುವಾದ",
    speech: "ಧ್ವನಿ ಸ್ಟುಡಿಯೋ",
    explorer: "ISL ಪರಿಶೋಧಕ",
    history: "ಇತಿಹಾಸ",
    ai: "ಹಸ್ತಿವೋ AI",
    community: "ಸಮುದಾಯ",
    reviews: "ಪ್ರತಿಕ್ರಿಯೆ",
    saved: "ಉಳಿಸಲಾದ ವಿಷಯ",
    profile: "ಪ್ರೊಫೈಲ್",
    settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    notifications: "ಸೂಚನೆಗಳು",
    activity: "ನನ್ನ ಚಟುವಟಿಕೆ",
    privacy: "ಗೌಪ್ಯತೆ ನಿಯಂತ್ರಣಗಳು",
    avatarCustomizer: "ಅವತಾರ ಕಸ್ಟಮೈಸರ್",
    signOut: "ಸೈನ್ ಔಟ್",
    saveChanges: "ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ",

    greeting: "ನಮಸ್ಕಾರ (Namaskara)",
    welcomeTitle: "ಮತ್ತೆ ಸುಸ್ವಾಗತ",
    workspaceSubtitle: "ಪ್ರಾಥಮಿಕ ಸಹಾಯಕ ಕಾರ್ಯಕ್ಷೇತ್ರ",
    studioModulesTitle: "ಸಂವಹನ ಮತ್ತು ವೀಡಿಯೊ ಸ್ಟುಡಿಯೋಗಳು",
    studioSuiteBadge: "ಪೂರ್ಣ ಸ್ಟುಡಿಯೋ ಸೂಟ್",
    recentActivityTitle: "ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ",
    systemStatusTitle: "ವ್ಯವಸ್ಥೆಯ ಸ್ಥಿತಿ",
    noRecentActivity: "ಯಾವುದೇ ಇತ್ತೀಚಿನ ಅನುವಾದಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",

    videoStudioTitle: "ವೀಡಿಯೊ ಸಂಸ್ಕರಣಾ ಸ್ಟುಡಿಯೋ",
    videoStudioSubtitle: "ಪೂರ್ವ-ರೆಕಾರ್ಡ್ ಮಾಡಿದ ಪರಿವರ್ತನೆ",
    videoStudioDesc:
      "ಪೂರ್ವ-ರೆಕಾರ್ಡ್ ಮಾಡಿದ ವೀಡಿಯೊ ಪರಿವರ್ತನೆ: ಮಾತು-ಸಂಕೇತ (3D ಅವತಾರ) ಮತ್ತು ಸಂಕೇತ-ಮಾತು (BiLSTM ಮತ್ತು ಧ್ವನಿ ಸಂಯೋಜನೆ).",
    startVideoPipeline: "ಪ್ರಕ್ರಿಯೆಯನ್ನು ಪ್ರಾರಂಭಿಸಿ",
    processingVideo: "ಸಂಸ್ಕರಿಸಲಾಗುತ್ತಿದೆ...",

    signToTextTitle: "ಸಂಕೇತ-ಪಠ್ಯ ಸ್ಟುಡಿಯೋ",
    signToTextSubtitle: "ನೈಜ-ಸಮಯದ ಸಂಕೇತ ಗುರುತಿಸುವಿಕೆ",
    signToTextDesc: "MediaPipe 21 3D ಹ್ಯಾಂಡ್ ಲ್ಯಾಂಡ್‌ಮಾರ್ಕ್‌ಗಳೊಂದಿಗೆ ನೈಜ-ಸಮಯದ ಸಂಕೇತ ಗುರುತಿಸುವಿಕೆ.",
    startCamera: "ಕ್ಯಾಮೆರಾ ಪ್ರಾರಂಭಿಸಿ",
    stopCamera: "ಕ್ಯಾಮೆರಾ ನಿಲ್ಲಿಸಿ",
    clearOutput: "ತೆರವುಗೊಳಿಸಿ",
    targetLanguage: "ಗುರಿ ಭಾಷೆ",
    confidence: "ವಿಶ್ವಾಸಾರ್ಹತೆ",
    copy: "ನಕಲಿಸಿ",
    copied: "ನಕಲಿಸಲಾಗಿದೆ",
    speakText: "ಪಠ್ಯವನ್ನು ಓದಿ",

    textToSignTitle: "ಪಠ್ಯ-ಸಂಕೇತ ಸ್ಟುಡಿಯೋ",
    textToSignSubtitle: "3D ಅವತಾರ ISL ಅನಿಮೇಷನ್",
    textToSignDesc: "3D ಅವತಾರ ಅನಿಮೇಷನ್ ಮತ್ತು ಪದ-ಹಂತದ ಟೈಮ್‌ಲೈನ್‌ನೊಂದಿಗೆ ನೈಸರ್ಗಿಕ ISL ಸಂಕೇತಗಳನ್ನು ರಚಿಸಿ.",
    playSequence: "ಪ್ಲೇ ಮಾಡಿ",
    pauseSequence: "ವಿರಾಮಗೊಳಿಸಿ",
    replay: "ಮತ್ತೆ ಪ್ಲೇ ಮಾಡಿ",
    synthesizeSequence: "ಸಂಕೇತ ಅನುಕ್ರಮವನ್ನು ರಚಿಸಿ",

    conversationTitle: "ನೈಜ-ಸಮಯದ ಸಂಭಾಷಣೆ ಕೊಠಡಿ",
    conversationSubtitle: "ದ್ವಿಮುಖ ಸಂವಹನ",
    leaveRoom: "ಕೊಠಡಿಯಿಂದ ಹೊರಡಿ",
    liveCaptions: "ಲೈವ್ ಶೀರ್ಷಿಕೆಗಳು",

    translationTitle: "ಅನುವಾದ ಕಾರ್ಯಕ್ಷೇತ್ರ",
    translationSubtitle: "ಬಹುಭಾಷಾ ಸಹಾಯ",
    translateText: "ಅನುವಾದಿಸಿ",

    speechTitle: "ಧ್ವನಿ ಸ್ಟುಡಿಯೋ",
    speechSubtitle: "ಮಾತು ಗುರುತಿಸುವಿಕೆ ಮತ್ತು ಸಂಶ್ಲೇಷಣೆ",
    startRecording: "ರೆಕಾರ್ಡಿಂಗ್ ಪ್ರಾರಂಭಿಸಿ",
    stopRecording: "ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ",
    synthesizeVoice: "ಧ್ವನಿಯನ್ನು ಸಂಶ್ಲೇಷಿಸಿ",

    islExplorerTitle: "ಭಾರತೀಯ ಸಂಕೇತ ಭಾಷಾ ಪರಿಶೋಧಕ",
    islExplorerSubtitle: "ಸಮಗ್ರ ಸಂಕೇತ ಶಬ್ದಕೋಶ",
    searchSignsPlaceholder: "ಸಂಕೇತಗಳನ್ನು ಹುಡುಕಿ...",
    allCategories: "ಎಲ್ಲಾ ವರ್ಗಗಳು",
    watchDemo: "3D ಅವತಾರ ಡೆಮೊ →",

    aiGreeting:
      "ನಮಸ್ಕಾರ! ನಾನು ಹಸ್ತಿವೋ AI. ಟೈಪ್ ಮಾಡಿದ ಪಠ್ಯ, ನೇರ ಸಂಕೇತ ಭಾಷೆ ಅಥವಾ ಮಾತಿನ ಮೂಲಕ ನೀವು ನನ್ನೊಂದಿಗೆ ಸಂವಹನ ನಡೆಸಬಹುದು.",
    aiPlaceholder: "ಹಸ್ತಿವೋ AI ಗೆ ಪ್ರಶ್ನೆ ಕೇಳಿ...",
    send: "ಕಳುಹಿಸಿ",
    confirmAndSend: "ದೃಢೀಕರಿಸಿ ಮತ್ತು ಕಳುಹಿಸಿ",
  },
  ml: {
    dashboard: "ഡാഷ്‌ബോർഡ്",
    videoStudio: "വീഡിയോ സ്റ്റുഡിയോ",
    signToText: "ആംഗ്യം-ടെക്സ്റ്റ്",
    textToSign: "ടെക്സ്റ്റ്-ആംഗ്യം",
    conversation: "സംഭാഷണം",
    translation: "വിവർത്തനം",
    speech: "വോയ്‌സ് സ്റ്റുഡിയോ",
    explorer: "ISL എക്സ്പ്ലോറർ",
    history: "ചരിത്രം",
    ai: "ഹസ്റ്റിവോ AI",
    community: "കമ്മ്യൂണിറ്റി",
    reviews: "ഫീഡ്‌ബാക്ക്",
    saved: "സൂക്ഷിച്ചവ",
    profile: "പ്രൊഫൈൽ",
    settings: "ക്രമീകരണങ്ങൾ",
    notifications: "അറിയിപ്പുകൾ",
    activity: "എന്റെ പ്രവർത്തനം",
    privacy: "സ്വകാര്യതാ നിയന്ത്രണങ്ങൾ",
    avatarCustomizer: "അവതാർ ക്രമീകരണം",
    signOut: "പുറത്തുകടക്കുക",
    saveChanges: "മാറ്റങ്ങൾ സൂക്ഷിക്കുക",

    greeting: "നമസ്കാരം (Namaskaram)",
    welcomeTitle: "വീണ്ടും സ്വാഗതം",
    workspaceSubtitle: "പ്രധാന സഹായക വർക്ക്‌സ്‌പേസ്",
    studioModulesTitle: "കമ്മ്യൂണിക്കേഷൻ & വീഡിയോ സ്റ്റുഡിയോകൾ",
    studioSuiteBadge: "പൂർണ്ണ സ്റ്റുഡിയോ സ്യൂട്ട്",
    recentActivityTitle: "സമീപകാല പ്രവർത്തനം",
    systemStatusTitle: "സിസ്റ്റം നില",
    noRecentActivity: "സമീപകാല വിവർത്തനങ്ങൾ ഒന്നും കണ്ടെത്തിയില്ല.",

    videoStudioTitle: "വീഡിയോ പ്രോസസ്സിംഗ് സ്റ്റുഡിയോ",
    videoStudioSubtitle: "മുൻകൂട്ടി റെക്കോർഡ് ചെയ്ത പരിവർത്തനം",
    videoStudioDesc:
      "മുൻകൂട്ടി റെക്കോർഡ് ചെയ്‌ത വീഡിയോ പരിവർത്തനം: സംസാരം-ആംഗ്യം (3D അവതാർ) & ആംഗ്യം-സംസാരം (BiLSTM & വോയ്‌സ് സിന്തസിസ്).",
    startVideoPipeline: "പൈപ്പ്‌ലൈൻ ആരംഭിക്കുക",
    processingVideo: "പ്രോസസ്സ് ചെയ്യുന്നു...",

    signToTextTitle: "ആംഗ്യം-ടെക്സ്റ്റ് സ്റ്റുഡിയോ",
    signToTextSubtitle: "തത്സമയ ആംഗ്യ തിരിച്ചറിയൽ",
    signToTextDesc: "MediaPipe 21 3D കൈ ലാൻഡ്‌മാർക്കുകൾ ഉപയോഗിച്ച് തത്സമയ ആംഗ്യഭാഷ തിരിച്ചറിയൽ.",
    startCamera: "ക്യാമറ ആരംഭിക്കുക",
    stopCamera: "ക്യാമറ നിർത്തുക",
    clearOutput: "മായ്ക്കുക",
    targetLanguage: "ടാർഗെറ്റ് ഭാഷ",
    confidence: "വിശ്വാസ്യത",
    copy: "പകർത്തുക",
    copied: "പകർത്തി",
    speakText: "വായിക്കുക",

    textToSignTitle: "ടെക്സ്റ്റ്-ആംഗ്യം സ്റ്റുഡിയോ",
    textToSignSubtitle: "3D അവതാർ ISL ആനിമേഷൻ",
    textToSignDesc: "3D അവതാർ ആനിമേഷനും പദ-തല ടൈംലൈനും ഉപയോഗിച്ച് സ്വാഭാവിക ISL ആംഗ്യങ്ങൾ സൃഷ്ടിക്കുക.",
    playSequence: "പ്ലേ ചെയ്യുക",
    pauseSequence: "താൽക്കാലികമായി നിർത്തുക",
    replay: "വീണ്ടും പ്ലേ ചെയ്യുക",
    synthesizeSequence: "ആംഗ്യ ക്രമം ഉണ്ടാക്കുക",

    conversationTitle: "തത്സമയ സംഭാഷണ മുറി",
    conversationSubtitle: "ഇരുവശത്തേക്കുമുള്ള ആശയവിനിമയം",
    leaveRoom: "മുറി വിടുക",
    liveCaptions: "തത്സമയ അടിക്കുറിപ്പുകൾ",

    translationTitle: "വിവർത്തന വർക്ക്‌സ്‌പേസ്",
    translationSubtitle: "ബഹുഭാഷാ സഹായം",
    translateText: "വിവർത്തനം ചെയ്യുക",

    speechTitle: "സ്പീച്ച് സ്റ്റുഡിയോ",
    speechSubtitle: "വോയ്‌സ് റെക്കഗ്നിഷൻ & സിന്തസിസ്",
    startRecording: "റെക്കോർഡിംഗ് ആരംഭിക്കുക",
    stopRecording: "റെക്കോർഡിംഗ് നിർത്തുക",
    synthesizeVoice: "ശബ്ദം ഉണ്ടാക്കുക",

    islExplorerTitle: "ഇന്ത്യൻ ആംഗ്യഭാഷാ എക്സ്പ്ലോറർ",
    islExplorerSubtitle: "സമഗ്രമായ പദാവലി",
    searchSignsPlaceholder: "ആംഗ്യങ്ങൾ തിരയുക...",
    allCategories: "എല്ലാ വിഭാഗങ്ങളും",
    watchDemo: "3D അവതാർ ഡെമോ →",

    aiGreeting:
      "നമസ്കാരം! ഞാൻ ഹസ്റ്റിവോ AI ആണ്. ടൈപ്പ് ചെയ്‌ത ടെക്‌സ്‌റ്റ്, ലൈവ് ആംഗ്യഭാഷ അല്ലെങ്കിൽ സംസാരം വഴി നിങ്ങൾക്ക് എന്നോട് ആശയവിനിമയം നടത്താം.",
    aiPlaceholder: "ഹസ്റ്റിവോ AI-യോട് ചോദിക്കുക...",
    send: "അയക്കുക",
    confirmAndSend: "സ്ഥിരീകരിച്ച് അയക്കുക",
  },
  ur: {
    dashboard: "ڈیش بورڈ",
    videoStudio: "ویڈیو اسٹوڈیو",
    signToText: "اشارہ تا متن",
    textToSign: "متن تا اشارہ",
    conversation: "گفتگو",
    translation: "ترجمہ",
    speech: "صوتی اسٹوڈیو",
    explorer: "ISL ایکسپلورر",
    history: "تاریخچہ",
    ai: "ہستیوو AI",
    community: "کمیونٹی",
    reviews: "آراء",
    saved: "محفوظ شدہ",
    profile: "پروفائل",
    settings: "ترتیبات",
    notifications: "اطلاعات",
    activity: "میری سرگرمی",
    privacy: "رازداری کے اختیارات",
    avatarCustomizer: "اوتار کسٹمائزر",
    signOut: "سائن آؤٹ",
    saveChanges: "تبدیلیاں محفوظ کریں",

    greeting: "السلام علیکم (Adaab / Salam)",
    welcomeTitle: "خوش آمدید",
    workspaceSubtitle: "بنیادی معاون ورک اسپیس",
    studioModulesTitle: "مواصلاتی اور ویڈیو اسٹوڈیوز",
    studioSuiteBadge: "مکمل اسٹوڈیو سوٹ",
    recentActivityTitle: "حالیہ سرگرمی",
    systemStatusTitle: "سسٹم کی حیثیت",
    noRecentActivity: "کوئی حالیہ ترجمہ یا سیشن نہیں ملا۔",

    videoStudioTitle: "ویڈیو پروسیسنگ اسٹوڈیو",
    videoStudioSubtitle: "پہلے سے ریکارڈ شدہ ویڈیو کی تبدیلی",
    videoStudioDesc:
      "پہلے سے ریکارڈ شدہ ویڈیو کی تبدیلی: بولنے سے اشارہ (3D اوتار) اور اشارے سے آواز (BiLSTM اور صوتی ترکیب)۔",
    startVideoPipeline: "پائپ لائن شروع کریں",
    processingVideo: "پروسیسنگ جاری ہے...",

    signToTextTitle: "اشارہ تا متن اسٹوڈیو",
    signToTextSubtitle: "ریئل ٹائم اشاروں کی شناخت",
    signToTextDesc: "MediaPipe 21 3D ہاتھ کے نشانات کے ساتھ حقیقی وقت میں اشاروں کی زبان کی شناخت۔",
    startCamera: "کیمرہ شروع کریں",
    stopCamera: "کیمرہ بند کریں",
    clearOutput: "صاف کریں",
    targetLanguage: "ہدف زبان",
    confidence: "درستگی",
    copy: "کاپی کریں",
    copied: "کاپی ہو گیا",
    speakText: "بولیں",

    textToSignTitle: "متن تا اشارہ اسٹوڈیو",
    textToSignSubtitle: "3D اوتار ISL اینیمیشن",
    textToSignDesc: "3D اوتار اینیمیشن اور الفاظ کی ٹائم لائن کے ساتھ قدرتی ISL اشارے تیار کریں۔",
    playSequence: "چلائیں",
    pauseSequence: "روکیں",
    replay: "دوبارہ چلائیں",
    synthesizeSequence: "اشاروں کی ترتیب بنائیں",

    conversationTitle: "براہ راست گفتگو کا کمرہ",
    conversationSubtitle: "دو طرفہ مواصلات",
    leaveRoom: "کمرہ چھوڑیں",
    liveCaptions: "براہ راست کیپشنز",

    translationTitle: "ترجمہ ورک اسپیس",
    translationSubtitle: "کثیر لسانی معاونت",
    translateText: "ترجمہ کریں",

    speechTitle: "صوتی اسٹوڈیو",
    speechSubtitle: "آواز کی شناخت اور ترکیب",
    startRecording: "ریکارڈنگ شروع کریں",
    stopRecording: "ریکارڈنگ بند کریں",
    synthesizeVoice: "آواز بنائیں",

    islExplorerTitle: "ہندوستانی اشاروں کی زبان کا ایکسپلورر",
    islExplorerSubtitle: "جامع اشاروں کی لغت",
    searchSignsPlaceholder: "اشارے تلاش کریں...",
    allCategories: "تمام زمرے",
    watchDemo: "3D اوتار ڈیمو →",

    aiGreeting:
      "السلام علیکم! میں ہستیوو اے آئی ہوں۔ آپ ٹائپ شدہ متن، لائیو اشاروں کی زبان، یا آواز کے ذریعے مجھ سے بات چیت کر سکتے ہیں۔",
    aiPlaceholder: "ہستیوو اے آئی سے کوئی سوال پوچھیں...",
    send: "ارسال کریں",
    confirmAndSend: "تصدیق اور ارسال کریں",
  },
};

export function getLocalizedStrings(langCode) {
  const base = MULTILINGUAL_DICTIONARY[langCode] || MULTILINGUAL_DICTIONARY.en;
  const ext = LOCALE_EXTENSIONS[langCode] || LOCALE_EXTENSIONS.en;
  return { ...base, ...ext };
}

function getNestedValue(obj, path) {
  if (!obj || !path) return undefined;
  if (Object.prototype.hasOwnProperty.call(obj, path)) {
    return obj[path];
  }
  const parts = path.split(".");
  let current = obj;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    current = current[part];
  }
  return current;
}

function interpolate(template, params) {
  if (typeof template !== "string" || !params) return template;
  return template.replace(/\{\{(\w+)\}\}|\{(\w+)\}/g, (match, k1, k2) => {
    const key = k1 || k2;
    return params[key] !== undefined && params[key] !== null ? String(params[key]) : match;
  });
}

/**
 * Create a translator function for a given language code.
 * Supports nested keys ("navigation.dashboard"), flat keys ("dashboard"),
 * interpolation ({ name }), pluralization ({ count }), and English fallbacks.
 */
export function createTranslator(langCode) {
  const dict = getLocalizedStrings(langCode);
  const fallbackDict = getLocalizedStrings("en");

  return function translate(key, paramsOrDefault, maybeParams) {
    let defaultValue;
    let params;

    if (typeof paramsOrDefault === "string") {
      defaultValue = paramsOrDefault;
      params = maybeParams;
    } else {
      params = paramsOrDefault;
    }

    let lookupKey = key;
    if (params && typeof params.count === "number") {
      const pluralKey = params.count === 1 ? `${key}_one` : `${key}_other`;
      const pluralVal = getNestedValue(dict, pluralKey) ?? getNestedValue(fallbackDict, pluralKey);
      if (pluralVal !== undefined) {
        lookupKey = pluralKey;
      }
    }

    let value = getNestedValue(dict, lookupKey);
    if (value === undefined) {
      value = getNestedValue(fallbackDict, lookupKey);
    }
    if (value === undefined) {
      value = defaultValue !== undefined ? defaultValue : key;
    }

    return interpolate(value, params);
  };
}
