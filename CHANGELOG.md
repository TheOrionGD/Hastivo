# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.3.0] - 2026-11-29

### Added
- **Experience Points (XP) & NTA JEE-Style Percentile Engine**:
  - Implemented competitive examination percentile formula: $\text{Percentile} = \frac{\text{Count of users with XP} \le \text{Candidate's XP}}{\text{Total Valid Users}} \times 100$, rounded to 4 decimal places.
  - Excluded administrators from the competitive percentile pool to maintain fair gamification.
  - Dynamic XP-gated feature unlocking matrix: `text-to-sign` (20 XP), `sign-to-text` (40 XP), `conversation` (60 XP), `learn-isl` (80 XP), `video-studio` (100 XP), `floating-companion` (110 XP), `reviews-post` (120 XP), `community` (130 XP), `create-group` (140 XP), and `ai-orb` (150 XP).
  - Client-side React context `XPContext.jsx` with real-time level progression, streak tracking, and unlock status helpers (`isFeatureUnlocked`).
  - Unit test suite in `testing/test_xp_engine.js` validating percentile calculation, tie-breaks, and milestone unlocks.
- **Guest Access Governance, 24-Hour Rolling Rate Limiter & Anonymous Data Migration**:
  - Anonymous guest cap set to 50 XP maximum (`GUEST_MAX_XP = 50`).
  - Implemented 24-hour rolling window rate limiting per IP address/guest ID (2 requests/day for core translation endpoints), resetting 24 hours from the initial request timestamp rather than arbitrary clock midnight.
  - Seamless anonymous-to-authenticated data migration: transfers guest usage history, preferences, and accumulated XP upon Google OAuth or email sign-in.
  - Dedicated unit tests in `testing/test_rate_limiter.js` verifying window sliding and IP-based rate limiting.
- **Universal Feature-Based Interactive Onboarding & Tutorial System**:
  - Reusable tutorial modal template (`FeatureTutorialModal.jsx`) dynamically adapting across all application modules.
  - Deep-dive documentation system (`FeatureDocumentationModal.jsx`) presenting structured 13-point breakdowns: Overview, Internal Mechanics, Initialization, Step-by-Step Usage, Capabilities, Examples, Tips, Troubleshooting, FAQs, Integrations, Learning Journey, XP Opportunities, and Milestones.
  - Centralized registry `client/src/config/tutorialRegistry.js` covering 13 core modules with automated verification in `testing/test_tutorial_registry.js`.
  - Tutorial completion bonus (+5 XP) per newly mastered feature.
  - Persistent "Tutorial" tag across all studio headers for revisiting feature guides on demand.
- **Spatial Floating Companion HUD for Cross-App Video Calls**:
  - W3C Document Picture-in-Picture (`window.documentPictureInPicture.requestWindow()`) implementation in `client/src/services/companion/companionWindowManager.js`.
  - Always-on-top desktop overlay capable of floating above third-party applications (Google Meet on Chrome/Edge, Microsoft Teams, WhatsApp Web, Zoom).
  - Apple Vision Pro / visionOS frosted glass UI (`backdrop-blur-3xl`, neon coral glows, `BorderBeam` indicator).
  - Bidirectional real-time translation:
    - *Meeting Audio $\to$ Sign*: Transcribes meeting speech, parses into Indian Sign Language (ISL) SOV grammar tokens, and drives 3D humanoid avatar bone kinematics (0.75x, 1.0x, 1.25x speed options).
    - *Local Camera Sign $\to$ Voice*: Extracts MediaPipe 3D hand landmarks in volatile RAM, structures sentences via Groq AI, dictates speech via Web Speech TTS, and offers one-click clipboard copy for meeting chats.
  - Mini-Pill mode (340x160) for minimal screen obstruction during presentations.
  - Inter-window communication via `BroadcastChannel('hastivo_companion')` and automatic stylesheet replication.
  - Pinned in `GlassDock.jsx` with HUD badge and locked/unlocked state management.
  - New page route at `/hastivo/companion`.

### Changed
- Updated `GlassDock.jsx` navigation items to display live XP lock badges for features requiring higher milestone tiers.
- Integrated `/hastivo/companion` into TanStack Start file-based routing with full SSR and Nitro production bundle compatibility.

---

## [2.2.0] - 2026-11-28

### Added
- **Full Software Testing Life Cycle (STLC) Implementation (Phases 1 through 6)**:
  - Phase 1: Requirement Analysis & Traceability (`testing/01-requirement-analysis/`) with complete RTM mapping all functional and non-functional specifications.
  - Phase 2: Master Test Planning (`testing/02-test-planning/`) detailing test entry/exit criteria, resource allocations, and risk management.
  - Phase 3: Comprehensive Test Case Design (`testing/03-test-case-design/`) covering unit, integration, system, acceptance, security, regression, and performance.
  - Phase 4: Test Environment Setup (`testing/04-test-environment/`) with mockless in-memory server harnesses.
  - Phase 5: Test Execution Suite (`testing/05-test-execution/`) containing 19 standalone category execution scripts and 41/41 passing automated tests.
  - Phase 6: Test Closure & Sign-Off (`testing/06-test-closure/`) validating zero unresolved critical defects.
- **Master Quality Audit & Zero-Known-Defect Validation (`testing/final-quality-audit/`)**:
  - Authored 10 exhaustive audit deliverables: `FINAL_AUDIT_REPORT.md`, `CODE_COVERAGE_REPORT.md`, `REQUIREMENT_COVERAGE_REPORT.md`, `ADVANCED_TEST_EXECUTION_REPORT.md`, `SECURITY_AUDIT_REPORT.md`, `PERFORMANCE_RELIABILITY_REPORT.md`, `AI_CV_VALIDATION_REPORT.md`, `FINAL_DEFECT_REGISTER.md`, `REGRESSION_VERIFICATION_REPORT.md`, and `ZERO_KNOWN_DEFECT_ASSESSMENT.md`.
  - Attained final evidence-based release decision: **APPROVED** (100% test pass rate, zero known unresolved defects).
- **Agile Quality Management & Visualizations**:
  - Implemented 13-sheet Agile Tracker in `Hastivo_Agile_Tracker.xlsx`.
  - Added full implementation of the 7 Traditional QC Tools (Check Sheet, Histogram, Pareto Chart, Ishikawa Cause & Effect, Scatter Diagram, Control Chart, Flow Chart).
  - Added full implementation of the 7 New Quality Management & Planning Tools (Affinity Diagram, Relations Diagram, Tree Diagram, Matrix Diagram, Matrix Data Analysis, PDPC, Activity Network Diagram).
  - Time-based state transitions embedded in Trello Kanban board representing complete team workflow.
- **Automated Security Scanner (`testing/tools/audit_secrets.py`)**:
  - Comprehensive SAST scanner checking 30+ regex secret patterns across the monorepo; verified 100% clean with zero exposed secrets.

### Fixed
- **DEF-01 (High Severity - Security/Auth)**: Fixed anonymous guest authentication token in `server/server.js:824`. Opaque string token replaced with standard signed JWT (`jwt.sign`), resolving 401 unauthorized failures when guests accessed `/api/v1/auth/me`.
- **DEF-02 (Medium Severity - Schema Contract)**: Corrected user registration test fixtures across test suites to supply required `displayName` field matching Mongoose `User` schema definition.
- **DEF-03 (Medium Severity - TypeScript Compatibility)**: Resolved TS5095 deprecation warning in `app/tsconfig.json` by replacing legacy `baseUrl` with modern path mappings (`@/*: ["./src/*"]`).
- **DEF-04 (Low Severity - Frontend Dependency)**: Added missing `react-day-picker` dependency in `app/package.json` required by calendar picker components.

### Changed
- Standardized engineering team structure under **Team Hastivo**:
  - Member 1: Technical Lead
  - Member 2: Development Engineer
  - Member 3: Automation Engineer
  - Member 4: Quality Engineer
- Strengthened JWT security policy in `server/server.js` with production high-entropy secret checks and sanitized error output.
- Refactored test script regex checks to prevent false-positive private key alarms in automated secret audits.

---

## [2.1.0] - 2026-11-13

### Added
- **Full Smooth UI Component Suite (187+ Components, 207 Export Aliases)**:
  - Centralized TypeScript barrel export in `client/src/components/ui/smoothui/index.ts` with comprehensive dual-case aliases (e.g. `AiCore` & `AICore`, `PerspectiveText3d` & `PerspectiveText3D`).
  - 100% active in-project component utilization across all 50+ screens and layout surfaces.
- **Complete Typography & Text Motion Suite (34 / 34 Features)**:
  - Implemented 14 modern text motion components: `blur-out-up`, `kinetic-center-build`, `kinetic-type-scroll`, `line-by-line-slide`, `mask-reveal-up`, `micro-scale-fade`, `scale-down-fade`, `short-slide-down`, `short-slide-right`, `soft-blur-in`, `spring-scale-in`, `stagger-from-center`, `stagger-from-edges`, and `top-down-letters`.
  - Seamlessly paired with the existing 20 motion components (`bottom-up-letters`, `depth-parallax-words`, `fade-through`, `focus-blur-resolve`, `gravity-letters`, `per-character-rise`, `per-word-crossfade`, `perspective-text-3d`, `reveal-text`, `rolling-text`, `scramble-hover`, `scroll-reveal-paragraph`, `shared-axis-x/y/z`, `shimmer-sweep`, `shine-text`, `text-morph`, `typewriter-text`, `wave-text`).
- **Comprehensive Multimodal Assistive AI Family in Hastivo AI Assistant (`HastivoAIChatPage.jsx`)**:
  - `AIConversation`: Real-time streaming conversation container with scroll anchoring.
  - `AIMessage`: Origin-aware message bubbles with clipboard copy actions.
  - `SiriOrb` & `AIOrbFace`: Reactive audio-driven companion visuals reflecting idle, listening, processing, and streaming states.
  - `AIContextMeter`: Live visual ring tracking context window and token usage.
  - `AISuggestions`: Contextual language-specific quick prompts.
  - `AITaskList`: Multi-phase checklist execution for spatial neural processing.
  - `AIToolCall`: Expandable telemetry inspector for MediaPipe and kinematic models.
  - `AICitation`: Authoritative institutional references (ISLRTC, NCERT).
  - `AISources`: External linguistic sources card.
  - `AIApproval`: Autonomous multi-signature action guard.
  - `AIArtifact`: Dual-tab code and visual preview inspector for synthesized ISL neural vectors.
  - `AILoader`: High-frequency grid wave animation.
  - `BorderBeam` & `ShimmerSweep`: High-tech visual surface highlights.
- **Full Screen Integration Across All 50+ Application Routes**:
  - Integrated into all 19 core Hastivo studios (Video Studio, Sign-to-Text, Text-to-Sign, Speech Studio, Real-Time Conversation, ISL Explorer, Community Hub, Collaboration, Dashboard, and Settings).
  - Integrated into all 8 Guest Portal screens (Guest AI, Community, Dashboard, Explorer, Reviews, Sign/Text studios, Translation).
  - Integrated into all 10 Admin Management portals (Dashboard, Telemetry, Health Monitor, AI Config, Moderation Queue, Category & User Management).
  - Integrated across Research Documentation chapters (`accessibility`, `architecture`, `corpus`, `grammar`), Auth forms (OTP, biometric unlock, registration), and Landing surfaces.

### Changed
- Standardized Radix UI primitive imports (`@radix-ui/react-context-menu`, `@radix-ui/react-slot`, `@radix-ui/react-popover`) in Smooth UI modules.
- Enhanced `HastivoUserLayout`, `AdminLayout`, and `GuestLayout` with dynamic text motion header wrappers and status indicators.
- Verified production build via Vite and Nitro SSR for Cloudflare Workers (4,579 modules transformed with 0 errors in 2.53s).

---

## [2.0.0] - 2026-11-12

### Added
- Migration to modern TanStack Start + Nitro Cloudflare SSR architecture.
- Modularized services directory into clean client/server structure.
- Enhanced 7-language localization system with real-time bidirectional translation (EN, HI, TA, TE, KN, ML, UR).
- Integrated MediaPipe 3D hand tracking and Three.js kinematic avatar pipelines.

---

## [1.0.0] - 2026-11-03

### Added
- **Core Multi-Service Architecture**:
  - Express.js Backend API Gateway (`port 5000`) with authentication, translation forwarding, and admin routes.
  - Python FastAPI AI Language Engine (`port 8000`) for text-to-sign grammar translation and multi-lingual moderation.
  - Python FastAPI Computer Vision Engine (`port 8001`) with MediaPipe hands and gesture classification.
  - Express/WebSocket Duplex Microservice (`port 5002`) for real-time bidirectional communication and delivery alerts.
- **3D Procedural Avatar Rig & Mixamo Integration**:
  - FBX avatar rig support for X-Bot (Female) and Y-Bot (Male).
  - Kinematic gesture generation and fingerspelling coordinate engine.
- **Automated Verification & E2E Testing Suite**:
  - Multi-service end-to-end integration test runner.
- **Comprehensive Documentation**:
  - OpenAPI 3.0 specification (`docs/openapi.yaml`).
  - Architectural specifications and deployment guides.
