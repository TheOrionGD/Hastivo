# Test Risk Assessment - Hastivo Platform
**STLC Phase 2 Deliverable**  
**Document ID:** RA-HASTIVO-2026-V1  

## 1. Risk Matrix

| Risk ID | Identified Risk Description | Likelihood | Impact | Severity | Mitigation Strategy |
|---|---|---|---|---|---|
| RSK-01 | Third-party service downtime (Brevo / Firebase) during test execution | High | Medium | Medium | Implement mock-isolated network layers for FCM/Brevo tests so automated test suites run deterministically in any offline/sandboxed environment. |
| RSK-02 | Missing local MongoDB instance causes backend crash | Medium | High | High | Verify in-memory fallback mechanisms in `server/server.js` and test schema constraints using isolated Mongoose instances. |
| RSK-03 | Python sub-process execution timeout under high load | Low | High | High | Profile sub-process execution duration and test timeouts explicitly in the AI/CV test suite. |
| RSK-04 | Concurrent WebSocket connection leaks in duplex rooms | Medium | Medium | Medium | Conduct explicit disconnect and room cleanup testing in the WebSocket test suite. |
| RSK-05 | Insecure default JWT secret in production mode | High | Critical | Critical | Audit production environment guards (`process.env.NODE_ENV === 'production'`) to ensure startup termination when unconfigured. |
| RSK-06 | Memory bloat during large video/landmark batch processing | Low | Medium | Low | Run memory and payload boundary tests on the video job and landmark endpoints. |

## 2. Contingency Plans
- If external network calls fail or are blocked by sandbox rules, fallback mock responses will record the limitation without halting the test suite.
- If any unit test fails, the defect will be logged in `DEFECT_REGISTER.md`, root-cause analyzed, and repaired immediately.
