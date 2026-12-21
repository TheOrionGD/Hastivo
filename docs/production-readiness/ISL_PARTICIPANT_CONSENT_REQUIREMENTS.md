# HASTIVO — ISL Participant Consent & Privacy Requirements

**Document Status:** `TEMPLATE_PENDING_INSTITUTIONAL_APPROVAL`  

> [!IMPORTANT]
> This document defines the required consent and privacy structure. It does **not** constitute legal advice or institutional ethics board (IRB) approval.

---

## 1. Purpose of Collection
Recordings are collected to train, validate, and evaluate HASTIVO's continuous Indian Sign Language (ISL) recognition models so the platform can accurately translate natural ISL sentences into text.

## 2. Data Types Collected
- **Video Recordings:** Continuous ISL sentence performances (`.mp4`/`.avi`/`.mov`).
- **Extracted Landmarks:** 126-dimensional hand-landmark coordinate sequences (`.npz`).
- **Pseudonymous Metadata:** `signer_id`, `session_id`, `class_label`, `consent_status`, and `provenance`.
- **Excluded from Public Manifests:** Names, emails, phone numbers, government IDs, and raw facial PII are **never** stored in `phase23_dataset_manifest.json` or application logs.

## 3. Storage, Retention & Access Controls
- Raw consent forms are stored separately from ML training manifests with restricted access.
- Public/internal ML manifests reference only pseudonymous `signer_id` and `session_id`.
- Raw videos are retained only as needed for landmark extraction, quality verification, and authorized audit, or purged upon participant withdrawal.

## 4. Intended Model-Training Use & Sharing Restrictions
- Data is used strictly for HASTIVO ISL recognition research, training, and evaluation.
- Redistribution of raw participant videos to third parties is prohibited unless explicitly authorized in writing by the participant.

## 5. Participant Rights & Withdrawal Procedure
- Participation is **100% voluntary**.
- Participants may skip any sentence or stop the session at any time without penalty.
- Participants may withdraw consent at any time by contacting the study coordinator with their `signer_id` / `session_id` to have their recordings and derived landmarks removed from future training datasets.

## 6. Contact & Responsible Institution (Placeholders)
- **Principal Investigator / Coordinator:** `[NAME / ROLE PLACEHOLDER]`
- **Institution / Organization:** `[INSTITUTION NAME PLACEHOLDER]`
- **Contact Email / Phone:** `[CONTACT PLACEHOLDER]`
- **Ethics / IRB Reference:** `[APPROVAL ID PLACEHOLDER]`
