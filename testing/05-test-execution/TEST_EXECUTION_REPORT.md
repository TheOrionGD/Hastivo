# Test Execution Report - Hastivo Platform
**STLC Phase 5 Deliverable**  
**Document ID:** TER-HASTIVO-2026-V1  
**Generated Date:** 2026-11-28  

## 1. Execution Overview
- **Master Orchestrator:** `node testing/run_all_new_tests.js`
- **Python Unit Runner:** `python -m unittest testing/suites/python_ai_cv/test_ai_translation.py testing/suites/python_ai_cv/test_cv_gestures.py`
- **Total Tests Executed:** 41 (33 Node.js / Integration / Performance / SAST + 8 Python AI / CV tests)
- **Passed:** 41
- **Failed:** 0
- **Blocked:** 0
- **Overall Pass Rate:** 100.0%

## 2. Test Execution Breakdown by Suite

### Suite 1: Unit - Sentiment & Moderation (Node.js)
- `TC-MOD-01`: Clean text should not be flagged (Score: 1, allowPost: true) — **PASS**
- `TC-MOD-02`: Toxic text must be flagged with appropriate category (allowPost: false) — **PASS**
- `TC-MOD-03`: Empty string must not crash and reject submission — **PASS**
- `TC-MOD-04`: Oversized text processed safely (1600 characters, allowPost: true) — **PASS**
- `TC-MOD-05`: Direct harsh keywords trigger rejection — **PASS**

### Suite 2: Unit - Auth & Security Logic (Node.js)
- `TC-SEC-UNIT-01`: Bcrypt password hashing and validation — **PASS**
- `TC-SEC-UNIT-02`: JWT sign and verify payload integrity — **PASS**
- `TC-SEC-UNIT-03`: Expired JWT rejection (`TokenExpiredError`) — **PASS**
- `TC-SEC-UNIT-04`: Tampered JWT signature rejection — **PASS**
- `TC-SEC-UNIT-05`: NoSQL injection object identification — **PASS**

### Suite 3: Unit - Database Schemas (Node.js / Mongoose)
- `TC-DB-01`: User model rejects missing email — **PASS**
- `TC-DB-02`: User model assigns default role and status (`role`: `user`, `status`: `active`) — **PASS**
- `TC-DB-03`: UserActivity records valid actionType and defaults — **PASS**

### Suite 4: Python AI Translation Service (`models/`)
- `TC-TRN-01`: Translate simple text to ISL signs (`HELLO`) — **PASS**
- `TC-TRN-02`: Graceful fallback for non-standard dialect — **PASS**
- `TC-TRN-03`: Empty string boundary handling raises `ValueError` — **PASS**
- `TC-TRN-04`: Sign tokens to English sentence ("Hello, my friend!") — **PASS**
- `TC-TRN-05`: Empty sign list handling — **PASS**

### Suite 5: Python Computer Vision Service (`images/`)
- `TC-VIS-01`: Calculate finger extensions for open hand — **PASS**
- `TC-VIS-02`: Classify open hand gesture (`HELLO`, confidence: 0.96) — **PASS**
- `TC-VIS-03`: Boundary handling for truncated landmarks — **PASS**

### Suite 6: Security - Defensive SAST
- `TC-SEC-01`: SAST: No unencrypted private keys or active tokens — **PASS**
- `TC-SEC-02`: SAST: Zero unsafe `eval()` invocations in backend services — **PASS**
- `TC-SEC-03`: SAST: Production JWT secret hardening guard present — **PASS**

### Suite 7: API Integration - Gateway & Microservice
- `TC-SYS-01`: Core Gateway Health Check (HTTP 200) — **PASS**
- `TC-CFG-01`: Core Gateway Config Endpoint (HTTP 200) — **PASS**
- `TC-AUTH-01`: Anonymous Guest Token Issuance (JWT verified) — **PASS**
- `TC-AUTH-08`: Auth Me Profile Verification with Token — **PASS**
- `TC-AUTH-09`: Auth Me Rejects Missing Token (HTTP 401) — **PASS**
- `TC-AUTH-03`: User Registration with Valid Data (HTTP 201) — **PASS**
- `TC-AUTH-04`: User Registration Rejects Duplicate Email (HTTP 400) — **PASS**
- `TC-SYS-02`: Microservice Health Check (HTTP 200) — **PASS**
- `TC-NOT-02`: Microservice Rejects Missing Required Fields (HTTP 400) — **PASS**
- `TC-ADM-01`: Admin Moderation Queue Retrieval (HTTP 200) — **PASS**
- `TC-ADM-06`: Admin Telemetry Retrieval (HTTP 200) — **PASS**

### Suite 8: WebSocket Real-time Duplex Hub
- `TC-WS-01`: Duplex WebSocket Handshake & Open State — **PASS**
- `TC-WS-02`: Participants Join Duplex Conversation Room — **PASS**
- `TC-WS-03`: Real-time Duplex Event Broadcast to Room Peer — **PASS**
- `TC-WS-04`: Clean WebSocket Socket Teardown & Disconnection — **PASS**

### Suite 9: Performance Benchmarks
- `TC-PRF-01`: 50 Concurrent Health Requests (Avg per req: 1.46ms, Success rate: 100%) — **PASS**
- `TC-PRF-02`: 20 Burst Sentiment Checks (Duration: 1861ms, Avg: 93.05ms, Successful: 20/20) — **PASS**
