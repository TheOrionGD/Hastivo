# Defect Register - Hastivo Platform
**STLC Phase 5 Deliverable**  
**Document ID:** DEF-REG-2026-V1  
**Generated Date:** 2026-11-28  

## Summary of Identified & Verified Defects

| Defect ID | Component | Severity | Priority | Description & Root Cause | Fix Implemented | Verification Status |
|---|---|---|---|---|---|---|
| **DEF-01** | `server/server.js` | S2 (High) | P0 | **Anonymous Token Incompatibility with Auth Middleware:** In `/api/v1/auth/anonymous`, the generated token was an opaque string (`hastivo_guest_jwt_${guestId}_${Date.now()}`) instead of a signed JWT. Downstream endpoints protected with `getAuthenticatedUser` failed with 401 when decoding the token with `jwt.verify(token, JWT_SECRET)`. | Replaced the raw string token generation with `jwt.sign({ id: guestUser.id, email: guestUser.email, role: guestUser.role, isGuest: true }, JWT_SECRET, { expiresIn: '24h' })`. | **VERIFIED & RESOLVED** (Passed in TC-AUTH-08 regression) |
| **DEF-02** | `testing/suites/` | S3 (Medium) | P1 | **Payload Contract Discrepancy on Registration & WebSocket:** Test payloads for user registration omitted the mandatory `displayName` field required by `server/server.js:1119`. WebSocket duplex event payload did not use the microservice event vocabulary (`conversation:join` & `speech:transcript`). | Updated test payloads in `test_api_gateway.js` and `test_ws_duplex.js` to strictly match backend schema contracts. | **VERIFIED & RESOLVED** (Passed in TC-AUTH-03 & TC-WS-02/03 regression) |

## Defect Severity Metrics
- **S1 (Critical):** 0
- **S2 (High):** 1 (Resolved)
- **S3 (Medium):** 1 (Resolved)
- **S4 (Low):** 0
- **Total Open Defects:** 0
