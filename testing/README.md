# Hastivo Software Testing Life Cycle (STLC) Architecture

This directory houses the complete, systematic, evidence-driven **Software Testing Life Cycle (STLC)** implementation and final quality audit deliverables for the Hastivo Indian Sign Language Platform.

---

## Directory Hierarchy & STLC Structure

```
testing/
│
├── 01-requirement-analysis/                    # STLC PHASE 1: REQUIREMENTS ANALYSIS
│   ├── REQUIREMENTS_TRACEABILITY_MATRIX.md     # Full RTM mapping 20+ requirements to modules & test IDs
│   └── REQUIREMENT_GAP_ANALYSIS.md             # Gap identification and verification boundaries
│
├── 02-test-planning/                           # STLC PHASE 2: TEST PLANNING
│   ├── TEST_PLAN.md                            # Comprehensive Master Test Plan, SLAs, test levels & entry/exit criteria
│   └── RISK_ASSESSMENT.md                      # Risk matrix, severity scoring, and contingency mitigation plans
│
├── 03-test-case-development/                   # STLC PHASE 3: TEST CASE DEVELOPMENT
│   ├── TEST_CASE_CATALOG.md                    # Master catalog of positive, negative & boundary test cases
│   ├── positive/
│   │   └── test_positive_workflows.js          # Happy path workflows: health, guest auth, user registration & login
│   ├── negative/
│   │   └── test_negative_workflows.js          # Negative paths: 401 unauthenticated, 400 bad data, 404 missing IDs
│   ├── boundary/
│   │   └── test_boundary_workflows.js          # Boundary value analysis: empty strings, 10k payloads, Unicode & emojis
│   ├── integration/
│   │   └── test_integration_workflows.js       # Module-to-module: Gateway to microservice sync, reviews lifecycle
│   ├── security/
│   │   └── test_security_workflows.js          # Security tests: NoSQL injection defense, XSS payload handling
│   └── performance/
│       └── test_performance_workflows.js       # Concurrency load bursts: 40 health bursts & 15 sentiment checks
│
├── 04-test-environment/                        # STLC PHASE 4: TEST ENVIRONMENT SETUP
│   ├── ENVIRONMENT_REPORT.md                   # Runtime specs (Node v26.13, Python 3.14), port allocations & dependencies
│   └── SMOKE_TEST_REPORT.md                    # Baseline startup smoke checks across all services (8/8 Pass)
│
├── 05-test-execution/                          # STLC PHASE 5: TEST EXECUTION & DEFECT MANAGEMENT
│   ├── DEFECT_REGISTER.md                      # Log of discovered defects (DEF-01, DEF-02) and verification evidence
│   ├── TEST_EXECUTION_REPORT.md                # Quantitative results across all 50 executed test assertions
│   ├── TEST_SCRIPTS_CATALOG.md                 # Detailed catalog of all individual execution scripts
│   │
│   ├── functional/                             # Section A: Functional Testing Scripts (1-7)
│   │   ├── 01_unit_test.js                     # 1. Unit Testing: Business logic & validation
│   │   ├── 02_integration_test.js              # 2. Integration Testing: Module-to-module activity bindings
│   │   ├── 03_system_test.js                   # 3. System Testing: E2E registration to moderation workflow
│   │   ├── 04_acceptance_test.js               # 4. Acceptance Testing: Business requirements validation
│   │   ├── 05_smoke_test.js                    # 5. Smoke Testing: Critical files and schemas presence
│   │   ├── 06_sanity_test.js                   # 6. Sanity Testing: DEF-01 JWT fix verification
│   │   └── 07_regression_test.js               # 7. Regression Testing: Post-fix stability of moderation & User
│   │
│   ├── non_functional/                         # Section B: Non-Functional Testing Scripts (1-7)
│   │   ├── 01_performance_test.js              # 1. Performance: Latency < 150ms, memory stability
│   │   ├── 02_load_test.js                     # 2. Load: 30 concurrent sentiment evaluations
│   │   ├── 03_stress_test.js                   # 3. Stress: 100 consecutive burst evaluations
│   │   ├── 04_scalability_test.js              # 4. Scalability: Linear payload scaling (140 to 2,100 chars)
│   │   ├── 05_usability_test.js                # 5. Usability: Actionable and clear user error messages
│   │   ├── 06_compatibility_test.js            # 6. Compatibility: Node >= v20, ESM loader, OS paths
│   │   └── 07_accessibility_test.js            # 7. Accessibility: Semantic roles, aria-labels, text transcripts
│   │
│   ├── structural/                             # Section C: Structural & White-Box Testing
│   │   └── 01_white_box_test.js                # Statement, branch, condition, and exception paths
│   │
│   ├── change_related/                         # Section D: Change-Related & Exploratory
│   │   └── 01_change_related_test.js           # Retesting DEF-01, mixed-case and token transition exploratory
│   │
│   ├── resilience/                             # Section E: Resilience & Advanced Load
│   │   └── 01_resilience_test.js               # Volume testing, spike bursts, recovery from bad inputs
│   │
│   ├── security/                               # Section F: Defensive Security Testing
│   │   └── 01_security_assessment_test.js      # SAST secret scan, zero unsafe evals, fuzzing, production JWT guard
│   │
│   ├── specialized/                            # Section G: Specialized Testing
│   │   └── 01_specialized_test.js              # Database schemas, UserActivity enum, Conversation message contract
│   │
│   ├── regression/                             # Dedicated Regression Verification
│   │   └── run_regression_suite.js             # Standalone 6-test regression runner
│   │
│   ├── performance/                            # Dedicated Performance Profiler
│   │   └── run_performance_suite.js            # 50-iteration P50/P90/P99 latency distribution & memory profile
│   │
│   ├── coverage/                               # Structural Code Coverage Engine
│   │   └── run_coverage_analysis.js            # AST line and branch audit across all 6 core subsystems
│   │
│   └── reports/                                # Master Consolidated Execution Reports
│       └── MASTER_EXECUTION_REPORT.md          # Consolidated test metrics and release certification
│
├── 06-test-closure/                            # STLC PHASE 6: TEST CLOSURE & RELEASE RECOMMENDATION
│   ├── FINAL_TEST_CLOSURE_REPORT.md            # Final STLC closure report with 100% pass metrics
│   ├── RELEASE_READINESS.md                    # Formal sign-off and reproduction instructions
│   └── LESSONS_LEARNED.md                      # Architectural recommendations for auth tokens & subprocesses
│
├── final-quality-audit/                        # INDEPENDENT ZERO-KNOWN-DEFECT FINAL QUALITY AUDIT
│   ├── FINAL_AUDIT_REPORT.md                   # Independent audit executive summary & findings
│   ├── CODE_COVERAGE_REPORT.md                 # 4,185 lines, 276 branches, 72 endpoints coverage audit
│   ├── REQUIREMENT_COVERAGE_REPORT.md          # Zero orphaned requirements RTM audit
│   ├── ADVANCED_TEST_EXECUTION_REPORT.md       # Consolidated advanced execution report across 50 assertions
│   ├── SECURITY_AUDIT_REPORT.md                # Deep SAST, secret scan, prototype pollution & injection defenses
│   ├── PERFORMANCE_RELIABILITY_REPORT.md       # P50 (0.01ms), P90 (0.04ms), P99 (1.05ms) latency percentiles
│   ├── AI_CV_VALIDATION_REPORT.md              # 87.5% ISL syntactic accuracy, 100% reverse fidelity, 0.96 CV confidence
│   ├── FINAL_DEFECT_REGISTER.md                # Zero known unresolved defects register
│   ├── REGRESSION_VERIFICATION_REPORT.md       # Dedicated post-fix regression verification evidence
│   ├── ZERO_KNOWN_DEFECT_ASSESSMENT.md         # Final release sign-off decision (APPROVED FOR RELEASE)
│   └── scripts/                                # Advanced audit runners
│       ├── analyze_deep_coverage.py            # AST & branch measurement script
│       ├── run_advanced_functional_audit.js    # Password reset, restrictions, and conversation state audit
│       ├── run_ai_cv_deep_validation.py        # ISL corpus translation accuracy & landmark noise jitter
│       └── run_security_load_audit.js          # SAST prototype pollution & 100-request endurance stress test
│
├── suites/                                     # Core Multi-Protocol Test Runners
│   ├── unit/                                   # Standalone unit tests (Sentiment, Auth, DB Schemas)
│   ├── api_integration/                        # Live Gateway & Microservice REST API tests
│   ├── websocket/                              # Live duplex WebSocket hub tests
│   ├── python_ai_cv/                           # Python unittest suites for AI and Computer Vision
│   ├── security_sast/                          # Defensive security SAST audit
│   ├── performance/                            # Concurrency burst benchmarks
│   └── run_all_test_types_sandboxed.js         # Master in-process sandboxed runner
│
├── tools/                                      # Tracker Automation Utilities
│   ├── update_tracker_excel.py                 # Syncs STLC results with Hastivo_Agile_Tracker.xlsx
│   ├── update_kanban_time_states.py            # Formats time-based Kanban state changes & 4-member roles
│   └── update_defects_sheet.py                 # Refreshes structured defect register in Excel tracker
│
├── run_all_new_tests.js                        # Master STLC Test Orchestrator
└── package.json                                # Node package definitions for test workspace
```

---

## Execution Guide

### 1. Run Master STLC Sandboxed Suite
```powershell
node testing/suites/run_all_test_types_sandboxed.js
```

### 2. Run All 19 Standalone Category Scripts
```powershell
# Functional
node testing/05-test-execution/functional/01_unit_test.js
node testing/05-test-execution/functional/02_integration_test.js
node testing/05-test-execution/functional/03_system_test.js
node testing/05-test-execution/functional/04_acceptance_test.js
node testing/05-test-execution/functional/05_smoke_test.js
node testing/05-test-execution/functional/06_sanity_test.js
node testing/05-test-execution/functional/07_regression_test.js

# Non-Functional
node testing/05-test-execution/non_functional/01_performance_test.js
node testing/05-test-execution/non_functional/02_load_test.js
node testing/05-test-execution/non_functional/03_stress_test.js
node testing/05-test-execution/non_functional/04_scalability_test.js
node testing/05-test-execution/non_functional/05_usability_test.js
node testing/05-test-execution/non_functional/06_compatibility_test.js
node testing/05-test-execution/non_functional/07_accessibility_test.js

# Structural, Change-Related, Resilience, Security, Specialized
node testing/05-test-execution/structural/01_white_box_test.js
node testing/05-test-execution/change_related/01_change_related_test.js
node testing/05-test-execution/resilience/01_resilience_test.js
node testing/05-test-execution/security/01_security_assessment_test.js
node testing/05-test-execution/specialized/01_specialized_test.js
```

### 3. Run Python AI Translation & Computer Vision Validations
```powershell
python -m unittest testing/suites/python_ai_cv/test_ai_translation.py testing/suites/python_ai_cv/test_cv_gestures.py
python testing/final-quality-audit/scripts/run_ai_cv_deep_validation.py
```

### 4. Run Dedicated Regression & Performance Profilers
```powershell
node testing/05-test-execution/regression/run_regression_suite.js
node testing/05-test-execution/performance/run_performance_suite.js
node testing/05-test-execution/coverage/run_coverage_analysis.js
```
