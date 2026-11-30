/**
 * Central footer configuration for Hastivo's Frosted Liquid Glass interface.
 * Maps all icons, real routes, and verified academic & legal endpoints.
 */
export const footerConfig = {
  brand: {
    name: "Hastivo",
    version: "v2.3.3",
    tagline: "Vibrant Connections Through Language Colors",
    mission: "Bridging communities with cutting-edge AI and real-time accessibility solutions.",
  },
  highlights: [
    { label: "Global Ready", icon: "globe" },
    { label: "Secure by Design", icon: "shield" },
    { label: "Lightning Fast", icon: "zap" },
    { label: "Inclusive for All", icon: "heart" },
  ],
  sections: [
    {
      id: "platform-modules",
      title: "Platform Modules",
      subtitle: "Explore our powerful modules",
      viewAllTo: "/hastivo/dashboard",
      icon: "layout-grid",
      tiles: [
        {
          label: "Sign-to-Text Studio",
          to: "/hastivo/sign-to-text",
          icon: "edit-3",
          description: "MediaPipe 21-point hand tracking",
        },
        {
          label: "Speech/Text-to-Sign",
          to: "/hastivo/text-to-sign",
          icon: "message-circle",
          description: "3D avatar kinematic bone engine",
        },
        {
          label: "Dual Conversation",
          to: "/hastivo/conversation",
          icon: "split",
          description: "Duplex WebSocket speech & sign relay",
        },
        {
          label: "ISL Vocabulary Explorer",
          to: "/hastivo/explorer",
          icon: "book-open",
          description: "Structured Indian Sign Language lexicon",
        },
        {
          label: "Translation History",
          to: "/hastivo/history",
          icon: "history",
          description: "Audit trail and translation logs",
        },
      ],
    },
    {
      id: "academic-research",
      title: "Academic Research",
      subtitle: "Research. Analyze. Innovate.",
      viewAllTo: "/research/architecture",
      icon: "graduation-cap",
      tiles: [
        {
          label: "Architecture & ER Specs",
          to: "/research/architecture",
          icon: "bar-chart-2",
          description: "6 Decoupled microservices architecture",
        },
        {
          label: "Corpus: INCLUDE-50 & ISL-CSLTR",
          to: "/research/corpus",
          icon: "database",
          description: "Standardized ISL research benchmarks",
        },
        {
          label: "Grammar: SOV Topic-Comment",
          to: "/research/grammar",
          icon: "file-text",
          description: "Syntactic SVO to SOV parsing engine",
        },
        {
          label: "Accessibility & Privacy",
          to: "/research/accessibility",
          icon: "lock",
          description: "Volatile RAM vector processing",
        },
      ],
    },
    {
      id: "legal-security",
      title: "Legal & Security",
      subtitle: "Your data, our priority.",
      viewAllTo: "/privacy",
      icon: "shield-check",
      tiles: [
        {
          label: "Accessibility Hub",
          to: "/accessibility",
          icon: "shield",
          description: "WCAG 2.2 AA compliant guidelines",
        },
        {
          label: "Privacy Policy",
          to: "/privacy",
          icon: "file-text",
          description: "Zero cloud camera stream retention",
        },
        {
          label: "Terms & Conditions",
          to: "/terms",
          icon: "file-check",
          description: "Service usage and licensing scope",
        },
        {
          label: "Verify Account",
          to: "/verify-account",
          icon: "user-check",
          description: "Permanent account identity validation",
        },
        {
          label: "Forgot Password",
          to: "/forgot-password",
          icon: "lock",
          description: "Secure account credential recovery",
        },
      ],
    },
  ],
  copyright: "© 2026 Hastivo. Shared for academic and accessibility evaluation.",
  attribution: "Engineered with empathy for Deaf Accessibility",
};

export default footerConfig;
