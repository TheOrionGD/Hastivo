# HASTIVO — Performance Report

**Date:** 2026-12-20  
**Status:** `CONDITIONAL GO` (Build & Unit Tests Verified; Live Production Load Pending Deployment)

## 1. Measured Build & Test Timings
- **Frontend Production Build (`npm run build:frontend`):** `4,675` modules transformed; Vite/Nitro bundle built in `3.19s` (`28s` total command duration).
- **Frontend Unit Tests (`npm --prefix client test -- --run`):** `8` files, `35/35` tests passed in `43.42s`.
- **Vision Service Tests (`pytest images/tests -v`):** `9/9` passed in `29.69s`.
- **ML & Release Gate Tests (`pytest ml/tests testing/test_production_release_gates.py -v`):** `20/20` passed in `16.04s`.
