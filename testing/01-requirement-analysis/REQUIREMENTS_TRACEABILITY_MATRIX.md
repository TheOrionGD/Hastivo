# Requirements Traceability Matrix (RTM) - Hastivo Platform
**STLC Phase 1 Deliverable**  
**Generated Date:** 2026-11-28  
**Scope:** Complete Codebase (Backend Gateway, Realtime Microservice, AI Models, Vision Models, Database, Client)

| Requirement ID | Requirement Description | Source Module / File | Target Module | Test Scenario | Test Case IDs | Priority | Status |
|---|---|---|---|---|---|---|---|
| REQ-SYS-01 | System health & telemetry endpoint response | `server/server.js`, `services/server.js` | Gateway & Microservice | Health probe returns status healthy and runtime subsystem statuses | TC-SYS-01, TC-SYS-02 | P0 | Traceable |
| REQ-SYS-02 | Dynamic environment configuration retrieval | `server/server.js` | Core Gateway | Fetch public client runtime configuration | TC-CFG-01 | P1 | Traceable |
| REQ-AUTH-01 | Anonymous guest session token creation | `server/server.js` | Auth Service | Guest user requests JWT token without credentials | TC-AUTH-01, TC-AUTH-02 | P0 | Traceable |
| REQ-AUTH-02 | Standard user registration with validation | `server/server.js`, `database/index.js` | Auth Service | Register user with email, username, password validation | TC-AUTH-03, TC-AUTH-04, TC-AUTH-05 | P0 | Traceable |
| REQ-AUTH-03 | Standard user login and JWT issuance | `server/server.js` | Auth Service | Verify password hashing (bcrypt) and return valid JWT | TC-AUTH-06, TC-AUTH-07 | P0 | Traceable |
| REQ-AUTH-04 | User profile retrieval via `/auth/me` and `/user/profile` | `server/server.js` | Auth Service | Authenticated user fetches profile details | TC-AUTH-08, TC-AUTH-09 | P1 | Traceable |
| REQ-AUTH-05 | Username availability check | `server/server.js` | Auth Service | Query username availability endpoint | TC-AUTH-10 | P2 | Traceable |
| REQ-AUTH-06 | Password reset flow (request & reset token verification) | `server/server.js` | Auth Service | Request password reset token and update password | TC-AUTH-11, TC-AUTH-12 | P1 | Traceable |
| REQ-AUTH-07 | Guest account upgrade to registered user | `server/server.js` | Auth Service | Transition guest account with session data | TC-AUTH-13 | P2 | Traceable |
| REQ-MOD-01 | Text sentiment and toxicity moderation check | `server/sentimentModerationService.js` | Moderation Service | Analyze text for toxicity, threat, profanity, and assign flags | TC-MOD-01, TC-MOD-02, TC-MOD-03 | P0 | Traceable |
| REQ-MOD-02 | Admin moderation alerts & flagging queue | `server/server.js` | Admin Service | Admin retrieves flagged items and updates flag resolution | TC-ADM-01, TC-ADM-02 | P1 | Traceable |
| REQ-ADM-01 | Admin user restriction assignment & appeal info | `server/server.js`, `services/server.js` | Admin / Microservice | Apply restrictions to delinquent users and send notifications | TC-ADM-03, TC-ADM-04 | P0 | Traceable |
| REQ-ADM-02 | Admin audit log query and export | `server/server.js` | Admin Service | Query and export audit records | TC-ADM-05 | P2 | Traceable |
| REQ-ADM-03 | Admin system telemetry metrics | `server/server.js` | Admin Service | Aggregate system metrics (CPU, memory, user counts) | TC-ADM-06 | P2 | Traceable |
| REQ-TRN-01 | Text-to-Sign translation processing | `server/server.js`, `models/app/modules/text_to_sign.py` | AI Service / Gateway | Convert text tokens into ISL sign sequences & glosses | TC-TRN-01, TC-TRN-02 | P0 | Traceable |
| REQ-TRN-02 | Sign-to-Text translation processing | `server/server.js`, `models/app/modules/sign_to_text.py` | AI Service / Gateway | Translate sign sequence into natural language sentences | TC-TRN-03, TC-TRN-04 | P0 | Traceable |
| REQ-VIS-01 | Hand tracking & landmark extraction | `images/app/modules/hand_tracker.py` | Computer Vision | Compute 21 landmark finger extensions and orientations | TC-VIS-01, TC-VIS-02 | P0 | Traceable |
| REQ-VIS-02 | Gesture classification for ISL | `images/app/modules/gesture_classifier.py` | Computer Vision | Match hand landmarks to ISL gestures / letters | TC-VIS-03, TC-VIS-04 | P0 | Traceable |
| REQ-VIS-03 | Video upload & background recognition job | `server/server.js` | Media Pipeline | Upload video, create asynchronous processing job, check status | TC-MED-01, TC-MED-02 | P1 | Traceable |
| REQ-RT-01 | Duplex WebSocket room creation & participant joining | `services/server.js` | Microservice WebSocket | Connect Speech and Sign participants in synchronized room | TC-WS-01, TC-WS-02 | P0 | Traceable |
| REQ-RT-02 | Realtime message relay and broadcast across participants | `services/server.js` | Microservice WebSocket | Broadcast message from Participant A to Participant B | TC-WS-03 | P0 | Traceable |
| REQ-NOT-01 | Email notification dispatch via Brevo/Webhook | `services/brevoService.js`, `services/server.js` | Microservice Notification | Dispatch email notification on restriction or password reset | TC-NOT-01, TC-NOT-02 | P1 | Traceable |
| REQ-NOT-02 | FCM Push notification dispatch | `services/fcmService.js`, `services/server.js` | Microservice Notification | Dispatch FCM mobile/web push notifications | TC-NOT-03 | P1 | Traceable |
| REQ-UI-01 | Client Web App bundle and static asset integrity | `client/`, `app/` | Frontend Packages | Vite build verification and TypeScript type checks | TC-BLD-01, TC-BLD-02 | P1 | Traceable |
| REQ-SEC-01 | Secret exposure and security header defenses | `server/server.js`, `services/server.js` | Core Infrastructure | Protect against credential leaks, weak JWT secrets in prod, CORS | TC-SEC-01, TC-SEC-02 | P0 | Traceable |
