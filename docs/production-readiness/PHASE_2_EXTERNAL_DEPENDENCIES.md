# HASTIVO — Phase 2 External Dependencies Register

**Updated:** 2026-12-19  
**Release Decision Impact:** Any unresolved external dependency keeps `production_approved: false` (**NO-GO** for full public production).

| Gate | External Dependency | Current Verified State | Resolution Requirement |
|---|---|---|---|
| **HST-001** | Additional multi-signer ISL sentence corpora with explicit `signer_id` metadata | `ISL-CSLTR` (`682` deduplicated sequences, `99` classes, `signer_id: UNSPECIFIED`) is below the `>= 0.70` threshold | Acquire licensed multi-signer ISL sentence datasets (e.g., `ISH-NEWS` via author request or new collection per [`ISL_DATA_COLLECTION_PROTOCOL.md`](file:///P:/Hastivo/docs/production-readiness/ISL_DATA_COLLECTION_PROTOCOL.md)), train on signer-disjoint splits, and achieve `>= 0.70` test accuracy |
| **HST-009** | Physical webcam & real human signing validation | Chromium WebRTC lifecycle & track release verified; `humanSigningVerified: false` | Human operator executes [`WEBCAM_MANUAL_VALIDATION_CHECKLIST.md`](file:///P:/Hastivo/docs/production-readiness/WEBCAM_MANUAL_VALIDATION_CHECKLIST.md) on physical hardware and updates `testing/webcam_browser_evidence.json` |
| **HST-016** | Qualified ISL specialist motion validation | `99` `EXPERIMENTAL_POSE_TRAJECTORY` assets prepared in [`HST016_ISL_MOTION_VALIDATION.md`](file:///P:/Hastivo/docs/production-readiness/HST016_ISL_MOTION_VALIDATION.md); `validatedMotionCount: 0` | Qualified ISL specialists review and approve/reject trajectories and verify avatar retargeting |
| **Blocker 6** | Qualified ISL interpreter (`>= 2`) & Deaf/HoH (`>= 5`) pilot evaluation | Protocol, MongoDB schema (90d TTL), admin-gated summary, and withdrawal `DELETE` endpoint ready; `0` human sessions completed | Recruit consenting specialists and Deaf/HoH participants, execute Scenarios A–C, resolve `S0`/`S1` defects, and record `testing/pilot_evaluation_evidence.json` |
