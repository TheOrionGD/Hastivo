# Regression Verification Report - Hastivo Platform
**Document ID:** RVR-HASTIVO-2026-FINAL  
**Date:** 2026-11-28  

## 1. Objective
Ensure that fixes for DEF-01 and DEF-02, as well as test framework updates, have introduced zero regressions across the codebase.

## 2. Regression Test Results
- **Auth Regression:** Signed JWT guest token decodes with role `citizen` and valid 24h expiration — **PASS**
- **Password Regression:** Bcrypt hashing and comparison remains stable — **PASS**
- **Moderation Regression:** Positive constructive text allowed post-fix — **PASS**
- **Moderation Regression:** Harsh keywords blocked post-fix — **PASS**
- **Database Schema Regression:** User schema enforces active status and user role defaults — **PASS**
- **Conversation Schema Regression:** Multi-participant dialog sessions retain participant links and glosses — **PASS**

**Regression Suite Result:** **6 / 6 Passed (100.0% Pass Rate, 0 Failures)**
