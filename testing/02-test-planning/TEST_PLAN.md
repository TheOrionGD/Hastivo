# Comprehensive Master Test Plan - Hastivo Platform
**STLC Phase 2 Deliverable**  
**Document ID:** TP-HASTIVO-2026-V1  
**Author:** Principal QA Architect & Test Engineer  
**Status:** Approved for Execution  

## 1. Introduction & Objectives
The purpose of this Test Plan is to define the testing strategy, test levels, automation tooling, environment specifications, entry/exit criteria, and execution sequence for a complete, evidence-based quality validation of the entire Hastivo codebase.

## 2. Testing Scope
### In-Scope Components
1. **Core Gateway API (`server/`)**:
   - Authentication (Guest token issuance, register, login, profile, password reset, guest-upgrade).
   - Sentiment and toxicity moderation service (`sentimentModerationService.js`).
   - Admin moderation queues, user restrictions, and audit logging.
   - Translation and avatar endpoints (text-to-sign, sign-to-text, video processing).
   - System health, telemetry, and error logging.
2. **Real-Time Notification Microservice (`services/`)**:
   - Duplex WebSocket server (`/ws/v1/conversation`).
   - Push and email notification routing (FCM & Brevo services).
   - Telemetry, health checks, and room lifecycle.
3. **AI Translation Services (`models/`)**:
   - Python modules: `text_to_sign.py`, `sign_to_text.py`.
   - FastAPI server endpoints and input validation.
4. **Computer Vision Services (`images/`)**:
   - Python modules: `hand_tracker.py`, `gesture_classifier.py`.
   - 21-landmark coordinate processing, finger extension calculations, gesture matching.
5. **Database Models (`database/`)**:
   - Mongoose schemas, field constraints, indexing, and validation rules.
6. **Frontend Packages (`client/`, `app/`)**:
   - TypeScript compilation checks (`tsc --noEmit`), Vite production build integrity.

### Out-of-Scope Justifications
- Direct real-world hardware camera feed acquisition (simulated with synthetic landmark fixtures to ensure deterministic, reproducible test results).
- Transmitting billable SMS/Live production emails or pushing to real end-user mobile devices (isolated via test harnesses and test mocks to prevent unwanted spam and privacy violations).

## 3. Test Levels & Types
- **Unit Testing**: Isolated function tests for sentiment analysis, gesture mathematics, password hashing, and token verification.
- **Integration Testing**: Inter-module communication between Gateway, Microservice, Database, and Python execution sub-processes.
- **System Testing**: End-to-end user workflows (e.g., Guest onboarding -> translation -> flagged content -> admin review).
- **API Testing**: HTTP method validation, status code verification, boundary checks, and error responses.
- **WebSocket Testing**: Real-time duplex message synchronization and disconnection handling.
- **Security Testing (SAST & DAST)**: Static code analysis for hardcoded secrets, input fuzzing, auth boundary testing.
- **Performance Testing**: Concurrency load tests, latency profiling, and memory utilization checks.

## 4. Test Environment Strategy
- Node.js runtime (v26+).
- Python 3.14+ runtime.
- In-memory database mode & direct mongoose schema testing.
- Isolated test ports (avoiding port collisions).

## 5. Entry & Exit Criteria
### Entry Criteria
- Repository files, dependencies, and interpreters available.
- RTM completed and approved.
- Test suites implemented and syntax checked.

### Exit Criteria
- 100% of P0 and P1 test cases executed.
- All discovered S1 (Critical) and S2 (High) defects investigated and resolved or mitigated.
- Regression testing executed post-fixes.
- Machine-verifiable execution logs generated.
- Final test closure report produced.
