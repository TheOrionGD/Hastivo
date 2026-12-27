# Hastivo — Real-Time Indian Sign Language Assistive Communication & 3D Kinematics Platform

[![CI/CD Pipeline](https://github.com/theoriongd/hastivo/actions/workflows/ci.yml/badge.svg)](https://github.com/theoriongd/hastivo/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/Node.js-20.x%20%7C%2022.x-brightgreen.svg)](https://nodejs.org/)
[![Python Version](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![Release Status](https://img.shields.io/badge/Release-v2.3.0%20(Zero--Defect)-orange.svg)](file:///p:/Hastivo/CHANGELOG.md)
[![STLC Status](https://img.shields.io/badge/STLC%20Phases-6%20of%206%20Complete-107c41.svg)](file:///p:/Hastivo/POWERBI_QUALITY_DASHBOARD.html)

---

## 1. Project Introduction

**Hastivo** is a production-grade, distributed, full-stack assistive communication platform engineered specifically for the **18+ million Deaf, Hard-of-Hearing, and non-verbal individuals across India**. 

### The Problem
Traditional communication channels, digital meeting tools (such as Google Meet, Microsoft Teams, WhatsApp Web, and Zoom), and public institutional interfaces rely almost entirely on acoustic speech or written prose. Native Indian Sign Language (ISL) users face profound communication barriers due to linguistic syntactic differences (English and Hindi typically follow Subject-Verb-Object [SVO] structures, whereas ISL strictly operates on Subject-Object-Verb [SOV] topic-comment grammar) and a severe shortage of certified human interpreters.

### Proposed Solution
Hastivo bridges this divide through real-time bidirectional translation:
1. **Spoken/Written Language $\to$ 3D ISL Avatar Kinematics:** Converts natural language speech and text into grammatical ISL SOV gloss sequences and renders them via interactive 3D humanoid avatar bone kinematics.
2. **Camera Sign Language $\to$ Structured Speech/Text:** Extracts 21-point 3D hand landmarks at 30+ FPS directly in volatile client RAM using MediaPipe, translates gestures into structured sentences via Groq AI, synthesizes natural voice dictation, and allows one-click clipboard copying.
3. **Cross-Platform Spatial Video Conferencing:** Provides an operating-system-level, always-on-top floating HUD powered by the W3C Document Picture-in-Picture (DPiP) API that hovers over third-party video call windows without requiring video data transmission.

### Intended Audience & Stakeholders
- **Primary Users:** Deaf and Hard-of-Hearing individuals, native ISL signers, and non-verbal communicators.
- **Hearing Interlocutors:** Educators, healthcare professionals, public sector officials, family members, and corporate colleagues.
- **Enterprise & Institutions:** Inclusive workplaces, accessibility audit bodies, educational institutes, and healthcare networks.

---

## 2. Overview

Hastivo operates as a distributed system composed of a client-side modern SSR progressive web application, an Express.js API gateway, a duplex WebSocket microservice, an AI language grammar engine, and an edge computer vision landmark extraction pipeline. 

```
                                  +---------------------------------------------+
                                  |         HASTIVO DISTRIBUTED SYSTEM          |
                                  +---------------------------------------------+
                                                         |
         +-----------------------------------------------+-----------------------------------------------+
         |                                               |                                               |
         v                                               v                                               v
+-----------------------+                     +-----------------------+                     +-----------------------+
|    CLIENT TIER        |                     |   GATEWAY & REALTIME  |                     |   AI & CV ENGINES     |
| - TanStack Start SSR  |                     | - Express API Gateway |                     | - Python FastAPI NLP  |
| - 187+ SmoothUI Comps | <=================> | - WebSocket Microserv | <=================> | - MediaPipe Tracking  |
| - DPiP Floating HUD   |    HTTPS / WSS      | - JWT / Rate Limiter  |     REST / IPC      | - Three.js Kinematics |
| - XP & JEE Percentile |                     | - MongoDB Persistence |                     | - Groq AI Synthesis   |
+-----------------------+                     +-----------------------+                     +-----------------------+
```

### Primary Workflows
- **Asynchronous Translation:** Users type or dictate text to generate immediate 3D bone animation sequences with configurable playback speeds (0.75x, 1.0x, 1.25x).
- **Synchronous Duplex Communication:** Hearing and Deaf communicators join dedicated synchronized rooms over WebSockets where speech is transcribed to sign and sign is dictated to voice in real time.
- **Spatial Meeting Companion:** A detachable VisionOS-styled HUD pops out into an OS-level always-on-top window, hovering over Google Meet, Teams, or Zoom.
- **Gamified Progression & Education:** Platform interactions accumulate Experience Points (XP) governed by an NTA JEE Main-style percentile engine that unlocks advanced features while maintaining a non-admin competitive cohort.

---

## 3. Key Features

### 3D Kinematics Avatar Studio (`/hastivo/text-to-sign`)
Transforms typed or spoken English, Hindi, and regional sentences into grammatical ISL gloss sequences mapped directly to a 3D rigged humanoid avatar in Three.js. Supports speed adjustments, orthographic fingerspelling for out-of-vocabulary nouns, and pause/scrub kinematic timelines.

### Edge Computer Vision Sign-to-Text Studio (`/hastivo/sign-to-text`)
Extracts 21-point 3D hand landmarks in real time using MediaPipe. Processes geometric vectors purely in volatile browser RAM to classify gestures without storing raw video streams, preserving total biometric privacy.

### Spatial Floating Companion HUD (`/hastivo/companion`)
A detached visionOS frosted glass window implemented via the W3C Document Picture-in-Picture API (`window.documentPictureInPicture.requestWindow()`). Hovers persistently over third-party applications (Google Meet, WhatsApp Web, Microsoft Teams, Zoom) to provide simultaneous speech-to-sign translation and sign-to-speech dictation. Features a 340×160 mini-pill mode for screen-sharing presentations.

### Real-Time Duplex Communication Studio (`/hastivo/conversation`)
Synchronizes hearing and signing participants in dedicated rooms via a dedicated Node.js WebSocket microservice (`services/server.js:5002`). Transcribes incoming audio and broadcasts avatar glosses simultaneously with sub-80ms message delivery.

### Experience Points (XP) & NTA JEE-Style Percentile Engine (`/hastivo/xp`)
Evaluates user rank against the valid platform cohort using the official National Testing Agency (NTA) percentile formula:
$$\text{Percentile} = \left( \frac{\text{Count of candidates with XP} \le \text{User's XP}}{\text{Total Valid Non-Admin Users}} \right) \times 100$$
Features are dynamically unlocked across XP milestones: 20 XP (`text-to-sign`), 40 XP (`sign-to-text`), 60 XP (`conversation`), 80 XP (`learn-isl`), 100 XP (`video-studio`), 110 XP (`floating-companion`), 120 XP (`reviews-post`), 130 XP (`community`), 140 XP (`create-group`), and 150 XP (`ai-orb`).

### Universal Feature-Based Interactive Onboarding & Tutorial Registry
A dynamic onboarding system that intercepts first-time visits to any module using `FeatureTutorialModal.jsx`. Access to functional pages is blocked until the user completes the tutorial. Each feature features a persistent "Tutorial" tag linking to a comprehensive 13-point documentation modal (`FeatureDocumentationModal.jsx`) covering overview, internal mechanics, usage steps, troubleshooting, FAQs, and XP opportunities.

### 24-Hour Rolling Rate Limiter & Guest Data Migration
Restricts anonymous guests to 50 XP maximum and 2 core translation requests per day. The 24-hour rate limit slides dynamically from the exact initial request timestamp rather than an arbitrary midnight reset. Upon Google OAuth or email sign-in, all local guest activity history, preferences, and accumulated XP migrate seamlessly to the authenticated account.

---

## 4. System Architecture & The 6 Core Modules

Hastivo is partitioned into six decoupled subsystems:

```mermaid
flowchart TD
    subgraph M1 ["1. Client Application (client/)"]
        ClientCore["TanStack Start + Nitro SSR"]
        SmoothUI["187+ SmoothUI Components"]
        DPiPHUD["Spatial Floating Companion HUD"]
        XPCtx["XPContext & Percentile State"]
    end

    subgraph M2 ["2. Backend API Gateway (server/)"]
        Gateway["Express.js Server (:5000)"]
        JWTSec["JWT & Guest Token Signer"]
        RateLimit["24h Rolling Rate Limiter"]
        XPEng["JEE Percentile Calculator"]
    end

    subgraph M3 ["3. Real-Time Microservice (services/)"]
        WSServer["WebSocket Microservice (:5002)"]
        RoomMgr["Duplex Room Relay Manager"]
        Brevo["Brevo Notification Dispatcher"]
    end

    subgraph M4 ["4. AI Grammar Service (models/)"]
        FastAPI_NLP["Python FastAPI Engine (:8000)"]
        SVO_SOV["SVO to SOV Grammar Parser"]
        GroqAI["Groq AI Sentence Synthesizer"]
    end

    subgraph M5 ["5. Computer Vision Engine (images/)"]
        FastAPI_CV["Python OpenCV Engine (:8001)"]
        MediaPipe["MediaPipe 21-Point Hand Tracking"]
        VolatileRAM["Volatile RAM Vector Classifier"]
    end

    subgraph M6 ["6. Persistence Tier (database/)"]
        Mongoose["MongoDB Atlas / Local"]
        Schemas["User, UserActivity, AuditLog,\nConversations, Preferences"]
    end

    ClientCore -->|REST API / HTTPS| Gateway
    ClientCore <-->|Duplex WebSocket| WSServer
    DPiPHUD <-->|BroadcastChannel| ClientCore
    Gateway -->|Proxies NLP Requests| FastAPI_NLP
    Gateway -->|Proxies CV Requests| FastAPI_CV
    Gateway -->|Mongoose ORM| Mongoose
    WSServer -->|Audit & Activity Logs| Mongoose
    Mongoose --> Schemas
```

### Architectural Breakdown of the 6 Modules:
1. **Client Application (`client/`):** Built with TanStack Start, Vite 8, and Nitro SSR for Cloudflare Workers. Features 187+ SmoothUI glass components, Three.js 3D avatar rendering, and the W3C Document Picture-in-Picture window manager.
2. **Backend Gateway (`server/`):** Express REST API running on port 5000. Coordinates authentication, enforces production JWT secret strength, executes the NTA JEE percentile algorithm, applies 24-hour rolling rate limits, and routes requests to auxiliary microservices.
3. **Real-Time Duplex Microservice (`services/`):** Standalone Node.js service running on port 5002. Handles WebSocket duplex communication rooms between hearing and signing participants with automated email alerts via Brevo.
4. **AI Grammar & Language Engine (`models/`):** Python 3.10+ FastAPI microservice running on port 8000. Parses Hindi/English text into ISL SOV gloss syntax and leverages Groq AI for natural phrase expansion.
5. **Computer Vision & Hand Tracking Engine (`images/`):** Python 3.10+ FastAPI service running on port 8001 utilizing OpenCV and MediaPipe. Provides 3D landmark extraction and spatial vector classification in volatile memory.
6. **Persistence & Governance Tier (`database/` & `testing/`):** MongoDB persistence schemas with automated TTL indexing, paired with a complete 6-Phase STLC test framework, 19 standalone category suites, and 46/46 passing automated tests.

---

## 5. Technology Stack

| Category | Technology | Verified Responsibility |
|---|---|---|
| **Frontend Framework** | TanStack Start (React 19) | Server-side rendering (SSR), file-based routing, and layout hydration |
| **Build & Bundler** | Vite 8 + Nitro | Client and server bundle compilation with Cloudflare Workers target |
| **Styling & UI Suite** | Tailwind CSS + SmoothUI | 187+ frosted glass components, Lucide icons, Framer Motion animations |
| **3D Rendering** | Three.js + @react-three/fiber | Humanoid avatar skeleton kinematics and real-time bone joint rotation |
| **Windowing API** | W3C Document Picture-in-Picture | Operating-system-level always-on-top spatial companion window |
| **Backend Gateway** | Node.js (v20/v22) + Express.js | REST API routing, rate limiting, and microservice proxying |
| **Real-Time Protocol** | WebSocket (`ws`) | Low-latency duplex room synchronization on port 5002 |
| **NLP Microservice** | Python 3.10+ + FastAPI | English/Hindi grammar parsing, SOV transformation, gloss vectors |
| **Computer Vision** | OpenCV + Google MediaPipe | 21-point hand landmark extraction and geometric gesture classification |
| **AI Inference** | Groq AI SDK (`groq-sdk`) | LLM-based sign gesture sentence structuring and natural language synthesis |
| **Database & ODM** | MongoDB + Mongoose | Document storage for users, activities, audit logs, and preferences |
| **Authentication** | JSON Web Tokens (JWT) + Firebase | High-entropy production signed JWTs, guest tokens, and Google OAuth |
| **Email Service** | Brevo REST API | Password recovery and restriction alert transactional notifications |
| **Test Automation** | Node Test Runner, Jest, Pytest | 6-Phase STLC execution suite covering 46 verified automated tests |

---

## 6. Project Structure

```
Hastivo/
├── .github/
│   └── workflows/
│       ├── ci.yml                     # Continuous integration workflow (SAST, Tests, Build)
│       └── release.yml                # Release governance and tag validation pipeline
├── client/                            # TanStack Start + Nitro SSR Client
│   ├── src/
│   │   ├── components/                # UI components (SmoothUI, Glass, Avatars)
│   │   │   ├── companion/             # SpatialCompanionHUD.jsx (visionOS floating HUD)
│   │   │   ├── glass/                 # GlassDock.jsx, GlassCard.jsx, GlassButton.jsx
│   │   │   └── tutorials/             # FeatureTutorialModal, FeatureDocumentationModal
│   │   ├── config/                    # tutorialRegistry.js (13 modules, 13-point docs)
│   │   ├── context/                   # XPContext.jsx (XP progression and percentile provider)
│   │   ├── routes/                    # 80+ file-based routes (/hastivo/companion, etc.)
│   │   └── services/                  # companionWindowManager.js (DPiP lifecycle manager)
├── server/                            # Node.js Express Backend Gateway (:5000)
│   ├── server.js                      # Gateway entry point, REST routes & proxy logic
│   ├── xpEngine.js                    # NTA JEE percentile formula & milestone unlock matrix
│   └── middleware/
│       └── rateLimiter.js             # 24-hour sliding window guest rate limiter
├── services/                          # Real-Time Duplex WebSocket Microservice (:5002)
│   ├── server.js                      # WebSocket room server & participant sync
│   └── brevoService.js                # Brevo email dispatch helper
├── models/                            # Python FastAPI AI Grammar Engine (:8000)
│   ├── app/
│   │   ├── main.py                    # FastAPI entry point
│   │   └── modules/grammar_parser.py  # SVO to SOV grammar converter
│   └── requirements.txt               # Python dependencies
├── images/                            # Python OpenCV & MediaPipe Vision Service (:8001)
│   ├── app/
│   │   ├── main.py                    # FastAPI vision server
│   │   └── modules/gesture_classifier.py # Hand landmark classification
│   └── requirements.txt               # Computer vision dependencies
├── database/                          # Mongoose Schemas & Database Models
│   └── index.js                       # User, UserActivity, Conversation, AuditLog models
├── testing/                           # Comprehensive 6-Phase STLC Test Framework
│   ├── test_xp_engine.js              # Unit tests for JEE percentile and unlock progression
│   ├── test_rate_limiter.js           # Unit tests for 24-hour sliding window rate limiting
│   ├── test_tutorial_registry.js      # Unit tests for 13-point documentation completeness
│   ├── tools/audit_secrets.py         # Automated SAST scanner checking 30+ secret patterns
│   └── 05-test-execution/             # 19 standalone category execution scripts
├── CHANGELOG.md                       # Complete release history and v2.3.0 changes
├── CONTRIBUTING.md                    # Engineering governance and 4-member review scope
├── CODE_OF_CONDUCT.md                 # Community guidelines and video conference decorum
├── SECURITY.md                        # Vulnerability disclosure, JWT & DPiP security policy
├── Hastivo_Agile_Tracker.xlsx         # 13-sheet Agile PM tracker & STLC governance matrix
├── POWERBI_QUALITY_DASHBOARD.html     # Interactive quality metrics & Gantt dashboard
└── package.json                       # Root monorepo workspace configuration
```

---

## 7. Prerequisites

Before setting up Hastivo, ensure the host machine meets the following runtime requirements:

- **Node.js:** v20.x or v22.x LTS (`node -v`)
- **npm:** v10.x+ (`npm -v`)
- **Python:** v3.10 or v3.11 (`python --version`)
- **MongoDB:** v6.0 or higher (Local daemon or MongoDB Atlas connection URI)
- **Git:** v2.30+
- **Modern Chromium Browser:** Google Chrome 116+ or Microsoft Edge (required for Document Picture-in-Picture API support)

---

## 8. Installation and Setup

### Step 1: Clone Repository
```bash
git clone https://github.com/theoriongd/hastivo.git
cd hastivo
```

### Step 2: Install Monorepo Dependencies
Install root workspace dependencies and client packages:
```bash
# Install root dependencies
npm install

# Install client packages
npm --prefix client install

# Install services microservice packages
npm --prefix services install
```

### Step 3: Install Python Dependencies
Set up virtual environments and install requirements for the AI and CV engines:
```bash
# AI Grammar Engine
python -m pip install -r models/requirements.txt

# Computer Vision Engine
python -m pip install -r images/requirements.txt
```

### Step 4: Configure Environments
Copy the template configuration files into their respective service directories:
```bash
cp server/.env.example server/.env
cp services/.env.example services/.env
cp models/.env.example models/.env
cp images/.env.example images/.env
```

---

## 9. Environment Configuration

### Gateway Service Configuration (`server/.env`)

| Variable | Description | Required | Default / Example |
|---|---|---|---|
| `PORT` | HTTP port for the Express REST gateway | Yes | `5000` |
| `NODE_ENV` | Application environment (`development` / `production`) | Yes | `development` |
| `JWT_SECRET` | Secret key for signing authentication JWTs (min 32 chars) | Yes | `<secure-random-key>` |
| `MONGODB_URI` | MongoDB Atlas or local connection string | Yes | `mongodb://localhost:27017/hastivo` |
| `AI_SERVICE_URL` | Upstream URL for Python NLP FastAPI engine | Yes | `http://localhost:8000` |
| `CV_SERVICE_URL` | Upstream URL for Python CV FastAPI engine | Yes | `http://localhost:8001` |
| `MICROSERVICE_URL`| Upstream URL for WebSocket microservice | Yes | `http://localhost:5002` |
| `GROQ_API_KEY` | Groq AI API key for natural language sentence structuring | Optional | `<groq-api-token>` |
| `BREVO_API_KEY` | Brevo API key for transactional email notifications | Optional | `<brevo-api-key>` |

### Duplex Microservice Configuration (`services/.env`)

| Variable | Description | Required | Default / Example |
|---|---|---|---|
| `PORT` | WebSocket and health check port | Yes | `5002` |
| `NODE_ENV` | Application execution environment | Yes | `development` |
| `BREVO_API_KEY` | Transactional email dispatch token | Optional | `<brevo-key>` |
| `BREVO_SENDER_EMAIL`| Verified sender address for notifications | Yes | `notifications@hastivo.isl` |

### AI Grammar Configuration (`models/.env`)

| Variable | Description | Required | Default / Example |
|---|---|---|---|
| `PORT` | Port for FastAPI NLP server | Yes | `8000` |
| `HOST` | Bind host address | Yes | `0.0.0.0` |
| `GROQ_API_KEY` | API token for Groq LLM inference | Optional | `<groq-api-token>` |

### Computer Vision Configuration (`images/.env`)

| Variable | Description | Required | Default / Example |
|---|---|---|---|
| `PORT` | Port for FastAPI computer vision server | Yes | `8001` |
| `MIN_DETECTION_CONFIDENCE` | MediaPipe hand detection threshold | Yes | `0.65` |
| `MIN_TRACKING_CONFIDENCE` | MediaPipe landmark tracking threshold | Yes | `0.60` |
| `MAX_NUM_HANDS` | Maximum hands tracked simultaneously | Yes | `2` |

---

## 10. Running the System

Start the full Hastivo ecosystem locally across separate terminal sessions:

```bash
# Terminal 1: Backend API Gateway (:5000)
npm run dev:backend

# Terminal 2: Real-Time Duplex WebSocket Microservice (:5002)
npm run dev:services

# Terminal 3: AI NLP Grammar Engine (:8000)
cd models && uvicorn app.main:app --port 8000 --reload

# Terminal 4: Computer Vision Engine (:8001)
cd images && uvicorn app.main:app --port 8001 --reload

# Terminal 5: TanStack Start Client Application (:3000)
npm run dev:frontend
```

### Production Build
To compile the client application for production deployment with Nitro SSR:
```bash
npm run build
```
*Verification:* The build outputs production assets to `.output/public/` and `.output/server/` verified to transform 4,720+ modules cleanly with zero compile-time errors.

---

## 11. Application Workflows

### End-to-End Speech-to-Sign Kinematic Translation
```mermaid
sequenceDiagram
    autonumber
    actor HearingUser as Hearing Speaker
    participant HUD as Spatial Companion HUD / Client
    participant Gateway as Express Gateway (:5000)
    participant NLP as AI Grammar Engine (:8000)
    participant Avatar as Three.js Kinematic Rig

    HearingUser->>HUD: Speaks phrase into microphone
    HUD->>HUD: Web Speech API extracts raw text transcript
    HUD->>Gateway: POST /api/v1/ai/text-to-gloss
    Gateway->>NLP: Parses English/Hindi SVO into ISL SOV tokens
    NLP-->>Gateway: Returns structured gloss sequence (e.g., ["NAME", "YOU", "WHAT"])
    Gateway-->>HUD: Returns gloss payload & timing metadata
    HUD->>Avatar: Maps gloss sequence to bone rotation matrices
    Avatar-->>HearingUser: Displays 3D sign animation with natural bone kinematics
```

### End-to-End Camera Gesture-to-Voice Dictation
```mermaid
sequenceDiagram
    autonumber
    actor DeafUser as Deaf Signer
    participant Camera as MediaPipe Vision Engine (Client RAM)
    participant HUD as Spatial Companion HUD
    participant Groq as Groq AI Engine
    participant Meeting as Google Meet / External Call

    DeafUser->>Camera: Signs ISL gestures in front of webcam
    Camera->>Camera: Extracts 21-point 3D hand coordinates (volatile RAM)
    Camera->>HUD: Classifies spatial vectors into gloss tokens
    HUD->>Groq: Requests grammatical sentence structuring
    Groq-->>HUD: Returns natural English/Hindi sentence
    HUD->>HUD: Synthesizes audio using Web Speech TTS
    HUD->>Meeting: Copies text to clipboard / speaks voice into meeting mic
```

---

## 12. API and Integration Reference

### Gateway REST Endpoints (`http://localhost:5000`)

#### `POST /api/v1/auth/guest`
Issues a cryptographically signed anonymous guest JWT valid for 24 hours.
- **Request Body:** `{ "fingerprint": "optional-hardware-hash" }`
- **Response (200 OK):**
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": { "id": "guest_6a7b8c", "role": "guest", "xp": 10 }
  }
  ```

#### `GET /api/v1/xp/percentile`
Calculates the authenticated user's official NTA JEE-style percentile.
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):**
  ```json
  {
    "xp": 125,
    "percentile": 84.6154,
    "totalCohort": 1420,
    "unlockedFeatures": ["text-to-sign", "sign-to-text", "conversation", "learn-isl", "video-studio", "floating-companion", "reviews-post"]
  }
  ```

#### `POST /api/v1/ai/text-to-gloss`
Translates plain language text into ISL SOV gloss arrays.
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:** `{ "text": "What is your name?", "sourceLang": "en" }`
- **Response (200 OK):**
  ```json
  {
    "original": "What is your name?",
    "sov_gloss": ["YOU", "NAME", "WHAT"],
    "kinematics": [{ "token": "YOU", "durationMs": 450 }, { "token": "NAME", "durationMs": 600 }, { "token": "WHAT", "durationMs": 500 }]
  }
  ```

### WebSocket Duplex Microservice (`ws://localhost:5002/ws/v1`)
- **`conversation:join`**: Joins or initializes a synchronous communication room.
- **`speech:transcript`**: Broadcasts speech transcripts to signing peers.
- **`sign:landmarks`**: Broadcasts detected gloss tokens to hearing peers.

---

## 13. Database & Data Management

Hastivo uses **MongoDB** via Mongoose models configured in `database/index.js`:

```mermaid
erDiagram
    User ||--o{ UserActivity : logs
    User ||--o{ Conversation : creates
    User ||--o{ UserPreferences : configures
    User ||--o{ AccountVerification : verifies

    User {
        ObjectId _id PK
        string email UK
        string username
        string passwordHash
        string role "citizen | guest | superadmin | moderator"
        number xp
        date restrictionExpiresAt
    }

    UserActivity {
        ObjectId _id PK
        string userId FK
        string ipAddress
        string actionType
        object actionPayload
        boolean isAnonymous
        date expireAt "TTL Index: 30 days"
    }

    Conversation {
        string id PK
        string userId FK
        string title
        array messages
        date startedAt
        date endedAt
    }

    UserPreferences {
        ObjectId _id PK
        string userId FK
        string theme "dark | light | contrast"
        string language "en | hi | ta | bn | mr | te | ur"
        string avatarModel
        number speechRate
    }
```

### Persistence Policies
- **Automated TTL Indexing:** Anonymous `UserActivity` records expire automatically after 30 days. Password reset tokens expire after 1 hour (`expireAfterSeconds: 3600`).
- **Zero-Mock Data Policy:** Database collections contain strictly authentic user interactions, validated gloss vocabularies, and genuine system telemetry.

---

## 14. Security Considerations

- **Volatile RAM Video Processing:** Raw camera video frames are processed exclusively in client browser RAM using MediaPipe. Video streams are never sent to persistent disks or external logging servers.
- **W3C DPiP Same-Origin Boundaries:** Detached Picture-in-Picture companion windows inherit the host application's origin, restricting messaging to authenticated `BroadcastChannel` instances.
- **Production JWT Defense:** The backend gateway enforces high-entropy production secrets (`min-32-chars`) and rejects default fallback keys in production environments.
- **24-Hour Rolling Rate Limiter:** Throttles anonymous abuse by tracking request counts over a sliding 24-hour window from the user's first interaction timestamp.
- **Automated SAST Secret Hygiene:** All pull requests and commits are audited using `testing/tools/audit_secrets.py`, scanning 30+ regex patterns to ensure zero committed API keys or private certificates.

---

## 15. Testing & Verification

Hastivo enforces a 6-Phase Software Testing Life Cycle (STLC) framework with zero unresolved critical defects:

```bash
# 1. Run XP Engine & JEE Percentile Unit Tests
node testing/test_xp_engine.js

# 2. Run 24-Hour Rolling Rate Limiter Unit Tests
node testing/test_rate_limiter.js

# 3. Verify Universal Feature Tutorial Registry & 13-Point Docs
node testing/test_tutorial_registry.js

# 4. Execute Standalone STLC 19-Category Automated Suite
node testing/05-test-execution/run_all_standalone_tests.js

# 5. Execute SAST Security & Secret Scan
python testing/tools/audit_secrets.py

# 6. Execute Production Client SSR & Nitro Build
npm run build
```

*Verification Results:* 46/46 automated test cases pass with 100% compliance across Unit, Integration, WebSocket Duplex, Security SAST, and Performance Concurrency benchmarks.

---

## 16. Deployment & CI/CD Pipelines

### GitHub Actions Workflow Architecture (`.github/workflows/`)

| Workflow File | Purpose | Trigger Events |
|---|---|---|
| [`ci.yml`](file:///.github/workflows/ci.yml) | Build, secret scan, and test suite execution across Node 20.x/22.x and Python | Push to `main`, `master`, `develop`; all PRs |
| [`deploy.yml`](file:///.github/workflows/deploy.yml) | Pre-deployment gate & production deployment of Nitro SSR to Cloudflare Workers | Push to `main`, `master`; manual dispatch |
| [`preview.yml`](file:///.github/workflows/preview.yml) | Generate preview environments for PRs with live bot comment summaries | Pull requests (`opened`, `synchronize`, `reopened`) |
| [`security.yml`](file:///.github/workflows/security.yml) | Automated SAST secret audit, `npm audit`, and Python `pip-audit` vulnerability scanning | Weekly cron (Mondays 02:00 UTC), push/PR to `main` |
| [`dependency-review.yml`](file:///.github/workflows/dependency-review.yml) | Check newly introduced dependencies and licenses on incoming pull requests | Pull requests to `main`, `master` |
| [`release.yml`](file:///.github/workflows/release.yml) | Zero-defect release validation, automated version tagging, and GitHub Release notes | Tag pushes (`v*`), manual dispatch |

### Supported Deployment Targets
- **Frontend Client:** Cloudflare Workers (via Nitro SSR worker preset) or Node.js SSR server.
- **Backend Gateway & Microservices:** Docker containerized deployments on AWS ECS, GCP Cloud Run, or Kubernetes.
- **Database:** MongoDB Atlas (M10+ recommended with connection pooling enabled).

### Production Build Command
```bash
# Compiles Nitro SSR server and client static bundles
npm run build
```

---

## 17. Known Limitations

- **Document Picture-in-Picture Browser Support:** The W3C Document Picture-in-Picture API is supported natively in Chromium-based browsers (Google Chrome 116+, Microsoft Edge, Brave). In unsupported browsers (e.g., Firefox, Safari), Hastivo automatically falls back to a standalone desktop popup window or an interactive in-page embedded HUD.
- **Two-Handed Extreme Occlusion:** When hands overlap directly in front of the camera lens, MediaPipe depth estimation confidence drops; users are guided by on-screen visual confidence indicators to keep hands separated.

---

## 18. Roadmap

- [x] Full STLC 6-Phase testing life cycle & zero-known-defect sign-off.
- [x] Experience Points (XP) & NTA JEE-style percentile engine.
- [x] 24-hour sliding rate limiting and guest-to-authenticated session migration.
- [x] Universal feature tutorial modal system across 13 core modules.
- [x] visionOS Spatial Floating Companion HUD with W3C Document Picture-in-Picture.
- [ ] Regional ISL vocabulary expansion for Tamil, Bengali, and Marathi dialect corpus.
- [ ] Direct WebRTC peer-to-peer data channel mesh for serverless offline duplex communication.

---

## 19. Contributing

We welcome contributions to Hastivo! Please review our [Code of Conduct](file:///p:/Hastivo/CODE_OF_CONDUCT.md) and [Contributing Guide](file:///p:/Hastivo/CONTRIBUTING.md) before submitting pull requests.

All code contributions undergo strict review by the 4-member engineering council:
- **Member 1 (Technical Lead):** Backend architecture, schemas, and security gates.
- **Member 2 (Development Engineer):** Frontend client, SmoothUI components, and 3D kinematics.
- **Member 3 (Automation Engineer):** Test suites, CI/CD pipelines, and SAST scanner approvals.
- **Member 4 (Quality Engineer):** Requirements traceability (RTM), defect verification, and release sign-off.

---

## 20. License and Acknowledgements

This project is licensed under the **MIT License** — see the [LICENSE](file:///p:/Hastivo/LICENSE) file for details.

### Acknowledgements
- **Indian Sign Language Research and Training Centre (ISLRTC)** for linguistic syntax benchmarks and standard gloss guidelines.
- **Google MediaPipe** for edge-accelerated 3D hand tracking models.
- **Three.js Community** for rigged humanoid avatar skeletal kinematics tooling.

---

## 21. ISL Dataset & Resources Inventory

### `p:\Hastivo\data` Source Download URLs
- **ISL_CSLRT_Corpus** (`.mp4`, `.jpg`, `.xlsx`, `.csv` — sentence-level videos, frames, and glosses): https://data.mendeley.com/datasets/kcmpdxky7p/1
- **ISL Alphabet & Digits Parquet (`isl_dataset/data/train-00000-of-00001-a1731e778755d263.parquet`)**: https://huggingface.co/datasets/Hemg/Indian_sign_language_dataset/resolve/main/data/train-00000-of-00001-a1731e778755d263.parquet
- **INCLUDE-50 (Indian Sign Language)**: https://zenodo.org/records/4010759
- **WLASL v0.3 Metadata (`ml/datasets/wlasl_v0.3.json`)**: https://raw.githubusercontent.com/dxli94/WLASL/master/start_kit/WLASL_v0.3.json

### `p:\Hastivo\data` Summary (by file extension)
- `.jpg`: 19,899 files (1,343.99 MB) — `ISL_CSLRT_Corpus` sentence-level video frames
- `.mp4`: 1,995 files (9,011.44 MB) — `ISL_CSLRT_Corpus` raw sentence-level videos
- `.metadata`: 1,323 files (0.16 MB) — dataset segment metadata
- `.npz`: 1,281 files (34.44 MB) — `isl/processed/isl_fingerspelling/*.npz` containing `hand_features` `(N, 126)`, `pose_features` `(N, 132)`, `timestamps_ms`, `hand_confidence`, `missing_hand`, `fps`
- `.db`: 483 files (43.42 MB)
- `.json`: 26 files (1.50 MB) — manifests (`dataset_registry.json`, `isign_manifest.json`, `isl_fingerspelling_manifest.json`, `bridgeconn_isl/manifest.json`), splits, and reports
- `.csv`: 14 files (5.56 MB) — `ISLTranslate.csv`, `ISL-signer_validation.csv`, `ISL Corpus sign glosses.csv`
- `.jsonl`: 6 files (2.64 MB) — `isl_fingerspelling_normalized.jsonl`, `isign_metadata_normalized.jsonl` (0 bytes)
- `.xlsx`: 3 files (0.45 MB) — `ISL_CSLRT_Corpus` details/frame_details/word_details
- `.parquet`: 1 file (278.75 MB) — `isl_dataset/data/train-00000-of-00001-a1731e778755d263.parquet`

### `p:\Hastivo\client\public\data` (Integrated Runtime Datasets)
1. `isl_word_trajectories.json` (365,552 bytes) — 23 word-level assets (`schemaVersion: 1.0.0`, `category: EXPERIMENTAL_WORD_POSE`, `skippedFolders: ['WHEN']`)
2. `isl_experimental_trajectories.json` (2,728,253 bytes) — 99 experimental sentence/phrase assets (`schemaVersion: 2.1.0`, `category: EXPERIMENTAL_POSE_TRAJECTORY`, 1,569 total keyframes)
3. `isl_fingerspelling_letters.json` (58,334 bytes) — 26 static fingerspelling letter poses (`A`–`Z`, `schemaVersion: 1.0.0`, `missingLetters: []`)
