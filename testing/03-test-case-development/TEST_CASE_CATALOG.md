# Comprehensive Real Test Scripts Catalog - Hastivo Platform
**STLC Phase 3 & 5 Execution Catalog**  
**Directory:** `testing/03-test-case-development/` & `testing/suites/`

All test categories required by `testing.md` are backed by **executable test scripts** that can be directly run with Node.js and Python.

## 1. Test Scripts by Type

### A. Positive Testing (`testing/03-test-case-development/positive/test_positive_workflows.js`)
- `TC-POS-01`: Health endpoint returns HTTP 200 with `{ status: "healthy" }`.
- `TC-POS-02`: Anonymous guest registration issues valid session token.
- `TC-POS-03`: Register citizen account with complete required profile fields.
- `TC-POS-04`: Login returns HTTP 200 and valid JWT token.
- `TC-POS-05`: Positive constructive text passes sentiment moderation (`allowPost: true`).
- `TC-POS-06`: Fetch available 3D avatar models list.

### B. Negative Testing (`testing/03-test-case-development/negative/test_negative_workflows.js`)
- `TC-NEG-01`: Auth me endpoint rejects unauthenticated requests with HTTP 401.
- `TC-NEG-02`: Login with invalid password or non-existent email returns HTTP 401.
- `TC-NEG-03`: Registration missing mandatory fields returns HTTP 400.
- `TC-NEG-04`: Abusive/toxic content rejected by moderation (`allowPost: false`).
- `TC-NEG-05`: Non-existent resource querying returns HTTP 404.

### C. Boundary Value Analysis (`testing/03-test-case-development/boundary/test_boundary_workflows.js`)
- `TC-BND-01`: Empty string text submitted to sentiment endpoint rejected safely without crash.
- `TC-BND-02`: Oversized payload (10,000+ chars) processed without memory exhaustion or timeouts.
- `TC-BND-03`: Multi-byte UTF-8 Unicode characters and emojis parsed cleanly.
- `TC-BND-04`: Check username handles edge-case special characters gracefully.

### D. Integration Testing (`testing/03-test-case-development/integration/test_integration_workflows.js`)
- `TC-INT-01`: Cross-service Gateway and Microservice health probe synchronization.
- `TC-INT-02`: Admin user restriction dispatch registers and persists audit logs.
- `TC-INT-03`: Community reviews lifecycle (submit and query updated reviews).

### E. Security & SAST Testing (`testing/03-test-case-development/security/test_security_workflows.js` & `testing/suites/security_sast/test_sast_security.js`)
- `TC-SEC-01`: Static source code scan confirms zero committed RSA keys or AWS/GitHub tokens.
- `TC-SEC-02`: SAST scan confirms zero unsafe `eval()` invocations in backend services.
- `TC-SEC-03`: Guard verified: server terminates on startup if default JWT secret is used in production.
- `TC-SEC-04`: NoSQL injection payloads in authentication rejected cleanly (HTTP 400/401).
- `TC-SEC-05`: XSS attack vectors in comments handled defensively without code execution.

### F. Performance & Concurrency Testing (`testing/03-test-case-development/performance/test_performance_workflows.js`)
- `TC-PERF-01`: 40 concurrent health requests handled with < 15ms average latency.
- `TC-PERF-02`: 15 concurrent sentiment evaluation bursts completed in under 3 seconds.

### G. Unit Testing (`testing/suites/unit/`)
- `test_unit_sentiment.js`: Moderation heuristics, toxicity scoring, empty string boundary.
- `test_unit_auth_security.js`: Bcrypt hashing, JWT payload integrity, expired/tampered tokens.
- `test_unit_database_schema.js`: Mongoose models, field constraints, schema defaults.

### H. Python AI & Computer Vision (`testing/suites/python_ai_cv/`)
- `test_ai_translation.py`: ISL TSOV grammar parsing, sign-to-text synthesis ("Hello, my friend!").
- `test_cv_gestures.py`: 21-landmark calculation, finger extension detection, open hand ISL classification (`HELLO`, confidence: 0.96).

### I. Realtime WebSocket Hub (`testing/suites/websocket/test_ws_duplex.js`)
- Duplex room creation, Speech & Sign participant synchronization, broadcast message relay, and clean disconnection.

---

## 2. Execution Commands
```powershell
# Run all test types sandboxed:
node testing/suites/run_all_test_types_sandboxed.js

# Run standalone Unit & SAST tests:
node testing/suites/unit/test_unit_sentiment.js
node testing/suites/unit/test_unit_auth_security.js
node testing/suites/unit/test_unit_database_schema.js
node testing/suites/security_sast/test_sast_security.js

# Run Python AI & Computer Vision suites:
python -m unittest testing/suites/python_ai_cv/test_ai_translation.py testing/suites/python_ai_cv/test_cv_gestures.py

# Run master end-to-end network orchestrator (when ports 5000 & 5002 are active):
node testing/run_all_new_tests.js
```
