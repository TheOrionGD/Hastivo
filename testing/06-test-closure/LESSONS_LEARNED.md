# Lessons Learned & Quality Assurance Insights
**STLC Phase 6 Deliverable**  
**Document ID:** LL-HASTIVO-2026-V1  
**Date:** 2026-11-28  

## 1. Authentication Token Consistency
- **Observation:** Emitting different token formats for guest users (e.g. plain strings vs signed JWTs) caused downstream authentication middlewares to reject authenticated guest requests.
- **Best Practice:** Standardize token representations across all user tiers (guest, registered, admin) using signed JWTs with distinct claims and roles.

## 2. Third-Party Service Boundary Defense
- **Observation:** Notification and moderation services frequently interact with external third-party APIs (Brevo, Firebase, Google Gemini).
- **Best Practice:** Maintain strict local fallback heuristics (as implemented in `sentimentModerationService.js`) to guarantee system uptime even when third-party cloud APIs experience network interruptions or missing API keys.

## 3. Sub-Process Performance & Resiliency
- **Observation:** Direct Python child process invocations for AI/CV processing run efficiently (<100ms per request) when properly cached and isolated.
- **Best Practice:** Ensure strict timeout boundaries and error catches around Python sub-process calls to prevent blocking the Node.js event loop during heavy computational bursts.
