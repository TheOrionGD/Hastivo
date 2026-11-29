# Architecture Overview — Hastivo

This document details the internal design, component interactions, and data flows of the **Hastivo** platform.

---

## 1. Subsystem Architecture

Hastivo follows a decoupled multi-tier architecture designed for low-latency accessibility workloads:

```
[Webcam / Mic] ---> [MediaPipe / Web Speech] ---> [Spatial Companion HUD]
                                                         |
                                                         v
                                              [TanStack Start SSR Client]
                                                         |
                             +---------------------------+---------------------------+
                             | (HTTPS REST)                                          | (WebSocket WSS)
                             v                                                       v
                   [Express API Gateway :5000]                           [Duplex Microservice :5002]
                             |                                                       |
         +-------------------+-------------------+                                   |
         |                   |                   |                                   |
         v                   v                   v                                   v
  [FastAPI NLP :8000] [FastAPI CV :8001] [MongoDB Atlas]                       [Brevo Notification]
```

---

## 2. The 6 Core Modules

1. **Client Application (`client/`):**
   - Implemented in TanStack Start (React 19) + Nitro SSR.
   - Hosts 187+ SmoothUI glassmorphism components.
   - Contains Three.js humanoid avatar models rigged for real-time bone joint rotation.
   - Implements the W3C Document Picture-in-Picture window manager.

2. **Backend API Gateway (`server/`):**
   - Express.js application on port 5000.
   - Enforces JWT security and anonymous session issuance.
   - Calculates candidate ranking via the NTA JEE Main-style percentile engine (`xpEngine.js`).
   - Implements 24-hour sliding rate limiting (`middleware/rateLimiter.js`).

3. **Duplex Real-Time Microservice (`services/`):**
   - Node.js WebSocket service on port 5002.
   - Synchronizes hearing and signing peers in dedicated communication rooms.
   - Dispatches transactional email notifications via Brevo REST APIs.

4. **AI Grammar & Language Service (`models/`):**
   - Python FastAPI application on port 8000.
   - Converts English/Hindi Subject-Verb-Object (SVO) sentences into Indian Sign Language Subject-Object-Verb (SOV) gloss sequences.
   - Integrates Groq AI for structured natural language synthesis.

5. **Computer Vision & Hand Tracking Engine (`images/`):**
   - Python FastAPI service on port 8001.
   - Extracts 21-point 3D hand landmarks via MediaPipe and OpenCV in volatile memory.

6. **Persistence & Governance Tier (`database/` & `testing/`):**
   - MongoDB schemas with automated TTL cleanup.
   - Complete 6-Phase STLC test framework with 19 category test scripts.
