# STLC Phase 5: Individual Test Scripts Catalog
**Location:** `testing/05-test-execution/`  
**Execution Command:** Standalone Node.js execution per script  
**Total Scripts:** 19 separate, self-contained test scripts  
**Total Tests:** 46 executable assertions  
**Overall Status:** 100% PASS (46/46 Passed, 0 Failed)

---

## A. FUNCTIONAL TESTING (`testing/05-test-execution/functional/`)

| Script Name | STLC Section | Tests | Key Validations | Status |
|---|---|---|---|---|
| `01_unit_test.js` | 1. Unit Testing | 5 | Sentiment positive/negative scoring, empty string handling, User email validation, oversized input | **PASS** |
| `02_integration_test.js` | 2. Integration Testing | 3 | Module-to-module activity bindings, conversation participants links, citizen role assignment | **PASS** |
| `03_system_test.js` | 3. System Testing | 2 | Registration -> comment -> moderation -> activity workflow, toxic message blocking | **PASS** |
| `04_acceptance_test.js` | 4. Acceptance Testing | 3 | Community content standards enforcement (REQ-MOD-01), guest access without credentials (REQ-AUTH-01), ISL gloss synthesis (REQ-TRN-01) | **PASS** |
| `05_smoke_test.js` | 5. Smoke Testing | 5 | Gateway server.js, microservice server.js, text_to_sign.py, hand_tracker.py, database index.js availability | **PASS** |
| `06_sanity_test.js` | 6. Sanity Testing | 2 | JWT secret signing/decoding (DEF-01 fix validation), bcrypt password hashing match | **PASS** |
| `07_regression_test.js` | 7. Regression Testing | 3 | Sentiment moderation stability post-fixes, toxic keyword blocking, User schema integrity | **PASS** |

---

## B. NON-FUNCTIONAL TESTING (`testing/05-test-execution/non_functional/`)

| Script Name | STLC Section | Tests | Key Validations | Status |
|---|---|---|---|---|
| `01_performance_test.js` | 1. Performance Testing | 2 | Average latency < 150ms, memory stability during 50 repeated evaluations (< 25MB heap growth) | **PASS** |
| `02_load_test.js` | 2. Load Testing | 1 | 30 concurrent sentiment evaluations with zero error rate | **PASS** |
| `03_stress_test.js` | 3. Stress Testing | 1 | Extreme burst of 100 consecutive evaluations without failure | **PASS** |
| `04_scalability_test.js` | 4. Scalability Testing | 1 | Linear payload scaling from 140 to 2,100 characters (< 500ms response time) | **PASS** |
| `05_usability_test.js` | 5. Usability Testing | 2 | Clear and polite message for empty text submission, actionable explanation for flagged toxic words | **PASS** |
| `06_compatibility_test.js`| 6. Compatibility Testing | 3 | Node.js runtime version check (>= v20), ES module loader support, cross-platform path handling | **PASS** |
| `07_accessibility_test.js`| 7. Accessibility Testing | 2 | Semantic HTML roles, aria-labels in frontend, video text transcript alternatives | **PASS** |

---

## C. STRUCTURAL AND WHITE-BOX TESTING (`testing/05-test-execution/structural/`)

| Script Name | STLC Section | Tests | Key Validations | Status |
|---|---|---|---|---|
| `01_white_box_test.js` | White-Box & Structural | 5 | Statement & branch coverage for harsh/positive/neutral branches, boundary conditions, null exception handling | **PASS** |

---

## D. CHANGE-RELATED TESTING (`testing/05-test-execution/change_related/`)

| Script Name | STLC Section | Tests | Key Validations | Status |
|---|---|---|---|---|
| `01_change_related_test.js` | Retesting & Exploratory | 3 | Retest DEF-01 (signed JWT guest token decoding), mixed-case keyword handling, rapid token sequence transition | **PASS** |

---

## E. RESILIENCE AND ADVANCED PERFORMANCE (`testing/05-test-execution/resilience/`)

| Script Name | STLC Section | Tests | Key Validations | Status |
|---|---|---|---|---|
| `01_resilience_test.js` | Resilience & Chaos | 3 | Volume testing (large batch of 50 text items), spike testing (burst of 20 concurrent tasks), recovery from null/undefined inputs | **PASS** |

---

## F. SECURITY TESTING (`testing/05-test-execution/security/`)

| Script Name | STLC Section | Tests | Key Validations | Status |
|---|---|---|---|---|
| `01_security_assessment_test.js` | Defensive Security & SAST | 4 | Secret scan (zero committed AWS/RSA keys), zero unsafe eval() calls, fuzzing with malformed payloads/byte sequences, production JWT secret guard | **PASS** |

---

## G. SPECIALIZED TESTING (`testing/05-test-execution/specialized/`)

| Script Name | STLC Section | Tests | Key Validations | Status |
|---|---|---|---|---|
| `01_specialized_test.js` | Database & Contracts | 3 | Schema default role="user" & status="active", UserActivity actionType enum constraints, Conversation message glosses contract | **PASS** |

---

## Quick Execution Commands
```powershell
# Run any individual script independently:
node testing/05-test-execution/functional/01_unit_test.js
node testing/05-test-execution/functional/02_integration_test.js
node testing/05-test-execution/functional/03_system_test.js
node testing/05-test-execution/functional/04_acceptance_test.js
node testing/05-test-execution/functional/05_smoke_test.js
node testing/05-test-execution/functional/06_sanity_test.js
node testing/05-test-execution/functional/07_regression_test.js
node testing/05-test-execution/non_functional/01_performance_test.js
node testing/05-test-execution/non_functional/02_load_test.js
node testing/05-test-execution/non_functional/03_stress_test.js
node testing/05-test-execution/non_functional/04_scalability_test.js
node testing/05-test-execution/non_functional/05_usability_test.js
node testing/05-test-execution/non_functional/06_compatibility_test.js
node testing/05-test-execution/non_functional/07_accessibility_test.js
node testing/05-test-execution/structural/01_white_box_test.js
node testing/05-test-execution/change_related/01_change_related_test.js
node testing/05-test-execution/resilience/01_resilience_test.js
node testing/05-test-execution/security/01_security_assessment_test.js
node testing/05-test-execution/specialized/01_specialized_test.js
```
