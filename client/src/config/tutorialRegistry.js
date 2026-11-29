import {
  Layers,
  Camera,
  Users,
  Video,
  BookOpen,
  MessageSquare,
  Bot,
  LayoutDashboard,
  Award,
  Settings,
  Shield,
  Command,
  Mic,
  Languages,
  Tv,
} from "lucide-react";

/**
 * Universal Feature Tutorial & Documentation Registry
 * Covers every module, page, and interactive feature across Hastivo.
 * Each entry provides first-time onboarding cards and a deep 13-point documentation guide.
 */
export const TUTORIAL_REGISTRY = {
  "text-to-sign": {
    id: "text-to-sign",
    title: "Text-to-Sign 3D Kinematics Studio",
    tagline:
      "Transform typed speech and text into expressive 3D Indian Sign Language avatar bone animations.",
    category: "Core Translation Engine",
    icon: Layers,
    badge: "20 XP Milestone",
    bountyXp: 5,
    whatItDoes:
      "Synthesizes English, Hindi, and regional phrases into grammatical Indian Sign Language (ISL) gloss sequences, mapped in real time to 3D rigged humanoid bone kinematics.",
    whyItIsUseful:
      "Bridges hearing-to-Deaf communication in clinics, educational institutions, government portals, and public terminals with zero video-recording latency.",
    howToInitialize:
      "Select your preferred language, type or paste your sentence, verify the parsed SOV gloss tokens, and click 'Play Sign'.",
    quickSteps: [
      {
        step: 1,
        title: "Input Sentence",
        desc: "Type English or Hindi text into the translation field.",
      },
      {
        step: 2,
        title: "Kinematic Synthesis",
        desc: "Watch the 3D avatar translate glosses with natural finger orientation.",
      },
      {
        step: 3,
        title: "Adjust Controls",
        desc: "Fine-tune avatar playback speed (0.5x–1.5x) or replay individual signs.",
      },
    ],
    documentation: {
      overview:
        "The Text-to-Sign 3D Kinematics Studio is Hastivo's flagship synthesizer turning spoken and written grammar into authentic ISL gestures.",
      internalWorkings:
        "Input strings are normalized through our NLP engine to convert Subject-Verb-Object (SVO) order into ISL's native Subject-Object-Verb (SOV) Topic-Comment structure. Each token is indexed against our verified INCLUDE-50 and ISL-CSLTR datasets and streamed into Three.js WebGL skeletal bone rigs.",
      initialization:
        "Ensure WebGL 2.0 is enabled on your device. Navigate to the Text-to-Sign Studio from the dock or command palette.",
      stepByStepUsage: [
        "1. Enter the target phrase in the input prompt or use the microphone for voice dictation.",
        "2. Review the generated gloss tokens rendered beneath the avatar canvas.",
        "3. Click 'Play Sign' to trigger full kinematic bone animation.",
        "4. Click individual gloss tokens to jump directly to specific sign segments.",
      ],
      capabilities: [
        "Multi-avatar character switching (X-Bot, Y-Bot, Sophia)",
        "Variable playback speed controls (0.5x, 0.75x, 1.0x, 1.25x, 1.5x)",
        "Step-by-step gloss timeline scrubbing",
        "Spatial depth lighting and dark-mode high contrast rendering",
      ],
      examples: [
        "Input: 'What is your name?' -> ISL Gloss: 'YOUR NAME WHAT'",
        "Input: 'I am going to school tomorrow' -> ISL Gloss: 'TOMORROW SCHOOL I GO'",
      ],
      tips: "Slow down playback to 0.75x when learning complex two-handed fingerspelling alphabets.",
      troubleshooting:
        "If the 3D avatar appears frozen, verify hardware acceleration in your browser settings and refresh the WebGL context.",
      faqs: [
        {
          q: "Is internet required for avatar rendering?",
          a: "The 3D avatar renders entirely locally in your browser using WebGL.",
        },
        {
          q: "Can I use regional languages?",
          a: "Yes, Hindi, Tamil, Telugu, and other regional scripts are supported.",
        },
      ],
      integrations:
        "Integrates with Speech Studio for live voice-to-sign dictation and the ISL Learning Studio.",
      learningJourney:
        "Practicing synthesized phrases helps learners visualize 3D signing space and neutral body positioning.",
      xpOpportunities:
        "Earn 10 XP per 5 synthesized phrases and 5 XP for completing this interactive tutorial.",
      milestones:
        "Contributes toward the 60 XP milestone unlocking Real-time Two-Way Communication.",
    },
  },

  "sign-to-text": {
    id: "sign-to-text",
    title: "Sign-to-Text Vision Studio",
    tagline:
      "Translate real-time webcam hand gestures and signs into clear text using privacy-first MediaPipe AI.",
    category: "Vision & Computer Vision",
    icon: Camera,
    badge: "40 XP Milestone",
    bountyXp: 5,
    whatItDoes:
      "Captures camera video frames volatilely in browser device RAM, extracts 21 3D hand landmarks, recognizes ISL gestures, and polishes them into natural sentences with Groq AI.",
    whyItIsUseful:
      "Enables Deaf signers to speak fluently to non-signing audiences without human intermediaries or invasive video recording.",
    howToInitialize:
      "Grant browser webcam access, position both hands within the frame guide, and start signing naturally in good lighting.",
    quickSteps: [
      {
        step: 1,
        title: "Enable Camera",
        desc: "Allow local camera permission for client-side landmark extraction.",
      },
      {
        step: 2,
        title: "Perform ISL Signs",
        desc: "Execute gestures within the frosted spatial hand tracking box.",
      },
      {
        step: 3,
        title: "Live Translation",
        desc: "View instantaneous token classification and full polished sentences.",
      },
    ],
    documentation: {
      overview:
        "Sign-to-Text Studio provides computer vision-driven translation from manual sign language into natural written language.",
      internalWorkings:
        "Operates with zero video streaming to WAN servers. MediaPipe Hands extracts 21 3D Cartesian coordinates per hand. Spatial coordinates are fed into an ensemble temporal classifier, followed by Groq LLaMA-3.3 grammar post-processing.",
      initialization:
        "Click 'Enable Camera' and grant permissions. Ensure the room has balanced lighting without direct lens glare.",
      stepByStepUsage: [
        "1. Grant webcam permissions.",
        "2. Center your torso and hands inside the bounding wireframe.",
        "3. Perform signs clearly, allowing a brief 0.5s pause between distinct glosses.",
        "4. View the recognized text appear in real time on the output glass console.",
      ],
      capabilities: [
        "Zero-cloud camera privacy (volatile RAM processing)",
        "21 3D skeletal landmark visualization with glowing spatial wireframes",
        "Confidence telemetry and FPS performance monitoring",
        "Groq AI grammar polish transforming raw glosses into fluent English/Hindi",
      ],
      examples: [
        "Signed Glosses: 'THANK' + 'YOU' -> Output: 'Thank you very much.'",
        "Signed Glosses: 'HOSPITAL' + 'WHERE' -> Output: 'Where is the nearest hospital?'",
      ],
      tips: "Keep your palms facing the camera at a slight 45-degree angle for optimal landmark tracking precision.",
      troubleshooting:
        "If hand landmarks flicker, increase room brightness or move away from patterned backgrounds.",
      faqs: [
        {
          q: "Is my video uploaded to any server?",
          a: "Never. Camera frames are processed entirely in browser memory and immediately discarded.",
        },
      ],
      integrations:
        "Feeds recognized transcripts directly into Real-Time 2-Way Duplex conversations.",
      learningJourney:
        "Immediate visual feedback assists learners in refining finger precision and hand orientation.",
      xpOpportunities: "Earn 10 XP per 3 verified gestures and 5 XP for completing this tutorial.",
      milestones:
        "Advances your progression towards the 60 XP milestone for live conference calls.",
    },
  },

  conversation: {
    id: "conversation",
    title: "Real-Time 2-Way Duplex Conference",
    tagline:
      "Simultaneous bidirectional communication connecting signers and speakers in one shared room.",
    category: "Communication Hub",
    icon: Users,
    badge: "60 XP Milestone",
    bountyXp: 5,
    whatItDoes:
      "Pairs camera sign-to-text with speech synthesizer text-to-sign in an ultra-low latency duplex audio-visual workspace.",
    whyItIsUseful:
      "Allows a Deaf individual and a hearing individual to hold a seamless, real-time conversation without switching modes.",
    howToInitialize:
      "Verify camera and microphone readiness, launch the duplex channel, and begin speaking or signing.",
    quickSteps: [
      { step: 1, title: "Duplex Setup", desc: "Select audio input and video camera devices." },
      {
        step: 2,
        title: "Bidirectional Stream",
        desc: "Spoken words synthesize to avatar; signed gestures translate to voice.",
      },
      {
        step: 3,
        title: "Shared History",
        desc: "Inspect live transcript records in the split glass view.",
      },
    ],
    documentation: {
      overview:
        "The Two-Way Duplex Conference creates a frictionless bridge between hearing and Deaf participants.",
      internalWorkings:
        "WebRTC and duplex WebSockets stream text transcripts and avatar kinematics in real-time between participants.",
      initialization: "Requires 60 XP. Ensure microphone and webcam permissions are active.",
      stepByStepUsage: [
        "1. Join the conversation workspace.",
        "2. Speaker speaks naturally into the mic; avatar signs in real time.",
        "3. Signer gestures to the camera; synthesized voice speaks out the translation.",
      ],
      capabilities: [
        "Split-screen spatial layout",
        "Live transcript recording",
        "Dialect selection",
      ],
      examples: [
        "Clinical consultation between doctor and patient",
        "Classroom teacher-student interaction",
      ],
      tips: "Use a headset to prevent speaker audio feedback during live microphone capture.",
      troubleshooting:
        "If audio lags, verify your connection and switch to a lower avatar rendering fidelity.",
      faqs: [
        {
          q: "Can I save the conversation transcript?",
          a: "Yes, conversations can be saved to your History tab.",
        },
      ],
      integrations: "Directly connected to Translation History and Personal Learning Profile.",
      learningJourney: "Tests signing fluency under real-world conversational conditions.",
      xpOpportunities: "Earn 15 XP for every completed 5-minute duplex session.",
      milestones: "Unlocks the ISL Learning Studio at 80 XP.",
    },
  },

  "video-studio": {
    id: "video-studio",
    title: "Video Processing Studio",
    tagline:
      "Upload recorded videos to extract gloss timelines, generate subtitles, and translate sign recordings.",
    category: "Media Processing",
    icon: Video,
    badge: "100 XP Milestone",
    bountyXp: 5,
    whatItDoes:
      "Processes uploaded MP4/WebM videos to detect sign glosses, generate time-coded SRT subtitles, and synchronize avatar animations.",
    whyItIsUseful:
      "Enables educators and content creators to make lectures, tutorials, and media accessible with verified ISL glosses.",
    howToInitialize:
      "Drag and drop an MP4 video or select a file from your device to begin automated queue processing.",
    quickSteps: [
      { step: 1, title: "Upload Media", desc: "Upload an MP4 or WebM video file (up to 100MB)." },
      {
        step: 2,
        title: "AI Pipeline Analysis",
        desc: "Backend MediaPipe & PyTorch models extract frame keypoints.",
      },
      {
        step: 3,
        title: "Export Transcripts",
        desc: "Download subtitles or replay synchronized avatar translations.",
      },
    ],
    documentation: {
      overview:
        "Video Studio transforms static video recordings into interactive, searchable, and signed multimedia assets.",
      internalWorkings:
        "Videos are processed chunk-by-chunk using background FFmpeg and PyTorch models to extract keypoints and generate synchronized gloss tracks.",
      initialization: "Requires 100 XP. Click 'Upload Media' to queue a file.",
      stepByStepUsage: [
        "1. Select a video file.",
        "2. Monitor processing progress in the glass progress bar.",
        "3. Review the timeline markers and generated gloss subtitles.",
      ],
      capabilities: [
        "SRT and VTT subtitle export",
        "Gloss timeline visualizer",
        "Background job queue",
      ],
      examples: ["Educational lectures", "Public health announcements", "Storytelling videos"],
      tips: "Ensure signer is centered and well-lit in the source recording for highest accuracy.",
      troubleshooting: "If upload stalls, ensure video format is H.264 MP4 or WebM.",
      faqs: [
        {
          q: "What is the maximum video size?",
          a: "Standard registered accounts can upload files up to 100MB.",
        },
      ],
      integrations: "Integrates with Saved Content and Translation History.",
      learningJourney: "Analyze pre-recorded videos to master advanced storytelling glosses.",
      xpOpportunities: "Earn 20 XP per successfully processed video asset.",
      milestones: "Unlocks Review & Feedback Posting at 120 XP.",
    },
  },

  "learn-isl": {
    id: "learn-isl",
    title: "ISL Learning Studio & Journey",
    tagline:
      "Master Indian Sign Language through structured courses, camera practice, and interactive 3D glosses.",
    category: "Educational Curriculum",
    icon: BookOpen,
    badge: "80 XP Milestone",
    bountyXp: 5,
    whatItDoes:
      "Offers curated courses from Beginner to Advanced, real-time camera practice with instant accuracy feedback, and vocabulary explorer cards.",
    whyItIsUseful:
      "Provides a verified, gamified path to ISL literacy with progressive milestones and percentile ranking.",
    howToInitialize:
      "Select a course module, study the 3D avatar animation, and test your execution in front of the camera.",
    quickSteps: [
      {
        step: 1,
        title: "Choose Lesson",
        desc: "Select from Alphabet, Greetings, Numbers, or Advanced Grammar.",
      },
      {
        step: 2,
        title: "Observe Avatar",
        desc: "Study finger orientation and spatial body positioning in 3D.",
      },
      {
        step: 3,
        title: "Camera Practice",
        desc: "Replicate the sign to receive instant computer vision scoring.",
      },
    ],
    documentation: {
      overview:
        "ISL Learning Studio is a structured educational journey designed in collaboration with certified sign language educators.",
      internalWorkings:
        "Matches student camera keypoints against verified benchmark matrices to calculate real-time confidence scores.",
      initialization: "Requires 80 XP. Open the Learning Studio from the dock or dashboard.",
      stepByStepUsage: [
        "1. Select a lesson module.",
        "2. Replay the avatar demonstration at your own pace.",
        "3. Enable camera to practice the sign.",
        "4. Earn mastery badges upon achieving >=85% accuracy.",
      ],
      capabilities: [
        "Interactive 3D sign inspector",
        "Real-time accuracy scoring",
        "Progress tracker (0–100%)",
      ],
      examples: [
        "Alphabet fingerspelling A through Z",
        "Everyday greetings like Namaste and Thank You",
      ],
      tips: "Use high contrast mode to clearly delineate finger contours during two-handed signs.",
      troubleshooting:
        "If camera scoring fails, adjust distance so both elbows and hands are visible.",
      faqs: [
        {
          q: "How does learning XP convert to platform XP?",
          a: "100% course completion converts at a 20% ratio into 20 platform XP.",
        },
      ],
      integrations: "Connected directly to your Profile Language Journey page.",
      learningJourney:
        "Foundational core for achieving communicative independence in the Deaf community.",
      xpOpportunities:
        "Earn 5 XP per completed lesson, plus up to 20 platform XP upon full completion.",
      milestones: "Unlocks Video Processing Studio at 100 XP.",
    },
  },

  reviews: {
    id: "reviews",
    title: "Review & Collaboration Hub",
    tagline:
      "Evaluate system translations, vote on proposed features, and share capstone evaluations.",
    category: "Community Collaboration",
    icon: MessageSquare,
    badge: "120 XP Milestone",
    bountyXp: 5,
    whatItDoes:
      "A peer-review forum where registered users submit evaluations, report subtle gesture inaccuracies, and discuss platform enhancements.",
    whyItIsUseful:
      "Ensures the AI model continually evolves under genuine community oversight and Deaf community validation.",
    howToInitialize:
      "Browse public reviews, submit your own evaluation with star ratings, and vote on fellow reviews.",
    quickSteps: [
      { step: 1, title: "Browse Feed", desc: "Read verified feedback from educators and signers." },
      {
        step: 2,
        title: "Submit Review",
        desc: "Post feedback or feature suggestions with category tags.",
      },
      {
        step: 3,
        title: "Unlock Community",
        desc: "Posting your first review unlocks Community Hub access.",
      },
    ],
    documentation: {
      overview:
        "The Review & Collaboration Hub empowers the community to govern platform accuracy and guide future updates.",
      internalWorkings:
        "Reviews undergo automated sentiment moderation before publication. Feedback threads allow threaded discussions.",
      initialization: "Reading reviews is public; posting requires 120 XP.",
      stepByStepUsage: [
        "1. Navigate to Reviews.",
        "2. Click 'Write Review' and choose a category (Bug, Feature, Impression).",
        "3. Submit your post.",
      ],
      capabilities: ["Threaded replies", "Helpful upvoting", "Official developer response badges"],
      examples: ["Proposing new regional dialect glosses", "Reporting webcam lighting edge cases"],
      tips: "Attach specific gloss references to bug reports to accelerate dataset verification.",
      troubleshooting: "If submission fails, ensure text content contains at least 10 characters.",
      faqs: [
        {
          q: "Can guests read reviews?",
          a: "Yes, public reviews are open for reading to all visitors.",
        },
      ],
      integrations: "Unlocks the Community Hub upon posting your first review.",
      learningJourney: "Engages users in linguistic critique and collaborative sign verification.",
      xpOpportunities: "Earn 10 XP for submitting a verified review.",
      milestones: "Posting your first review unlocks the Community Hub at 130 XP.",
    },
  },

  community: {
    id: "community",
    title: "Hastivo Community Hub & Study Groups",
    tagline:
      "Join Google Chat-style groups, engage in topical discussions, and form collaborative ISL circles.",
    category: "Social Engagement",
    icon: Users,
    badge: "130 XP Milestone",
    bountyXp: 5,
    whatItDoes:
      "Facilitates real-time group chats, topic channels, peer invitations, and private study rooms with phone privacy protection.",
    whyItIsUseful:
      "Enables continuous social learning, peer-to-peer sign practice, and collaborative project development.",
    howToInitialize:
      "Unlocked after posting your first review. Join public groups or accept invitations to private circles.",
    quickSteps: [
      {
        step: 1,
        title: "Explore Groups",
        desc: "Find study groups matching your skill level and dialect.",
      },
      {
        step: 2,
        title: "Collaborate",
        desc: "Exchange tips, video links, and linguistic queries.",
      },
      {
        step: 3,
        title: "Create Circles",
        desc: "Reach 140 XP to found your own public or private group.",
      },
    ],
    documentation: {
      overview:
        "Community Hub is the collaborative center of Hastivo where signers and allies interact.",
      internalWorkings:
        "Messages pass through automated phone privacy filters and content moderation prior to distribution.",
      initialization:
        "Unlocked with 130 XP + first review posted. Group creation unlocks at 140 XP.",
      stepByStepUsage: [
        "1. Browse available groups.",
        "2. Click 'Join Group' to participate in chat.",
        "3. Post messages and interact with members.",
      ],
      capabilities: [
        "Strict phone number masking",
        "Direct group invitations",
        "Public and private visibility",
      ],
      examples: [
        "ISL Beginners Circle",
        "Advanced Interpreters Study Group",
        "Accessibility Advocates",
      ],
      tips: "Use community threads to arrange live two-way practice sessions with fellow learners.",
      troubleshooting:
        "If group messages fail to send, ensure your phone number privacy check passes.",
      faqs: [
        { q: "Are phone numbers shared?", a: "Never. Phone numbers are cryptographically masked." },
      ],
      integrations: "Integrates with Two-Way Duplex conversations and group invitation links.",
      learningJourney:
        "Fosters long-term retention through active peer dialogue and accountability.",
      xpOpportunities: "Earn 10 XP for creating study groups and active collaboration.",
      milestones: "Path towards the 150 XP milestone for the Multimodal AI Orb.",
    },
  },

  "ai-chat": {
    id: "ai-chat",
    title: "Hastivo Multimodal AI Orb",
    tagline:
      "Engage with an intelligent multimodal AI companion bridging gesture recognition, voice, and ISL grammar.",
    category: "Intelligent Assistant",
    icon: Bot,
    badge: "150 XP Milestone",
    bountyXp: 5,
    whatItDoes:
      "A conversational AI assistant equipped with an animated visionOS-style SiriOrb, capable of answering linguistic queries, parsing grammar, and demonstrating signs.",
    whyItIsUseful:
      "Acts as an on-demand tutor, translator, and accessibility assistant available 24/7.",
    howToInitialize:
      "Unlocked at the 150 XP master milestone. Speak, sign, or type questions directly to the AI Orb.",
    quickSteps: [
      {
        step: 1,
        title: "Select Input Mode",
        desc: "Choose between Text, Voice Dictation, or Camera Sign input.",
      },
      {
        step: 2,
        title: "Interact with Orb",
        desc: "Observe the glowing fluid orb react as it listens, reasons, and speaks.",
      },
      {
        step: 3,
        title: "Avatar Demonstration",
        desc: "Watch the AI illustrate answers using synchronized sign demonstrations.",
      },
    ],
    documentation: {
      overview:
        "The Hastivo Multimodal AI Orb is the pinnacle intelligent assistant of the platform.",
      internalWorkings:
        "Powered by Groq LLaMA-3.3 70B Versatile, integrated with fluid Three.js shader orbs and real-time kinematic bone generators.",
      initialization:
        "Requires reaching the 150 XP milestone. Available in both dark and light spatial modes.",
      stepByStepUsage: [
        "1. Open AI Companion.",
        "2. Type or speak your inquiry regarding ISL grammar, syntax, or vocabulary.",
        "3. Review the multimodal response accompanied by the 3D avatar.",
      ],
      capabilities: [
        "Animated SiriOrb with audio amplitude reactivity",
        "Sign gesture query input via camera",
        "Dialect-aware conversational responses in multiple regional languages",
      ],
      examples: [
        "'How do I sign congratulations in Northern ISL?'",
        "'Explain the difference between SVO and SOV in sign grammar.'",
      ],
      tips: "Switch input mode to 'Sign' to test whether the AI correctly recognizes your hand gestures.",
      troubleshooting:
        "If the orb does not respond, verify your network connection and reload the session.",
      faqs: [
        {
          q: "Can guests access the AI Orb?",
          a: "No. The AI Orb is an exclusive achievement unlocked at 150 XP.",
        },
      ],
      integrations: "Connected to all dictionaries, grammar rules, and avatar rigs.",
      learningJourney:
        "Serves as an interactive mentor accelerating mastery of sign language nuances.",
      xpOpportunities: "Earn 10 XP for insightful learning dialogues.",
      milestones: "Represents the highest tier feature milestone in the current platform economy.",
    },
  },

  dashboard: {
    id: "dashboard",
    title: "User Analytics & Learning Dashboard",
    tagline:
      "Track your translation metrics, practice milestones, quota availability, and daily streaks.",
    category: "Workspace Overview",
    icon: LayoutDashboard,
    badge: "Universal",
    bountyXp: 5,
    whatItDoes:
      "Provides an integrated mission control center displaying quick action shortcuts, learning streaks, recent activities, and service status.",
    whyItIsUseful:
      "Helps you monitor your daily progress, review quota limits, and navigate quickly across all workspaces.",
    howToInitialize:
      "Your default landing dashboard. Click on any metric card or quick action to jump into a specific workspace.",
    quickSteps: [
      {
        step: 1,
        title: "Inspect Telemetry",
        desc: "Check your active streak and translation count.",
      },
      {
        step: 2,
        title: "Launch Modules",
        desc: "Jump directly into Text-to-Sign, Sign-to-Text, or Video Studio.",
      },
      {
        step: 3,
        title: "Review Services",
        desc: "Verify real-time availability of AI and Computer Vision engines.",
      },
    ],
    documentation: {
      overview: "The User Dashboard provides unified visibility into all platform interactions.",
      internalWorkings:
        "Aggregates records from UserActivity and UserPreferences collections with sub-second retrieval.",
      initialization: "Available immediately upon signing in.",
      stepByStepUsage: [
        "1. Open dashboard.",
        "2. Review daily streak.",
        "3. Launch quick actions.",
      ],
      capabilities: [
        "Real-time service health indicator",
        "Quick launch cards",
        "Recent translations timeline",
      ],
      examples: ["Checking daily quota remaining", "Navigating to newly unlocked features"],
      tips: "Keep your daily streak alive by completing at least one translation or lesson per day.",
      troubleshooting: "If stats do not update immediately, perform a soft pull-to-refresh.",
      faqs: [
        {
          q: "Do guest dashboards look different?",
          a: "Guest dashboards display guest rate limits and an upgrade path.",
        },
      ],
      integrations: "Hub connecting to every page in the application.",
      learningJourney: "Visualizes long-term consistency and vocabulary growth.",
      xpOpportunities: "Earn 5 XP for completing this dashboard overview tutorial.",
      milestones: "Foundational baseline for all subsequent XP milestones.",
    },
  },

  "xp-progression": {
    id: "xp-progression",
    title: "XP & JEE Percentile Progression Hub",
    tagline:
      "Inspect your experience points, relative JEE percentile rank, and upcoming feature unlock tiers.",
    category: "Gamification & Ranking",
    icon: Award,
    badge: "Gamification",
    bountyXp: 5,
    whatItDoes:
      "Calculates your relative percentile ranking across all Hastivo users using competitive JEE formulas, charting your progression roadmap without paywalls.",
    whyItIsUseful:
      "Democratizes access to advanced features through verified engagement rather than financial subscription fees.",
    howToInitialize: "Access via `/hastivo/xp` or click the XP badge in the floating spatial dock.",
    quickSteps: [
      {
        step: 1,
        title: "Check Score",
        desc: "View your total XP and dynamic JEE percentile ranking.",
      },
      {
        step: 2,
        title: "Roadmap Tiers",
        desc: "Review upcoming unlock requirements from 20 to 150 XP.",
      },
      {
        step: 3,
        title: "Milestone Rewards",
        desc: "Celebrate 100 XP intervals with cinematic simulations.",
      },
    ],
    documentation: {
      overview:
        "The XP & Percentile Hub is the core motivational engine replacing subscription paywalls with organic learning.",
      internalWorkings:
        "Executes NTA percentile computation: (Count of users with XP <= your XP) / Total Users * 100.",
      initialization: "Available to all registered users.",
      stepByStepUsage: [
        "1. Open XP Hub.",
        "2. Review your percentile ranking.",
        "3. Consult the guide on how to acquire additional XP.",
      ],
      capabilities: [
        "Dynamic JEE percentile gauge",
        "Interactive tier unlock cards",
        "Milestone reward history",
      ],
      examples: [
        "Reaching 40 XP to unlock Sign-to-Text Studio",
        "Celebrating 100 XP with cracker bursts",
      ],
      tips: "Complete your profile preferences to immediately earn +20 XP.",
      troubleshooting: "Percentile recalculates dynamically as the user cohort expands.",
      faqs: [
        {
          q: "Do Admins affect my percentile?",
          a: "No. Admin accounts are excluded from the percentile cohort.",
        },
      ],
      integrations: "Connected directly to the global user database and dock indicators.",
      learningJourney: "Rewards consistent practice with high-tier communicative autonomy.",
      xpOpportunities: "Earn 5 XP for completing this tutorial.",
      milestones: "Milestones at 100, 200, 300+ XP trigger cinematic celebration simulations.",
    },
  },

  "floating-dock": {
    id: "floating-dock",
    title: "Apple Vision Pro Spatial Dock",
    tagline:
      "Effortlessly glide across all Hastivo workspaces using magnetic hover physics and status badges.",
    category: "Navigation System",
    icon: Settings,
    badge: "Spatial Navigation",
    bountyXp: 5,
    whatItDoes:
      "A floating, frosted-glass navigation dock anchored at the bottom of the viewport featuring spring icon magnification and lock status indicators.",
    whyItIsUseful:
      "Provides rapid, single-click access to every tool without taking up permanent screen real estate.",
    howToInitialize:
      "Hover your cursor over the dock icons to experience distance-based spring magnification.",
    quickSteps: [
      {
        step: 1,
        title: "Hover Icons",
        desc: "Notice smooth spring magnification based on cursor distance.",
      },
      {
        step: 2,
        title: "Lock Badges",
        desc: "Features requiring higher XP display subtle lock icons.",
      },
      {
        step: 3,
        title: "One-Click Travel",
        desc: "Click any icon to smoothly navigate with view preservation.",
      },
    ],
    documentation: {
      overview:
        "The Spatial Dock provides visionOS-inspired ergonomic navigation across all studio tools.",
      internalWorkings:
        "Uses Framer Motion useSpring and useTransform distance metrics relative to pointer coordinates.",
      initialization: "Always accessible at the bottom center of the screen on desktop displays.",
      stepByStepUsage: ["1. Move mouse across bottom of screen.", "2. Click target icon."],
      capabilities: [
        "Distance-based spring icon magnification",
        "Real-time XP badge",
        "Feature lock indicators",
      ],
      examples: ["Switching quickly from Text-to-Sign to Sign-to-Text"],
      tips: "Look for lock indicators on icons to see which features require higher XP.",
      troubleshooting: "If dock is obscured, ensure browser window zoom is set to 100%.",
      faqs: [
        {
          q: "Is the dock available on mobile?",
          a: "On smaller screens, a streamlined mobile drawer is used.",
        },
      ],
      integrations: "Tied to XP feature unlock status and unread notification counts.",
      learningJourney: "Minimizes cognitive friction during multi-step translation workflows.",
      xpOpportunities: "Earn 5 XP for completing this navigation tutorial.",
      milestones: "Displays your current XP badge directly on the dock.",
    },
  },

  "command-palette": {
    id: "command-palette",
    title: "Command Palette & Quick Navigation",
    tagline:
      "Instant keyboard-driven two-way search and navigation across every screen and action.",
    category: "Productivity",
    icon: Command,
    badge: "Keyboard Shortcut",
    bountyXp: 5,
    whatItDoes:
      "A global spatial modal triggered by Cmd+K or Ctrl+K allowing keyboard search across all features, tools, and documentation.",
    whyItIsUseful:
      "Accelerates navigation for power users and educators managing fast-paced classroom or clinical settings.",
    howToInitialize: "Press Cmd+K (Mac) or Ctrl+K (Windows/Linux) anywhere in the application.",
    quickSteps: [
      { step: 1, title: "Press Shortcut", desc: "Tap Ctrl+K or Cmd+K on your keyboard." },
      { step: 2, title: "Type Query", desc: "Type a page name, tool, or action." },
      { step: 3, title: "Hit Enter", desc: "Instantly navigate to the selected destination." },
    ],
    documentation: {
      overview:
        "The Command Palette enables instant keyboard-centric jumping to any feature or setting.",
      internalWorkings:
        "Implements fuzzy indexing over registered route metadata and action triggers.",
      initialization: "Press Ctrl+K or Cmd+K anywhere.",
      stepByStepUsage: ["1. Press Ctrl+K.", "2. Type destination.", "3. Press Enter."],
      capabilities: ["Fuzzy search", "Recent destinations history", "Keyboard shortcut shortcuts"],
      examples: [
        "Typing 'avatar' to jump to 3D rig settings",
        "Typing 'video' to open Video Studio",
      ],
      tips: "Use arrow keys to swiftly navigate search results without touching your mouse.",
      troubleshooting:
        "If shortcut conflicts with browser, click the command icon in the top header.",
      faqs: [
        { q: "Does it work in guest mode?", a: "Yes, it searches all permitted guest tools." },
      ],
      integrations: "Searches across all tutorial entries and settings.",
      learningJourney: "Enables frictionless context-switching between study tools.",
      xpOpportunities: "Earn 5 XP for completing this tutorial.",
      milestones: "Enhances day-to-day engagement velocity.",
    },
  },

  "floating-companion": {
    id: "floating-companion",
    title: "Spatial Floating Companion HUD",
    tagline:
      "Always-on-top cross-app spatial HUD for Google Meet, WhatsApp Web, Microsoft Teams, and Zoom.",
    category: "Spatial Communication",
    icon: Tv,
    badge: "110 XP Milestone",
    bountyXp: 5,
    whatItDoes:
      "Detaches an always-on-top visionOS-styled floating window using the W3C Document Picture-in-Picture API. It hovers over any external meeting app (Google Meet on Edge/Chrome, Zoom, or Teams) to provide real-time two-way sign language translation.",
    whyItIsUseful:
      "Allows Deaf and hard-of-hearing users to participate naturally in video calls across any platform without dual monitors or cumbersome split screens. Incoming speech renders as a 3D signing avatar, while outgoing signs are recognized and dictated into the call.",
    howToInitialize:
      "Navigate to the Spatial Companion page or click the HUD launcher icon in the navigation dock. Click 'Detach Floating HUD' to pop out the always-on-top window.",
    quickSteps: [
      {
        step: 1,
        title: "Launch HUD",
        desc: "Click Detach Floating HUD to open the always-on-top Picture-in-Picture window.",
      },
      {
        step: 2,
        title: "Listen to Call",
        desc: "Toggle Meeting Mic to translate incoming speaker speech into 3D avatar sign kinematics.",
      },
      {
        step: 3,
        title: "Sign to Dictate",
        desc: "Turn on your camera to track your sign language gestures and dictate them live.",
      },
    ],
    documentation: {
      overview:
        "The Spatial Floating Companion HUD brings Hastivo's dual-direction translation engine into an operating-system-level floating overlay that remains visible over any external window, such as Google Meet, Zoom, or Microsoft Teams running in another browser or desktop client.",
      internalWorkings:
        "Powered by the W3C Document Picture-in-Picture API (`window.documentPictureInPicture.requestWindow()`). It dynamically clones all application styles into the child window, synchronizes audio/video state across processes via BroadcastChannel, and executes MediaPipe landmark tracking and WebGL 3D bone kinematics inside the isolated HUD frame.",
      initialization:
        "Visit /hastivo/companion and click 'Detach Floating HUD'. If Document Picture-in-Picture is unsupported, it gracefully falls back to a standalone desktop popup window or an interactive embedded HUD.",
      stepByStepUsage: [
        "1. Open your video meeting (e.g., Google Meet on Chrome or Edge).",
        "2. On Hastivo, click 'Detach Floating HUD' to spawn the spatial overlay.",
        "3. Drag the floating window over your meeting window and adjust its position.",
        "4. Enable 'Meeting Mic' so incoming speech is translated into 3D ISL avatar gestures.",
        "5. Enable 'Sign Camera' to translate your gestures into structured sentences and synthesized voice.",
        "6. Click the Copy icon on any generated sentence to instantly paste it into your meeting chat.",
      ],
      capabilities: [
        "W3C Document Picture-in-Picture always-on-top windowing",
        "visionOS spatial frosted glass aesthetics with neon coral accents",
        "Two-way mode switching (Speech-to-Sign avatar & Sign-to-Voice dictation)",
        "Mini-pill mode (340x160) for minimal screen footprint during presentations",
        "BroadcastChannel cross-window synchronization with parent Hastivo tab",
        "Zero-latency volatile RAM MediaPipe hand landmark tracking",
      ],
      examples: [
        "Participating in a Google Meet interview while seeing the live 3D signing avatar in the corner of your screen.",
        "Attending a college lecture on Microsoft Teams and following along with automated ISL translation.",
        "Presenting a project on Zoom and signing directly into the HUD to speak aloud to hearing colleagues.",
      ],
      tips: "Use the 'Mini Pill' toggle in the HUD header to collapse the window to a compact size when you need more screen real estate for slide decks or screen sharing.",
      troubleshooting:
        "If the floating window does not pop out, verify that your browser allows popups for Hastivo and that you are using Chrome 116+ or Edge. Fallback popup mode will activate automatically if DPiP is unavailable.",
      faqs: [
        {
          q: "Does the floating window stay visible when I switch apps?",
          a: "Yes. Document Picture-in-Picture is an OS-level always-on-top window that floats over all active applications, including browsers, desktop Zoom, and PowerPoint.",
        },
        {
          q: "Does it record or store my video call audio?",
          a: "Never. Audio is processed transiently in memory using the Web Speech API and MediaPipe landmarks remain strictly volatile in RAM.",
        },
        {
          q: "Can I adjust avatar signing speed in the HUD?",
          a: "Yes, you can toggle between 0.75x, 1.0x, and 1.25x playback speeds directly in the HUD controls.",
        },
      ],
      integrations:
        "Directly integrates with the 3D Kinematics Avatar Engine, Web Speech API, MediaPipe Hand Tracking, and the Hastivo XP Progression Engine.",
      learningJourney:
        "Bridges classroom and asynchronous learning into real-time professional video conferencing, unlocking accessible communication anywhere.",
      xpOpportunities:
        "Earn 5 XP for completing this interactive tutorial, plus 15 XP for every productive video conferencing companion session.",
      milestones: "Unlocks at 110 XP and contributes towards the 'Universal Communicator' badge.",
    },
  },
};
