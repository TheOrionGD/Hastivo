# HASTIVO — ISL Model Rectification Report

**Date:** 2026-12-20  
**Status:** `NO-GO — HELD-OUT TOP-1 BELOW 70.00% GATE`

## 1. Preserved Baseline Checkpoints
- `ml/models/hst001_rectified_512d.pt` (`TransformerPyramidCosine`, 512d): **49.41%** Top-1, **74.12%** Top-5, **0.3750** Macro F1.
- `images/app/models/continuous_bilstm.pt` (`MultiScaleTCNCosineHand310`, 126->310d): **44.71%** Top-1, **65.88%** Top-5, **0.3433** Macro F1.

## 2. Release Gate Evaluation
- **Required Offline Gate:** `>= 70.00%` Top-1 on a frozen, signer-independent held-out test set.
- **Current Status:** `BLOCKED` (`44.71%` deployed / `49.41%` best offline; `signer_independent: false`).
- **Next Step:** Do not tune against the frozen test set. Retrain and re-evaluate only after acquiring the `1,793` genuine signer-diverse sequences.
