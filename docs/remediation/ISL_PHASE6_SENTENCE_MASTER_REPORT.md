# HASTIVO — Phase 6 Master Report: Continuous ISL Sentence Dataset Acquisition, Schema & Phase 7 Training Design

**Date:** 2026-12-19  
**Sentence Data Root:** `data/isl/sentence/` (raw media/poses git-ignored)  
**Sentence Model Status:** `continuous_bilstm.pt` remains explicitly **`UNAVAILABLE_NO_WEIGHTS`**  
**Note:** Fingerspelling (`ISL-Fingerspelling`, best unseen-signer `CER = 0.2785`) is kept strictly separate from sentence-level ISL translation.

---

## 1. ISL Sentence Dataset Registry
| Dataset | Continuous Sentences? | Sentence Transcripts? | Word Glosses? | Temporal Boundaries? | Signer IDs? | Pose Sequences? |
|---|---|---|---|---|---|---|
| **iSign** (`Exploration-Lab/iSign`) | Yes (`127,105` clips) | Yes (`iSign_v1.1.csv`) | Partial (`word-presence`) | Clip-level UIDs | No | Yes (`170.23 GB` `.pose`) |
| **ISL-CSLTR** (`Mendeley kcmpdxky7p/1`) | Yes (`700` videos, `100` sentences) | Yes | Word-level images (`1,036`) | Time boundaries | Yes (`7` signers) | No (`.mp4` videos) |
| **FDMSE-ISL** (`cs.rkmvu.ac.in/~isl`) | **No** (isolated signs: `2,002` signs, `40,033` videos) | No | Isolated word labels | No | Yes (`20` signers) | No (60 fps RGB) |
| **ISH-NEWS** (`Scientific Reports 2026`) | Yes (`4,222` sentence videos) | Yes (`>6.5K` words) | Sentence-level | Sentence-level | Not publicly documented | No |

---

## 2. Acquisition Report & Access Procedures
- **`iSign`:** **GATED (`401 GatedRepoError`)** on Hugging Face. Requires HF account login + accepting terms at `https://huggingface.co/datasets/Exploration-Lab/iSign` + `HF_TOKEN`. Full media is `228.14 GB` (`170.23 GB` poses + `57.90 GB` videos), exceeding current `66.85 GB` free on `P:`. Subset acquisition requires downloading `iSign_v1.1.csv` (`9.81 MB`) first, then streaming/extracting pose parts onto a `250+ GB` volume.
- **`ISL-CSLTR`:** Public CC BY 4.0 on Mendeley Data (`https://data.mendeley.com/datasets/kcmpdxky7p/1`), but automated non-browser clients receive `HTTP 403`. **Action:** Download manually via browser and extract into `data/isl/sentence/raw/isl_csltr/`.
- **`ISH-NEWS`:** Requires corresponding author Data Availability request (`10.1038/s41598-026-60893-0`).
- **`FDMSE-ISL`:** Isolated-word dataset (not continuous sentences); requires academic email approval (`soumitra.samanta@gm.rkmvu.ac.in`).
- **Verified On-Disk Count (`data/isl/sentence/reports/sentence_quality_audit.json`):** `0` sentence videos/poses currently on disk.

---

## 3. Licence & Provenance Register
- **iSign:** `CC-BY-NC 4.0` — **Non-Commercial Research Only**; redistribution prohibited without permission.
- **ISL-CSLTR:** `CC BY 4.0` — Commercial & research use permitted with attribution to SASTRA Deemed University / SERB grant `SRG/2019/001338`.
- **FDMSE-ISL:** Academic / Research Use Only upon institutional approval; non-commercial.
- **ISH-NEWS:** Publisher Data Availability terms; non-commercial research.

---

## 4. Unified Sentence Annotation Schema (`ml/isl_pipeline/sentence_pipeline.py`)
Implemented `make_sentence_record()` supporting:
`sample_id`, `source_dataset`, `source_video_id`, `signer_id`, `video_path`, `pose_path`, `video_duration_ms`, `sentence_id`, `gloss_sequence`, `translated_sentence`, `language`, `word_annotations`, `word_start_ms`, `word_end_ms`, `sentence_start_ms`, `sentence_end_ms`, `annotation_type`, `annotation_provenance`, `licence`, `consent_status` (all unknown fields explicitly `null`).

---

## 5. Video & Pose Processing Pipeline
- Uses MediaPipe Tasks API (`HandLandmarker` 126-dim wrist-relative normalized + `PoseLandmarker` 132-dim + `FaceLandmarker` when supported), preserving frame timestamps (`ms`), detection confidence, and explicit `missing_frame` masks for variable-length sentence sequences.

---

## 6. Data Quality & Leakage Audit
- `sentence_pipeline.py --audit-only` verified `data/isl/sentence/` directory structure and confirmed `0` sentence records on disk (`continuousSentenceModelStatus: "UNAVAILABLE_NO_WEIGHTS"`).
- Signer-independent splits (`train`/`val`/`test`) will be enforced by `signer_id` (for `ISL-CSLTR`) and `source_video_id` (for `iSign`) once data is acquired.

---

## 7. Dataset Compatibility Analysis
- **Gloss & Granularity Mismatch:** `iSign` provides sentence-level English transcripts + clip UIDs without word-level glosses; `ISL-CSLTR` provides `100` spoken sentences + `1,036` word-level images across `7` signers; `FDMSE-ISL` is isolated-sign only (excluded from continuous sentence training).
- **Rule:** Datasets must retain `source_dataset` and original labels; never merge `iSign` and `ISL-CSLTR` glosses without an explicit gloss-normalization mapping.

---

## 8. Phase 7 Training Design Contract
- **Task A (Continuous Video/Pose → Gloss):** Temporal Encoder (BiLSTM / Conformer / Transformer) + CTC loss; requires word/gloss-aligned sequences (`ISL-CSLTR`). **Metrics:** Gloss **WER**, sequence edit distance.
- **Task B (Gloss → English Translation):** Seq2Seq Transformer; **Metrics:** **BLEU**, **chrF**.
- **Task C (Direct Pose → English Translation):** Pose-to-Text Transformer (`iSign` `127k` clips); **Metrics:** **BLEU-1..4**, **chrF**, **METEOR/ROUGE**.
- **Evaluation Requirement:** Strict signer-independent (`ISL-CSLTR`) and `video_id`-grouped (`iSign`) test splits; `continuous_bilstm.pt` stays `UNAVAILABLE_NO_WEIGHTS` until Phase 7 training and independent evaluation succeed.
