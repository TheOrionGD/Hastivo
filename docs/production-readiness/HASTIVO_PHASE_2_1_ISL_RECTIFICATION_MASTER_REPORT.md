# HASTIVO — Phase 2.1 ISL Dataset Expansion, Model Rectification & 70% Accuracy Gate Master Report

**Final Status:** `PHASE 2.1: DATA ACQUISITION REQUIRED` | `OFFLINE MODEL GATE: NO-GO — WEBCAM TESTING REMAINS LOCKED.`

---

## 1. Executive Summary
Phase 2.1 audited all 99 ISL sentence classes (`682` SHA-256 deduplicated sequences), built the genuine ISL data acquisition & 12-point integrity validation pipeline (`phase21_data_acquisition.py`), validated continuous sentence segmentation (`phase21_segmentation_eval.py`), and cloned `AI4Bharat/INCLUDE` metadata (`120 KB`, MIT/CC BY 4.0; isolated word-level, not continuous sentences). Because no new genuine continuous ISL sentence recordings are available yet, the dataset remains at `682` sequences (`512` train / `85` val / `85` test), and the best held-out Top-1 accuracy remains **`49.41%`** (below the `70.00%` gate).

## 2. Current Accuracy Baseline
- **Original Phase 1 Baseline:** `28.24%` Top-1 (`BiLSTMSignSequenceModel`, `126d`)
- **Phase 2 Initial Best:** `41.18%` Top-1 (`tcn_attn_195d`), `38.82%` deployed (`tcn_attn_126d`)
- **Phase 2 Rectified Best:** **`49.41%`** Top-1, **`74.12%`** Top-5, **`0.3750`** Macro F1 (`TransformerPyramidCosine`, `512d`)
- **Phase 2 Rectified Deployed:** **`44.71%`** Top-1, **`65.88%`** Top-5, **`0.3433`** Macro F1 (`MultiScaleTCNCosineHand310`, `126->310d`)

## 3. Complete Dataset Quality Audit
- **Dataset:** `ISL-CSLTR` (CC BY 4.0)
- **Total Deduplicated Sequences:** `682` across `99` classes
- **Splits:** Train `512` | Validation `85` | Test `85`
- **Classes Missing in Validation:** `29` / `99`
- **Classes Missing in Test:** `27` / `99`
- **Classes Below Target (25/class):** `99` / `99`
- **Total Additional Genuine Sequences Needed (25/class):** **`1793`** (or `2288` for 30/class)

## 4. Class Distribution Table for All 99 Classes
| ID | Class Label | Total | Train | Val | Test | Frames (Min/Med/Max) | Missing Hand | Shortage (25) | Issues |
|---:|---|---:|---:|---:|---:|---|---:|---:|---|
| 0 | He is going into the room | 7 | 6 | 1 | 0 | 38/57.0/73 | 0.1872 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 1 | This place is beautiful | 7 | 5 | 1 | 1 | 25/49.0/64 | 0.3469 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 2 | are you free today | 7 | 5 | 2 | 0 | 13/41.0/59 | 0.1959 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 3 | are you hiding something | 6 | 5 | 1 | 0 | 25/43.0/53 | 0.267 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 4 | bring water for me | 7 | 5 | 1 | 1 | 25/46.0/58 | 0.335 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 5 | can i help you | 8 | 6 | 1 | 1 | 25/47.0/55 | 0.2264 | 17 | INSUFFICIENT_SAMPLES(8<25), MISSING_SIGNER_ID |
| 6 | can you repeat that please | 7 | 6 | 1 | 0 | 13/50.0/55 | 0.3163 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 7 | comb your hair | 7 | 5 | 2 | 0 | 25/49.0/70 | 0.2194 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 8 | congratulations | 7 | 5 | 1 | 1 | 25/31.0/45 | 0.3841 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.38) |
| 9 | could you please talk slower | 7 | 5 | 1 | 1 | 25/58.0/71 | 0.1934 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 10 | do me a favour | 7 | 5 | 0 | 2 | 25/44.0/55 | 0.3621 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.36) |
| 11 | do not abuse him | 6 | 5 | 1 | 0 | 25/71.5/91 | 0.1898 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 12 | do not be stubborn | 6 | 5 | 0 | 1 | 38/59.5/79 | 0.2277 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 13 | do not hurt me | 7 | 5 | 0 | 2 | 25/45.0/64 | 0.2317 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 14 | do not make me angry | 7 | 6 | 0 | 1 | 25/48.0/54 | 0.2339 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 15 | do not take it to the heart | 7 | 5 | 2 | 0 | 25/57.0/61 | 0.2549 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 16 | do not worry | 7 | 6 | 0 | 1 | 38/49.0/53 | 0.181 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 17 | do you need something | 7 | 5 | 1 | 1 | 25/57.0/79 | 0.2544 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 18 | go and sleep | 8 | 6 | 0 | 2 | 25/45.0/72 | 0.3243 | 17 | INSUFFICIENT_SAMPLES(8<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 19 | had your food | 7 | 5 | 1 | 1 | 25/45.0/51 | 0.2803 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 20 | he came by train | 7 | 5 | 1 | 1 | 25/53.0/64 | 0.3933 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.39) |
| 21 | he is on the way | 6 | 5 | 0 | 1 | 13/44.5/59 | 0.2464 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 22 | he she is my friend | 7 | 5 | 1 | 1 | 25/39.0/47 | 0.365 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.37) |
| 23 | he would be coming today | 7 | 5 | 1 | 1 | 38/55.0/79 | 0.2426 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 24 | help me | 7 | 6 | 0 | 1 | 13/38.0/52 | 0.3756 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.38) |
| 25 | hi how are you | 7 | 5 | 0 | 2 | 38/52.0/78 | 0.3718 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.37) |
| 26 | how are things | 6 | 5 | 1 | 0 | 13/79.0/95 | 0.1735 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 27 | how can i help you | 7 | 5 | 0 | 2 | 13/46.0/68 | 0.2898 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 28 | how can i trust you | 7 | 5 | 2 | 0 | 25/57.0/78 | 0.2061 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 29 | how dare you | 7 | 6 | 1 | 0 | 25/45.0/50 | 0.2273 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 30 | how old are you | 7 | 5 | 2 | 0 | 25/44.0/56 | 0.2132 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 31 | i am (age) | 6 | 5 | 1 | 0 | 25/34.5/43 | 0.2891 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 32 | i am afraid of that | 7 | 5 | 1 | 1 | 38/59.0/76 | 0.1841 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 33 | i am crying | 7 | 5 | 1 | 1 | 38/41.0/56 | 0.3492 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 34 | i am feeling bored | 7 | 5 | 1 | 1 | 37/50.0/61 | 0.2908 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 35 | i am feeling cold | 7 | 5 | 1 | 1 | 25/39.0/42 | 0.2824 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 36 | i am fine. thank you sir | 7 | 5 | 1 | 1 | 25/55.0/69 | 0.1415 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 37 | i am hungry | 7 | 5 | 1 | 1 | 25/52.0/64 | 0.2573 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 38 | i am in dilemma what to do | 7 | 5 | 2 | 0 | 38/77.0/96 | 0.2566 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 39 | i am not really sure | 7 | 5 | 2 | 0 | 25/41.0/52 | 0.2221 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 40 | i am really grateful | 7 | 5 | 2 | 0 | 25/55.0/67 | 0.1521 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 41 | i am sitting in the class | 7 | 5 | 1 | 1 | 25/80.0/89 | 0.1572 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 42 | i am so sorry to hear that | 7 | 5 | 1 | 1 | 13/57.0/66 | 0.2051 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 43 | i am suffering from fever | 7 | 5 | 0 | 2 | 25/49.0/51 | 0.2302 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 44 | i am tired | 7 | 5 | 2 | 0 | 37/48.0/58 | 0.336 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 45 | i am very happy | 6 | 5 | 0 | 1 | 25/41.0/55 | 0.1507 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 46 | i can not help you there | 7 | 5 | 1 | 1 | 25/50.0/64 | 0.2604 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 47 | i do not agree | 7 | 5 | 0 | 2 | 25/51.0/65 | 0.1685 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 48 | i do not like it | 7 | 5 | 1 | 1 | 44/53.0/2250 | 0.2308 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 49 | i do not mean it | 7 | 5 | 1 | 1 | 38/54.0/87 | 0.226 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 50 | i enjoyed a lot | 8 | 6 | 1 | 1 | 25/44.5/56 | 0.3516 | 17 | INSUFFICIENT_SAMPLES(8<25), MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.35) |
| 51 | i got hurt | 7 | 5 | 1 | 1 | 25/48.0/60 | 0.1655 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 52 | i like you i love you | 7 | 5 | 0 | 2 | 38/38.0/49 | 0.2667 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 53 | i need water | 7 | 5 | 1 | 1 | 38/53.0/67 | 0.3208 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 54 | i promise | 7 | 5 | 1 | 1 | 25/46.0/55 | 0.2365 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 55 | i really appreciate it | 7 | 5 | 1 | 1 | 25/47.0/58 | 0.1993 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 56 | i somehow got to know about it | 7 | 5 | 2 | 0 | 25/58.0/75 | 0.2222 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 57 | i was stopped by some one | 7 | 5 | 2 | 0 | 38/59.0/65 | 0.2214 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 58 | it does not make any difference to me | 7 | 5 | 0 | 2 | 25/61.0/78 | 0.1809 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 59 | it was nice chatting with you | 7 | 5 | 1 | 1 | 38/64.0/68 | 0.1627 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 60 | let him take time | 7 | 5 | 0 | 2 | 38/45.0/59 | 0.1967 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 61 | my name is xxxxxxxx | 7 | 5 | 2 | 0 | 25/36.0/44 | 0.3124 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 62 | nice to meet you | 7 | 5 | 1 | 1 | 25/56.0/64 | 0.2569 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 63 | now onwards he will never hurt you | 6 | 5 | 0 | 1 | 50/75.0/90 | 0.1901 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 64 | pour some more water into the glass | 7 | 6 | 0 | 1 | 38/48.0/50 | 0.2372 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 65 | prepare the bed | 7 | 5 | 1 | 1 | 38/55.0/73 | 0.3139 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 66 | serve the food | 9 | 7 | 1 | 1 | 38/60.0/83 | 0.2487 | 16 | INSUFFICIENT_SAMPLES(9<25), MISSING_SIGNER_ID |
| 67 | shall we go outside | 7 | 5 | 0 | 2 | 25/49.0/61 | 0.2259 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 68 | speak softly | 8 | 6 | 1 | 1 | 13/41.5/51 | 0.2616 | 17 | INSUFFICIENT_SAMPLES(8<25), MISSING_SIGNER_ID |
| 69 | take care of yourself | 7 | 6 | 1 | 0 | 25/51.0/65 | 0.176 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 70 | tell me truth | 6 | 5 | 0 | 1 | 25/38.5/42 | 0.3012 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 71 | thank you so much | 7 | 5 | 1 | 1 | 25/41.0/54 | 0.4501 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.45) |
| 72 | that is so kind of you | 7 | 5 | 1 | 1 | 38/44.0/58 | 0.1819 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 73 | try to understand | 7 | 5 | 1 | 1 | 38/65.0/73 | 0.1432 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 74 | turn on light turn off light | 7 | 5 | 1 | 1 | 25/37.0/47 | 0.3973 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.40) |
| 75 | we are all with you | 7 | 6 | 0 | 1 | 25/43.0/57 | 0.4925 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.49) |
| 76 | wear the shirt | 7 | 5 | 1 | 1 | 25/41.0/55 | 0.4261 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.43) |
| 77 | what are you doing | 7 | 5 | 1 | 1 | 25/47.0/56 | 0.2248 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 78 | what did you tell him | 7 | 6 | 0 | 1 | 25/41.0/53 | 0.2113 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 79 | what do you do | 6 | 5 | 1 | 0 | 25/45.0/50 | 0.166 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 80 | what do you think | 7 | 5 | 2 | 0 | 13/43.0/50 | 0.2879 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 81 | what do you want to become | 7 | 5 | 0 | 2 | 25/48.0/57 | 0.2439 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 82 | what happened | 6 | 5 | 0 | 1 | 31/45.0/47 | 0.3003 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 83 | what have you planned for your career | 2 | 2 | 0 | 0 | 25/37.5/50 | 0.09 | 23 | INSUFFICIENT_SAMPLES(2<25), MISSING_IN_VALIDATION, MISSING_IN_TEST, MISSING_SIGNER_ID |
| 84 | what is your phone number | 7 | 6 | 0 | 1 | 25/58.0/74 | 0.2047 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 85 | what you want | 7 | 5 | 1 | 1 | 13/47.0/53 | 0.3639 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.36) |
| 86 | when will the train leave | 7 | 5 | 0 | 2 | 25/55.0/61 | 0.2646 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 87 | where are you from | 6 | 5 | 0 | 1 | 13/48.0/48 | 0.2484 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 88 | which collegeschool are you from | 7 | 6 | 1 | 0 | 25/71.0/96 | 0.2227 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 89 | who are you | 7 | 5 | 1 | 1 | 25/38.0/53 | 0.4121 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.41) |
| 90 | why are you angry | 7 | 5 | 1 | 1 | 25/44.0/50 | 0.2646 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 91 | why are you crying | 7 | 5 | 2 | 0 | 25/50.0/58 | 0.2733 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 92 | why are you disappointed | 7 | 5 | 1 | 1 | 38/50.0/62 | 0.2808 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 93 | you are bad | 8 | 6 | 1 | 1 | 13/37.5/51 | 0.332 | 17 | INSUFFICIENT_SAMPLES(8<25), MISSING_SIGNER_ID |
| 94 | you are good | 7 | 6 | 0 | 1 | 13/35.0/38 | 0.2752 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_VALIDATION, MISSING_SIGNER_ID |
| 95 | you are welcome | 7 | 5 | 2 | 0 | 13/33.0/42 | 0.3738 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_IN_TEST, MISSING_SIGNER_ID, HIGH_MISSING_HAND(0.37) |
| 96 | you can do it | 7 | 5 | 1 | 1 | 25/44.0/49 | 0.226 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |
| 97 | you do anything, i do not care | 6 | 5 | 1 | 0 | 38/71.0/93 | 0.1609 | 19 | INSUFFICIENT_SAMPLES(6<25), MISSING_IN_TEST, MISSING_SIGNER_ID |
| 98 | you need a medicine, take this one | 7 | 5 | 1 | 1 | 25/58.0/78 | 0.1625 | 18 | INSUFFICIENT_SAMPLES(7<25), MISSING_SIGNER_ID |

## 5. Genuine Data Acquisition Plan
- **Pipeline:** `ml/isl_pipeline/phase21_data_acquisition.py`
- **Target:** `25–30` genuine sequences per class across `>= 10` distinct signers (`~2,500–3,000` total sequences) with mandatory `sequence_id`, `class_label`, `recording_ref`, `signer_id`, `start_ms`, `end_ms`, `pose_path`, `annotation_status`, `recording_metadata`, `consent_status`, and `provenance`.
- **Prohibitions:** No AI-generated images/videos, no fabricated signers, no synthetic ground-truth annotations.
- **INCLUDE Reference:** Cloned `AI4Bharat/INCLUDE` (`data/isl/raw/include`, CC BY 4.0 / MIT) for isolated-word reference; raw 50+ GB videos not downloaded as it is word-level, not continuous sentences.

## 6. Missing Data & Class Coverage Requirements
- Every one of the `99` classes is below the `25`-sequence minimum (`2–9` sequences/class currently), requiring **`1793`** additional genuine sequences to reach `25/class`.

## 7. Duplicate & Leakage Audit
- `5` exact SHA-256 duplicate video groups removed prior to splitting (`687 -> 682`).
- `check_split_leakage` confirms `0` SHA-256 overlaps across `train.jsonl`, `validation.jsonl`, and `test.jsonl`.

## 8. Signer Metadata Audit
- `ISL-CSLTR` corpus metadata (`ISL_CSLRT_Corpus details.xlsx`, etc.) contains `0` `signer_id` labels (`UNSPECIFIED` for all `682` sequences).
- `signer_independent` is honestly set to `false` in `continuous_metadata.json` and `dataset_sha256_manifest.json`.

## 9. Feature Extraction Audit
- Audited `ml/isl_pipeline/rectified_features.py` (`512d` full + `310d` hand-only):
  - Interior missing-hand linear interpolation (`max_gap=8`) + binary presence masks (`2d`)
  - Rotation-invariant handshape descriptors (`28d`)
  - Shoulder-normalized upper-body pose, bone vectors, wrist-to-face/inter-hand vectors, and distances (`101d`)
  - First-order temporal velocity (`255d`), `T=48` resampling, training-only `StandardScaler`.

## 10. Sentence Segmentation Validation
- Audited `segment_continuous_signing` in `ml/isl_pipeline/rectified_features.py` and `images/app/modules/continuous_recognition.py`.
- Controlled multi-segment evaluation (`ml/isl_pipeline/phase21_segmentation_eval.py`): Precision `1.0`, Recall `1.0`, F1 `1.0`, Segment Completeness `0.9646`, False Segmentation Rate `0.0`, Missed Segmentation Rate `0.0`.
- **Limitation:** `ISL-CSLTR` does not provide word/sentence boundary timestamps, so real-corpus boundary F1 cannot be measured without manual annotation.

## 11. Dataset Splitting Methodology
- Class-stratified split (`512` train / `85` val / `85` test) with zero SHA-256 overlap. Signer-independent splitting is blocked until genuine `signer_id` metadata is acquired.

## 12. Model Architecture Comparison & 13. Training Experiment Comparison
| Model | Input Dim | Val Top-1 | Test Top-1 | Test Top-5 | Macro F1 | Weighted F1 |
|---|---:|---:|---:|---:|---:|---:|
| `tcn_pyramid_310d_hand` | 310 | 0.4941 | 0.4471 | 0.6588 | 0.3433 | 0.3519 |
| `tcn_pyramid_512d` | 512 | 0.5529 | 0.4941 | 0.6941 | 0.3765 | 0.3886 |
| `transformer_pyramid_512d` | 512 | 0.5765 | 0.4941 | 0.7412 | 0.3750 | 0.3910 |

## 14. Confusion Matrix & Per-Class Metrics
- Full 99x99 confusion matrix and per-class precision/recall/F1 are stored in `ml/models/hst001_rectified_report.json`.
- Top confused pairs on held-out `test.jsonl`:
| True Class | Predicted Class | Count |
|---|---|---:|
| congratulations | you can do it | 1 |
| could you please talk slower | He is going into the room | 1 |
| do me a favour | what are you doing | 1 |
| do not hurt me | that is so kind of you | 1 |
| do not worry | do not make me angry | 1 |
| do you need something | are you hiding something | 1 |
| he is on the way | you are welcome | 1 |
| he she is my friend | we are all with you | 1 |
| he would be coming today | i am sitting in the class | 1 |
| help me | you are welcome | 1 |

## 15. Final Held-Out Evaluation Results
- **Held-out Test Top-1:** `49.41%` (`transformer_pyramid_512d`) / `44.71%` (`tcn_pyramid_310d_hand`)
- **Held-out Test Top-5:** `74.12%` (`transformer_pyramid_512d`)

## 16. Model Checkpoint Information
- Best 512d Checkpoint: `ml/models/hst001_rectified_512d.pt` (`TransformerPyramidCosine`)
- Deployed Hand Checkpoint: `images/app/models/continuous_bilstm.pt` (`MultiScaleTCNCosineHand310`)

## 17. Reproducibility Commands
```bash
python ml/isl_pipeline/phase21_dataset_audit.py
python ml/isl_pipeline/phase21_segmentation_eval.py
python ml/isl_pipeline/evaluate_rectified_model.py
python testing/production_release_gates.py
```

## 18. Automated Test Results
- `pytest ml/tests models/tests images/tests testing/test_production_release_gates.py -v`: **35/35 passed** (31 Phase 2 + 4 Phase 2.1 tests).
- `npm --prefix client test`: **8/8 files, 35/35 tests passed**.
- `npm --prefix client run build`: **Succeeded**.
- `node testing/test_xp_engine.js`: **12/12 passed**.
- `node testing/test_rate_limiter.js`: **13/13 passed**.
- `node testing/test_backend_routes.js`: **284 unique routes, 0 duplicates**.

## 19. Remaining Technical Blockers
1. **HST-001:** Insufficient genuine training data (`1,793` additional sequences needed for `25/class` across `>= 10` signers) and missing `signer_id` metadata.
2. **HST-009:** Physical webcam human signing validation (locked until `>= 70.00%` Top-1).
3. **HST-016:** Specialist-validated ISL motion assets (`0` validated).
4. **Blocker 6:** Deaf/HoH pilot (`>= 5` participants) & qualified ISL interpreters (`>= 2`).

## 20. Updated HST-001 Release-Gate Status
- `status`: `EXPERIMENTAL`
- `offline_accuracy_gate`: `BLOCKED`
- `production_approved`: `false`

## 21. Webcam Authorization Status
- `webcam_testing_authorized`: `false` (**LOCKED**)

## 22. Final Engineering Conclusion
`PHASE 2.1: DATA ACQUISITION REQUIRED` — `OFFLINE MODEL GATE: NO-GO — WEBCAM TESTING REMAINS LOCKED.`

---

## Phase 2.2 — Genuine ISL Data Collection, Provenance & Retraining Authorization

- **Status:** `PHASE 2.2: ADDITIONAL GENUINE DATA REQUIRED`
- **Existing Provenance Audit (`ml/isl_pipeline/phase22_provenance_and_collection.py`):**
  - `682` existing `ISL-CSLTR` sequences have verified `CC BY 4.0` licensing and SHA-256 provenance, but `0` documented `signer_id` or `session_id` fields (`UNSPECIFIED_IN_CORPUS`). Signer identities are never inferred.
- **Live Class-Wise Collection Tracker (`ml/models/phase22_collection_tracker.json`):**
  - Existing verified sequences: `682`
  - Newly collected valid sequences: `0`
  - Verified distinct signers: `0` (target: `>= 10`)
  - Remaining shortage to `25/class`: **`1,793`** sequences
  - Top priority class: `what have you planned for your career` (`2` existing, `23` needed for `25`, `28` needed for `30`)
- **Retraining Authorization:** `FALSE` (`retraining_authorized: false`) — model retraining and signer-independent split rebuilding remain blocked until genuine signer-annotated recordings meet the `25/class` and `>= 10` signer requirements.
