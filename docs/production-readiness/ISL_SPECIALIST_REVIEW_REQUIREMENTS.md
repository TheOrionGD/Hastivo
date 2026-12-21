# HASTIVO — ISL Specialist Review Requirements (HST-016)

**Gate:** `HST-016`  
**Target Assets:** `99` ISL motion assets (`client/public/data/isl_experimental_trajectories.json`)  
**Current Status:** `BLOCKED_EXTERNAL_DEPENDENCY` (`validatedMotionCount: 0` / `99`)

---

## 1. Reviewer Qualification Requirements
- Certified ISL specialist / interpreter (RCI / ISLRTC recognized or equivalent national certification) with `>= 3` years of professional ISL experience.
- Reviewer qualification reference must be recorded in the review log (no invented identities).

## 2. Review Scope & Checklists
For each of the `99` motion assets:
- **Linguistic Accuracy Checklist:**
  - [ ] Handshape matches target ISL gloss/sentence.
  - [ ] Location & palm orientation are accurate.
  - [ ] Non-manual markers (facial expression, head tilt/nod) match sentence polarity/type.
- **Motion Accuracy Checklist:**
  - [ ] Smooth, natural temporal transitions without clipping or joint artifacts.
  - [ ] Clear start/end rest pose.

## 3. Review Template Fields
Each asset review record must capture:
- `asset_id` / `class_id` / `class_label`
- `asset_version_or_hash`
- `review_status` (`PENDING` | `APPROVED` | `CHANGES_REQUESTED`)
- `specialist_ref` (pseudonymous or institutional reference)
- `qualification_verified` (`true` | `false`)
- `linguistic_accuracy_decision` (`PASS` | `FAIL`)
- `motion_accuracy_decision` (`PASS` | `FAIL`)
- `corrections_requested` (text)
- `final_approval_status` (`APPROVED` | `REJECTED` | `PENDING`)
