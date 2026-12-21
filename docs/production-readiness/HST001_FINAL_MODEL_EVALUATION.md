# HST-001 — Phase 2 Rectified Model Evaluation & Root-Cause Report

**Gate Status:** `EXPERIMENTAL` (`offline_accuracy_gate: BLOCKED`, `webcam_testing_authorized: false`, `production_approved: false`)  
**Dataset:** `ISL-CSLTR` (CC BY 4.0, SHA-256 deduplicated: `682` sequences across `99` classes; `2–9` samples/class, mean `6.89`; `512` train / `85` val / `85` test)  
**Reproducible Evaluation Command:**
```bash
python ml/isl_pipeline/evaluate_rectified_model.py
```

---

## 1. Root-Cause Investigation Summary
1. **Severe Low-Sample Regime:** `512` training samples across `99` classes (~`5.17` samples/class; `1` class with only `2` total samples, `13` with `6`, `79` with `7`, `5` with `8`, `1` with `9`). Any single `85`-sample validation/test split leaves `27–29` classes unrepresented.
2. **No Signer-ID Metadata:** `ISL-CSLTR` metadata does not provide `signer_id` (`UNSPECIFIED`), so splits are class-stratified rather than signer-independent (`signer_independent: false`).
3. **Missing-Hand Dropouts & Lost Spatial Context:** Mean `missing_hand` ratio is `26.02%` (`65` sequences > `50%`). Zero-filling dropouts caused temporal spikes, and wrist-relative hand normalization alone discarded handshape ratios, upper-body/arm bone vectors, wrist-to-face/inter-hand distances, and temporal velocities.
4. **Overfitting & Global Pooling:** `tcn_attn_195d` (`742,756` params) reached `99.80%` train accuracy vs `42.35%` val accuracy, and global attention pooling discarded coarse sentence word order.

## 2. Rectifications Implemented
- **Shared Feature & Segmentation Module:** [`rectified_features.py`](file:///P:/Hastivo/ml/isl_pipeline/rectified_features.py)
  - Interior missing-hand linear interpolation (`max_gap=8`) + binary presence masks (`2d`).
  - Rotation-invariant handshape descriptors (`28d`: fingertip-to-wrist, thumb-pinch, finger-curl ratios).
  - Shoulder-normalized upper-body pose, bone vectors, wrist-to-face/inter-hand vectors, and distances (`101d`).
  - First-order temporal velocity (`255d`), `T=48` resampling, and training-only `StandardScaler`.
  - `TemporalPyramidPool` (global attention + 3 ordered temporal segments) + `CosineClassifier` + SpecAugment.
  - Hysteresis-based continuous signing segmentation (`segment_continuous_signing`) in [`continuous_recognition.py`](file:///P:/Hastivo/images/app/modules/continuous_recognition.py).

## 3. Controlled Evaluation Results (`seed=42`, Held-Out `test.jsonl`)

| Model | Input Dim | Val Top-1 | Test Top-1 | Test Top-5 | Macro F1 | Latency (ms/seq) |
|---|---:|---:|---:|---:|---:|---:|
| Phase 1 Baseline (`BiLSTMSignSequenceModel`) | 126 | 0.2941 | 0.2824 | — | 0.2171 | — |
| Phase 2 Initial Deployed (`tcn_attn_126d`) | 126 | 0.3765 | 0.3882 | 0.5647 | 0.2787 | 1.578 |
| Phase 2 Initial Best (`tcn_attn_195d`) | 195 | 0.4235 | 0.4118 | 0.6941 | 0.3193 | 1.507 |
| **Rectified Deployed Hand (`tcn_pyramid_310d_hand`)** | **126→310** | **0.4941** | **0.4471** | **0.6588** | **0.3433** | — |
| **Rectified Best (`transformer_pyramid_512d`)** | **512** | **0.5765** | **0.4941** | **0.7412** | **0.3750** | — |
| Rectified TCN (`tcn_pyramid_512d`) | 512 | 0.5529 | 0.4941 | 0.6941 | 0.3765 | — |

## 4. Acceptance Decision & Dataset Bottleneck
- **Required Minimum Held-Out Top-1 Accuracy:** `>= 0.7000` (`70.00%`).
- **Achieved Held-Out Top-1 Accuracy:** `0.4941` (`49.41%` on `transformer_pyramid_512d`, `44.71%` on deployed `tcn_pyramid_310d_hand`), `signer_independent: false`.
- **Decision:** `OFFLINE MODEL GATE: NO-GO — WEBCAM TESTING REMAINS LOCKED.`
- **Data Requirement:** Reaching `>= 70%` signer-independent Top-1 across `99` continuous ISL sentence classes requires at least `25–30` genuine, signer-annotated sequences per class (~`2,500–3,000` total sequences across `>= 10` signers), compared to the current `5.17` training samples/class.
