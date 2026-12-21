# HASTIVO — Phase 5 Master Report: Full Dataset Scale-Up, Signer Generalization & Release Validation

**Date:** 2026-12-19  
**Dataset:** `kirandevraj/ISL-Fingerspelling` (`data/isl/raw/isl_fingerspelling/`)  
**Scope:** Continuous ISL Fingerspelling (`126`-dim wrist-relative hand-only BiLSTM + CTC). Continuous sentence translation (`continuous_bilstm.pt`) remains explicitly `UNAVAILABLE_NO_WEIGHTS`.

---

## 1. Full Dataset Pose Extraction
- **Extractor:** `ml/isl_pipeline/extract_poses.py --hand-only --sample-every 3`
- **Total downloaded videos:** `1,308` (`0` corrupt/missing `.mp4` files)
- **Normalized annotation records:** `1,308` (`train: 696`, `val: 114`, `test: 498`)
- **Failed videos:** `0` | **Missing annotations:** `0`
- **Pose frame statistics:** `meanFrames=34.71`, `meanMissingHandRatio=0.0023`
- **Feature representation:** `126`-dim wrist-relative, unit-scaled two-hand landmarks (`[Left 63, Right 63]`), preserving `timestamps_ms`, `hand_confidence`, and explicit `missing_hand` boolean mask.

---

## 2. Signer & Dataset Audit
- **Genuine Signer Metadata:** Yes (`signer_split.csv` published by dataset authors, ICPR 2026).
- **Unique Signers:** `3` (`signer_00`: 544 segments, `signer_01`: 266 segments, `signer_02`: 498 unseen test segments).
- **Leakage Checks:** `leakageFree: true` (`0` signer overlap between `train` and `test`; `0` `source_video_id` overlap across `train`/`val`/`test`).
- **Limitation:** With only `3` distinct signers (`2` train, `1` held-out test), robust cross-signer generalization cannot be claimed for arbitrary unseen users.

---

## 3. Additional Signer Acquisition & Collection Protocol
- **`Exploration-Lab/iSign`** (`https://huggingface.co/datasets/Exploration-Lab/iSign`): CC-BY-NC 4.0, `127,105` clips; gated (`401 GatedRepoError`), `228.14 GB` full media.
- **`ISL-CSLTR`** (`https://data.mendeley.com/datasets/kcmpdxky7p/1`): CC BY 4.0, `700` videos, `7` signers; manual browser download required (`HTTP 403` on non-browser clients).
- **`FDMSE-ISL`** (`https://cs.rkmvu.ac.in/~isl/isl-dataset/`): `40,033` videos, `20` signers; requires academic email approval.
- **`ISH-NEWS`** (`https://www.nature.com/articles/s41598-026-60893-0`): `4,222` sentence videos; requires author Data Availability request.
- **Internal Multi-Signer Protocol (Target: ≥10 Distinct Signers):** Record participant consent, `signer_id`, lighting/camera metadata, character sequence, and character-level timestamps; never mix internal/synthetic samples with external manifests.

---

## 4. Model Experiments (Selected by Validation CER)

| Experiment | Input Dim | Hidden Dim | Gaussian Aug (`0.015`) | Best Val CER |
|---|---:|---:|---|---:|
| Phase 4 Baseline (`bilstm_ctc` 258d) | 258 | 160 | No | 0.7419 |
| A: `hand_only_126d` | 126 | 160 | No | 0.2600 |
| B: `hand_only_aug_126d` | 126 | 160 | Yes | 0.2311 |
| **D: `hand_only_wide256_aug`** | **126** | **256** | **Yes** | **0.2139** |

---

## 5. Independent Signer Evaluation (`signer_02`) & Release Assessment
- **Validation CER:** `0.2139`
- **Unseen `signer_02` Test CER (Greedy CTC):** **`0.2854`**
- **Unseen `signer_02` Test CER (Beam Search, `beam_width=5`):** **`0.2785`** (`-44.37%` absolute CER reduction from `0.7222` baseline)
- **Release Target (`CER < 0.25`):** **NOT YET MET** on unseen test (`0.2785` vs `0.25`), single held-out test signer, and physical webcam validation pending.
- **Classification:** **`EXPERIMENTAL — NOT PRODUCTION-READY`**.

---

## 6. Physical Webcam Validation
- **Physical Webcam Hardware:** **NOT AVAILABLE** in this headless environment.
- **Verified:** Headless 30-frame sequence inference (`48.26 ms` latency, `INVALID_INPUT` rejection, `missing_hand` zero-padding) and `78/78` browser E2E route rendering.
- **Remaining Physical Checklist:** Camera permission grant on `/hastivo/sign-to-text`, live `useHandLandmarker.js` buffering, start/end detection, sequence reset, and WebSocket reconnection.
