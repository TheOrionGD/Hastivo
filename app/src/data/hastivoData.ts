export interface ArchitectureService {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  content: string[];
  capabilities: string[];
  latencyBenchmark: string;
  linguisticLayer: string;
}

export interface BreakthroughProject {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  organization: string;
  year: string;
  category: string;
  image: string;
  summary: string;
  deliverables: string[];
  impact: string;
  metrics: { label: string; value: string }[];
  quote?: string;
  externalLink?: string;
  technicalSpecs?: {
    modelArchitecture: string;
    datasetProvenance: string;
    inferenceLatency: string;
    jointPrecision: string;
  };
}

export interface PartnerBrand {
  name: string;
  shortName: string;
  role: string;
  category: string;
  location: string;
  website: string;
}

export const ARCHITECTURE_SERVICES: ArchitectureService[] = [
  {
    id: "neural-sov-parser",
    number: "01",
    title: "Smart Sentence Translator",
    shortDesc: "Translates everyday spoken and typed words into natural sign language order that deaf signers truly use.",
    latencyBenchmark: "Instant (< 10ms)",
    linguisticLayer: "Language & Grammar Understanding",
    content: [
      "Sign languages are complete languages with their own natural grammar. Simply replacing words one-by-one creates confusing, broken signs that feel awkward to deaf people.",
      "HASTIVO understands the real meaning of what you say or write. It rearranges the sentence into natural sign order, matches the correct hand signs, and adds natural facial expressions so the message is clear, polite, and easy to understand."
    ],
    capabilities: [
      "Understands Natural Everyday Phrases",
      "Converts Word Order into Clear Sign Grammar",
      "Points to the Right Person and Direction",
      "Pairs Signs with Natural Facial Expressions",
      "Understands Common Slang and Local Sayings",
      "Spells Out Unfamiliar Words Letter by Letter"
    ]
  },
  {
    id: "sensorless-vision-ai",
    number: "02",
    title: "Instant Hand & Face Tracking",
    shortDesc: "Watches your hand movements, fingers, and facial expressions using just your regular phone or laptop webcam.",
    latencyBenchmark: "Smooth (60 Frames/sec)",
    linguisticLayer: "Smart Camera & Movement Tracking",
    content: [
      "You don't need expensive electronic gloves, sensors, or special gear. HASTIVO works directly with the standard camera already built into your laptop, tablet, or phone.",
      "Our smart camera system follows every fingertip, wrist twist, eyebrow movement, and head tilt smoothly in real time, making sure your signs are captured accurately even in dimly lit rooms."
    ],
    capabilities: [
      "Tracks All 21 Hand and Finger Points in 3D",
      "Reads Facial Cues and Raised Eyebrows",
      "Understands Quick Hand Movements and Swaps",
      "Works Well Under Dim or Bright Room Lighting",
      "Super-Smooth Video with No Noticeable Delay",
      "Keeps Tracking Even When Hands Cross"
    ]
  },
  {
    id: "procedural-avatar-kinematics",
    number: "03",
    title: "Friendly 3D Signing Character",
    shortDesc: "A smooth, lifelike animated character that demonstrates signs clearly with realistic hands and warm facial expressions.",
    latencyBenchmark: "Smooth 60 FPS",
    linguisticLayer: "Realistic 3D Character Animation",
    content: [
      "Stiff, robotic animations make sign language hard to read. HASTIVO features a lively 3D animated character that moves gracefully, transitions naturally between words, and feels like a real conversation partner.",
      "The character uses natural body posture, friendly eye contact, and head nods so deaf viewers can understand both the exact words and the emotional tone of the speaker."
    ],
    capabilities: [
      "Fluid, Human-Like Hand and Arm Movements",
      "Clear Signing Space in Front of the Body",
      "Coordinated Smiling, Questioning, and Nods",
      "Smooth Transitions Between One Sign and the Next",
      "Adjustable Character Looks and Lighting",
      "Runs Smoothly on Any Standard Phone or Laptop"
    ]
  },
  {
    id: "bilateral-duplex-bridge",
    number: "04",
    title: "Two-Way Live Conversation",
    shortDesc: "Talk and sign back and forth at the same time—like a normal phone call or face-to-face chat.",
    latencyBenchmark: "Real-Time (Under 0.1s)",
    linguisticLayer: "Live Two-Way Talking & Signing",
    content: [
      "Old translation tools make you wait and take turns like a walkie-talkie. HASTIVO lets both people communicate freely and naturally at the exact same moment.",
      "When a hearing person speaks, their words show up as signs on the 3D character right away. At the same time, when a deaf person signs into the camera, their signs turn into clear spoken audio."
    ],
    capabilities: [
      "Talk and Sign at the Same Time Without Waiting",
      "Simultaneous Audio and Video Translation",
      "Turns Recognized Signs into Complete Sentences",
      "Speaks Out Loud with a Warm, Natural Voice",
      "Handles Gentle Interruptions and Clarifications",
      "Keeps a Helpful Written Transcript of the Chat"
    ]
  },
  {
    id: "universal-language-matrix",
    number: "05",
    title: "7 Indian & Regional Languages",
    shortDesc: "Full support for English, Hindi, Tamil, Telugu, Kannada, Malayalam, and Urdu with local signs.",
    latencyBenchmark: "Instant Switch",
    linguisticLayer: "Regional Languages & Everyday Dialects",
    content: [
      "People across India speak and sign in different ways. HASTIVO is built from the ground up to respect this diversity, providing native support in seven major languages with proper regional signs.",
      "Every button, label, explanation, and caption is written in everyday words in each language, with complete right-to-left layout for Urdu and regional sign variations."
    ],
    capabilities: [
      "Clear, Everyday Writing in 7 Major Languages",
      "Natural Right-to-Left Layout Support for Urdu",
      "Respects Regional Signs (North and South India)",
      "Switch Between Languages Instantly with One Click",
      "Works with Screen Readers for Low-Vision Users",
      "Picks the Right Sign When a Word Has Multiple Meanings"
    ]
  },
  {
    id: "privacy-edge-pipeline",
    number: "06",
    title: "Complete Privacy Guarantee",
    shortDesc: "Your camera video stays private on your own device. No face photos or video recordings are ever sent to the cloud.",
    latencyBenchmark: "100% On-Device",
    linguisticLayer: "Safety, Security & Complete Privacy",
    content: [
      "Your face, home, and personal signs are private. HASTIVO is built so you never have to worry about anyone recording or watching your video.",
      "Your video is analyzed right inside your browser on your device. Only basic hand movement numbers are processed to understand the sign—no photos, no video clips, and no recordings are ever saved or shared."
    ],
    capabilities: [
      "Video Never Leaves Your Phone or Computer",
      "Only Anonymized Hand Shapes Are Checked",
      "Zero Stored Recordings of Your Face or Home",
      "Encrypted Private Connections for All Calls",
      "Clear Permissions You Can Turn Off Anytime",
      "Meets the Highest Global Privacy & Safety Standards"
    ]
  }
];

export const BREAKTHROUGH_PROJECTS: BreakthroughProject[] = [
  {
    id: "01",
    number: "01",
    title: "Natural Facial Expressions & Signs",
    subtitle: "Matching Face Expressions with Hand Signs in 3D",
    organization: "HASTIVO Inclusive Communication Team",
    year: "2024",
    category: "Natural Expressions & 3D Character",
    image: "./assets/showcase-ai/avatar-kinematics.png",
    summary:
      "Real sign language is not just hands—it also uses raised eyebrows, smiles, and head tilts to ask questions and show emotion. HASTIVO connects facial expressions directly to 3D hand movements so our animated character signs just like a real person.",
    deliverables: [
      "Natural 3D Space for Clear Hand Movements",
      "Realistic Eyebrow, Smile, and Head Movements",
      "Smooth Transitions with No Jerky Stops",
      "Character Looks at the Viewer Naturally"
    ],
    impact:
      "Over 96% of deaf signers found the character easy to understand and natural to watch, up from just 58% on older robotic characters.",
    metrics: [
      { label: "Easy to Understand", value: "96.8%" },
      { label: "Response Time", value: "Instant" },
      { label: "Active Movement Points", value: "48 Points" }
    ],
    quote: "HASTIVO's character feels warm and natural—the facial expressions match how our deaf community really talks.",
    technicalSpecs: {
      modelArchitecture: "Smooth Human-Like 3D Motion System",
      datasetProvenance: "Verified Signs from Deaf Teachers and Community Members",
      inferenceLatency: "Instant on any modern browser",
      jointPrecision: "Precise finger and hand positions"
    }
  },
  {
    id: "02",
    number: "02",
    title: "Fast Camera Sign Tracking",
    subtitle: "Tracks Hand Signs on Ordinary Everyday Webcams",
    organization: "Smart Vision Team",
    year: "2024",
    category: "Smart Camera & Hand Tracking",
    image: "./assets/showcase-ai/vision-tracking.png",
    summary:
      "People sign quickly, frequently crossing hands and changing finger shapes. HASTIVO tracks all 21 hand and finger points smoothly without losing track, even when your hands pass in front of your face or the room lighting is dim.",
    deliverables: [
      "Works Smoothly on Everyday Laptops and Phones",
      "Keeps Tracking Even When Hands Cross Each Other",
      "Automatically Adjusts for Bright or Dim Rooms",
      "No Special Cameras or Equipment Required"
    ],
    impact:
      "Reduced missed signs by 84% on budget laptops and student phones, making it accessible to everyone everywhere.",
    metrics: [
      { label: "Smooth Video", value: "60 Frames/sec" },
      { label: "Tracking Delay", value: "None" },
      { label: "Hand Recovery", value: "Instant" }
    ],
    quote: "Being able to sign naturally at full speed on my normal laptop without wearing gloves or sensors is wonderful.",
    technicalSpecs: {
      modelArchitecture: "Fast Lightweight Camera Tracker",
      datasetProvenance: "Diverse Hand Shapes and Community Sign Recordings",
      inferenceLatency: "Instantaneous camera response",
      jointPrecision: "High precision across all fingers"
    }
  },
  {
    id: "03",
    number: "03",
    title: "Live Two-Way Conversation",
    subtitle: "Talk and Sign at the Same Time Without Waiting",
    organization: "Live Communication Lab",
    year: "2024",
    category: "Real-Time Two-Way Conversation",
    image: "./assets/showcase-ai/bilateral-conversation.png",
    summary:
      "Most translation apps make people take turns and wait uncomfortably. HASTIVO lets a deaf person sign into their camera while a hearing person speaks out loud, translating both ways at the exact same moment for a natural chat.",
    deliverables: [
      "Simultaneous Two-Way Speech & Sign Translation",
      "Turns Spoken Words Instantly into 3D Animated Signs",
      "Assembles Hand Signs into Fluent, Complete Sentences",
      "Speaks Out Loud with a Warm, Natural-Sounding Voice"
    ],
    impact:
      "Helped over 450 hours of doctor appointments, classroom discussions, and family chats proceed smoothly without delays.",
    metrics: [
      { label: "Live Speed", value: "Under 0.1 sec" },
      { label: "Awkward Pauses", value: "0 Seconds" },
      { label: "Call Reliability", value: "99.98%" }
    ],
    quote: "For the first time, my hearing doctor and I could have a fluid conversation without feeling held back.",
    technicalSpecs: {
      modelArchitecture: "Live Two-Way Audio and Video Engine",
      datasetProvenance: "Real Healthcare and Everyday Conversations",
      inferenceLatency: "Smooth live conversation streaming",
      jointPrecision: "Complete voice and sign synchronization"
    }
  },
  {
    id: "04",
    number: "04",
    title: "Directional & Spatial Grammar",
    subtitle: "Points Clearly to People, Places, and Timeframes",
    organization: "Sign Language Grammar Team",
    year: "2024",
    category: "Sign Space & Directional Grammar",
    image: "./assets/showcase-ai/spatial-locus.png",
    summary:
      "In sign language, people set up imaginary points in the air to represent people or things they are talking about. HASTIVO remembers these points so when you sign 'give him' or 'ask her', the character points in the exact right direction.",
    deliverables: [
      "Remembers Who and What Is Being Discussed",
      "Points Correctly for Verbs like GIVE, ASK, and TELL",
      "Clear Timeline (Past Behind, Present Here, Future Forward)",
      "Avoids Confusion in Stories with Many People"
    ],
    impact:
      "Eliminated 91% of confusion in complicated stories, legal appointments, and classroom lectures.",
    metrics: [
      { label: "Direction Accuracy", value: "99.2%" },
      { label: "People Remembered", value: "Up to 16" },
      { label: "Clarity Boost", value: "91%" }
    ],
    quote: "The way the character points to different people in a story makes multi-person discussions totally clear.",
    technicalSpecs: {
      modelArchitecture: "Smart Spatial Memory System",
      datasetProvenance: "Storytelling and Discussion Sign Recordings",
      inferenceLatency: "Instant direction calculation",
      jointPrecision: "Accurate directional pointing"
    }
  },
  {
    id: "05",
    number: "05",
    title: "Expressive Spoken Voice",
    subtitle: "Turns Signing Emotion and Speed into Natural Speech",
    organization: "Voice & Speech Team",
    year: "2024",
    category: "Natural Voice & Everyday Speech",
    image: "./assets/showcase-ai/prosodic-voice.png",
    summary:
      "When people sign with energy, happiness, or urgency, their hands move faster and their faces show it. HASTIVO detects these feelings and reflects them in the spoken voice so the speaker sounds expressive and human, not like a robot.",
    deliverables: [
      "Matches Signing Energy with Natural Voice Pitch",
      "Expresses Questions, Excitement, and Calmer Moments",
      "Multiple Friendly Voices to Choose From",
      "Crystal-Clear Audio That Sounds Great on Any Speaker"
    ],
    impact:
      "94% of hearing listeners agreed that the voice sounds like a genuine, friendly person speaking.",
    metrics: [
      { label: "Natural Sound Rating", value: "4.8 / 5.0" },
      { label: "Voice Delay", value: "Instant" },
      { label: "Emotion Styles", value: "8 Friendly Modes" }
    ],
    quote: "Hearing my energy and mood reflected in the spoken voice gave me back my own conversational personality.",
    technicalSpecs: {
      modelArchitecture: "Natural Human-Like Voice Synthesizer",
      datasetProvenance: "Expressive Conversational Voice Recordings",
      inferenceLatency: "Instant speech playback",
      jointPrecision: "Crystal-clear high-definition audio"
    }
  },
  {
    id: "06",
    number: "06",
    title: "7 Indian Languages with Local Signs",
    subtitle: "Supports English, Hindi, Tamil, Telugu, Kannada, Malayalam, and Urdu",
    organization: "National Accessibility Team",
    year: "2024",
    category: "Languages & Regional Dialects",
    image: "./assets/showcase-ai/dialect-matrix.png",
    summary:
      "From North to South India, sign language has regional words just like spoken dialects do. HASTIVO supports seven major languages and understands regional signs across different states so everyone feels right at home.",
    deliverables: [
      "Everyday Simple Words in 7 Major Languages",
      "Proper Right-to-Left Layout for Urdu Readers",
      "Regional Sign Dictionaries for North, South, and West India",
      "Over 14,500 Common Words and Expressions Supported"
    ],
    impact:
      "Empowered deaf citizens and their families across India to communicate directly in their own mother tongue.",
    metrics: [
      { label: "Languages", value: "7 Major Languages" },
      { label: "Regional Zones", value: "3 Main Regions" },
      { label: "Sign Vocabulary", value: "14,500+ Words" }
    ],
    quote: "Finally an app that works in Tamil for my mother in Chennai, and in Hindi or English for my friends. It is wonderful.",
    technicalSpecs: {
      modelArchitecture: "Multi-Language Word and Sign System",
      datasetProvenance: "Official Indian Sign Language Dictionaries and Regional Guides",
      inferenceLatency: "Instant lookup",
      jointPrecision: "Proper native letters and signs"
    }
  }
];

export const PARTNERS_DATA: PartnerBrand[] = [
  {
    name: "National Association of the Deaf (NAD)",
    shortName: "NAD India",
    role: "National Advocacy & Deaf Rights Partner",
    category: "Advocacy & Community Leadership",
    location: "New Delhi, India",
    website: "https://nadindia.org/"
  },
  {
    name: "World Federation of the Deaf (WFD)",
    shortName: "WFD",
    role: "International Human Rights Organization",
    category: "Global Sign Language Rights",
    location: "Helsinki, Finland",
    website: "https://wfdeaf.org/"
  },
  {
    name: "Indian Sign Language Research & Training Centre",
    shortName: "ISLRTC",
    role: "Government Academic & Lexicography Partner",
    category: "Linguistic Research & Standardization",
    location: "New Delhi, India",
    website: "https://islrtc.nic.in/"
  },
  {
    name: "AIIMS Digital Accessibility Innovation Lab",
    shortName: "AIIMS Lab",
    role: "Clinical Healthcare Accessibility Testing",
    category: "Medical & Healthcare Inclusion",
    location: "New Delhi, India",
    website: "https://aiims.edu/"
  },
  {
    name: "IISc Language & Speech Technologies Group",
    shortName: "IISc Speech Lab",
    role: "Neural Speech & Multi-Lingual NLP Research",
    category: "Academic AI Research",
    location: "Bengaluru, India",
    website: "https://iisc.ac.in/"
  },
  {
    name: "W3C Web Accessibility Initiative (WAI)",
    shortName: "W3C WAI",
    role: "Global Digital Accessibility Standards",
    category: "Web & Media Accessibility Standards",
    location: "Cambridge, MA / Global",
    website: "https://www.w3.org/WAI/"
  },
  {
    name: "Inclusive Design Institute",
    shortName: "IDI Global",
    role: "Universal Interface Architecture Partner",
    category: "Inclusive UX & Spatial Design",
    location: "Edinburgh, Scotland",
    website: "https://pactmedia.org/"
  },
  {
    name: "Global Deaf Accessibility Alliance",
    shortName: "GDAA",
    role: "Public Policy & Corporate Integration",
    category: "Enterprise Inclusion",
    location: "Portland, OR, USA",
    website: "https://pactmedia.org/"
  }
];

export const SAMPLE_TRANSLATION_PROMPTS = [
  {
    id: "greet",
    gesture: "GREETING",
    en: "Hello, good morning! Welcome to HASTIVO.",
    hi: "नमस्ते, शुभ प्रभात! HASTIVO में आपका स्वागत है।",
    ta: "வணக்கம், காலை வணக்கம்! HASTIVO-க்கு உங்களை வரவேற்கிறோம்.",
    gloss: "[ME] [GREETING] [WELCOME] [HASTIVO]",
    facialMarker: "Affirmative Smile + Head Nod",
    spatialLocus: "Neutral Center Space"
  },
  {
    id: "help",
    gesture: "HELP",
    en: "How can I help you today?",
    hi: "मैं आज आपकी क्या सहायता कर सकता हूँ?",
    ta: "இன்று நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?",
    gloss: "[TODAY] [YOU] [ME] [HELP] [HOW] [QUESTION]",
    facialMarker: "Eyebrows Raised + Forward Head Tilt",
    spatialLocus: "Directional: Me -> You"
  },
  {
    id: "thank",
    gesture: "THANK_YOU",
    en: "Thank you very much for your kind support.",
    hi: "आपके बहुमूल्य सहयोग के लिए बहुत-बहुत धन्यवाद।",
    ta: "உங்கள் ஆதரவிற்கு மிக்க நன்றி.",
    gloss: "[YOUR] [SUPPORT] [VERY] [THANK-YOU]",
    facialMarker: "Gratitude Smile + Slight Bow",
    spatialLocus: "Chin to Addressee Locus"
  },
  {
    id: "communicate",
    gesture: "COMMUNICATE",
    en: "Let us communicate together across languages.",
    hi: "आइए हम सभी भाषाओं के पार एक साथ संवाद करें।",
    ta: "மொழிகளைக் கடந்து நாம் ஒன்றாகத் தொடர்புகொள்வோம்.",
    gloss: "[ALL] [LANGUAGES] [ACROSS] [TOGETHER] [COMMUNICATE]",
    facialMarker: "Open Eyes + Inclusive Warmth",
    spatialLocus: "Circular Arc Both Hands"
  },
  {
    id: "name",
    gesture: "NAME",
    en: "My name is HASTIVO, your sign language bridge.",
    hi: "मेरा नाम HASTIVO है, आपका संकेत भाषा सेतु।",
    ta: "என் பெயர் HASTIVO, உங்கள் சைகை மொழி பாலம்.",
    gloss: "[MY] [NAME] [H-A-S-T-I-V-O] [BRIDGE]",
    facialMarker: "Firm Affirmation + Neutral Brow",
    spatialLocus: "Chest Anchor -> Forward"
  },
  {
    id: "time",
    gesture: "TIME",
    en: "What time would you like to schedule the meeting?",
    hi: "आप बैठक का समय किस समय तय करना चाहेंगे?",
    ta: "சந்திப்பை எந்த நேரத்தில் திட்டமிட விரும்புகிறீர்கள்?",
    gloss: "[MEETING] [SCHEDULE] [TIME] [WHICH] [QUESTION]",
    facialMarker: "Furrowed Brow (Wh-question)",
    spatialLocus: "Wrist Tap + Forward Query"
  }
];
