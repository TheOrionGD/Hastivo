# HST-016 - Genuine ISL Motion Validation & Specialist Review Register

**Gate Status:** `BLOCKED_EXTERNAL_DEPENDENCY`  
**Experimental Pose Trajectories Prepared:** `99` (`EXPERIMENTAL_POSE_TRAJECTORY`)  
**Validated ISL Motion Assets (`VALIDATED_ISL_MOCAP`):** `0`  
**Motion Schema:** [`motionSchema.js`](file:///P:/Hastivo/client/src/animations/motion/motionSchema.js) (`v2.0.0`)  
**Source Registry:** [`isl_experimental_trajectories.json`](file:///P:/Hastivo/client/public/data/isl_experimental_trajectories.json)  

---

## 1. Strict Four-Way Motion Classification
1. `VALIDATED_ISL_MOCAP` - Human-validated, provenance-backed ISL motion capture (`0` assets currently).
2. `EXPERIMENTAL_POSE_TRAJECTORY` - Pose trajectories extracted from genuine CC BY 4.0 `ISL-CSLTR` videos (`99` assets awaiting qualified ISL specialist review).
3. `PROCEDURAL_GESTURE` - Hand-authored kinematic poses in `avatarGestures.js` (never counted as genuine ISL mocap).
4. `UNSUPPORTED_GLOSS` - Explicitly rejected; never silently substituted.

## 2. Specialist Review Criteria (Per Trajectory)
- **Linguistic & Physical Assessment:** Handshape, Orientation, Location, Movement, Two-hand coordination, Body movement, Facial/non-manual grammar availability, Temporal sequencing, Semantic consistency.
- **Avatar Retargeting Verification:** Pose normalization (`export_isl_motion_assets.py`), Coordinate conversion (`coordinateConverter.js`), Anatomical bone mapping (`anatomicalBoneMapper.js`), Retargeting (`retargeter.js`), Joint limits & deformation check.
- **Disposition:** Record `ACCEPTED`, `REJECTED`, or `UNCERTAIN` with non-identifying `REVIEWER_CODE` and date. Rejected assets must never be promoted to `VALIDATED_ISL_MOCAP`.

## 3. Candidate Trajectory Review Table (All 99 Assets)

| # | Asset ID | Gloss | Dataset / License | Keyframes | Duration (ms) | Status | Reviewer Decision | Reviewer Code | Date |
|---|---|---|---|---:|---:|---|---|---|---|
| 1 | `isl_csltr_pose:are you free today (2)` | `YOU FREE TODAY` | ISL-CSLTR (CC BY 4.0) | 13 | 1040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 2 | `isl_csltr_pose:are you hiding something (2)` | `YOU HIDE SOMETHING` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 3 | `isl_csltr_pose:bring water for me (5)` | `BRING WATER ME` | ISL-CSLTR (CC BY 4.0) | 16 | 3920 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 4 | `isl_csltr_pose:can i help you (2)` | `I HELP YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 5 | `isl_csltr_pose:can you repeat that please (1)` | `YOU REPEAT PLEASE` | ISL-CSLTR (CC BY 4.0) | 16 | 4400 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 6 | `isl_csltr_pose:comb (2)` | `COMB YOU HAIR` | ISL-CSLTR (CC BY 4.0) | 16 | 3680 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 7 | `isl_csltr_pose:congratulations (2)` | `CONGRATULATIIONS` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 8 | `isl_csltr_pose:could you please talk slower (1)` | `YOU PLEASE TALK SLOWER` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 9 | `isl_csltr_pose:do me a favour (2)` | `DO ME FAVOUR` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 10 | `isl_csltr_pose:abuse (3)` | `DONOT ABUSE HIM` | ISL-CSLTR (CC BY 4.0) | 16 | 5120 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 11 | `isl_csltr_pose:do not be stubborn (2)` | `DONOT BE STUBBORN` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 12 | `isl_csltr_pose:do not hurt me (2)` | `DONOT HURT ME` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 13 | `isl_csltr_pose:do not make me angry (2)` | `DO NOT MAKE ME ANGRY` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 14 | `isl_csltr_pose:do not take it to the heart (2)` | `DO NOT TAKE IT HEART` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 15 | `isl_csltr_pose:do not worry (2)` | `DO NOT WORRY` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 16 | `isl_csltr_pose:do you need something (2)` | `DO YOU NEED SOMETHING` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 17 | `isl_csltr_pose:go and sleep (2)` | `GO SLEEP` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 18 | `isl_csltr_pose:food (3)` | `YOUR FOOD` | ISL-CSLTR (CC BY 4.0) | 16 | 3520 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 19 | `isl_csltr_pose:he came by train (2)` | `HE CAME TRAIN` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 20 | `isl_csltr_pose:he is going into the room (2)` | `HE GO  INTO  ROOM` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 21 | `isl_csltr_pose:he is on the way (2)` | `HE ON WAY` | ISL-CSLTR (CC BY 4.0) | 13 | 1040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 22 | `isl_csltr_pose:friend (3)` | `HE SHE MY FRIEND` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 23 | `isl_csltr_pose:he would be coming today (2)` | `HE COMING TODAY` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 24 | `isl_csltr_pose:help me (4)` | `HELP ME` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 25 | `isl_csltr_pose:hi how are you (1)` | `HI HOW YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 26 | `isl_csltr_pose:how are things (2)` | `HOW THINGS` | ISL-CSLTR (CC BY 4.0) | 13 | 1040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 27 | `isl_csltr_pose:how can i help you (1)` | `HOW I HELP YOU` | ISL-CSLTR (CC BY 4.0) | 13 | 1040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 28 | `isl_csltr_pose:how can i trust you (2)` | `HOW I TRUST YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 29 | `isl_csltr_pose:dare (3)` | `HOW DARE YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 3840 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 30 | `isl_csltr_pose:how old are you (1)` | `HOW OLD YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 31 | `isl_csltr_pose:i am (age) (1)` | `I (AGE)` | ISL-CSLTR (CC BY 4.0) | 16 | 3440 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 32 | `isl_csltr_pose:afraid (2)` | `I AFRAID THAT` | ISL-CSLTR (CC BY 4.0) | 16 | 4880 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 33 | `isl_csltr_pose:i am crying (2)` | `I CRY` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 34 | `isl_csltr_pose:bored (4)` | `I FEELING BORED` | ISL-CSLTR (CC BY 4.0) | 16 | 4800 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 35 | `isl_csltr_pose:cold (5)` | `I FEELING COLD` | ISL-CSLTR (CC BY 4.0) | 16 | 3280 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 36 | `isl_csltr_pose:fine thank (2)` | `I FINE. THANK YOU SIR` | ISL-CSLTR (CC BY 4.0) | 16 | 4400 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 37 | `isl_csltr_pose:i am hungry   (1)` | `I HUNGRY` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 38 | `isl_csltr_pose:dilemma (3)` | `I IN DILEMMA WHAT TO DO` | ISL-CSLTR (CC BY 4.0) | 16 | 7360 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 39 | `isl_csltr_pose:i am not really sure (2)` | `I NOT REALLY SURE` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 40 | `isl_csltr_pose:i am really grateful (2)` | `I REALLY GRATEFUL` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 41 | `isl_csltr_pose:i am sitting in the class (2)` | `I SITTING IN THE CLASS` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 42 | `isl_csltr_pose:i am so sorry to hear that (2)` | `I AM SO SORRY TO HEAR THAT` | ISL-CSLTR (CC BY 4.0) | 13 | 1040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 43 | `isl_csltr_pose:fever (2)` | `I SUFFERING FROM FEVER` | ISL-CSLTR (CC BY 4.0) | 16 | 2880 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 44 | `isl_csltr_pose:i am tired (2)` | `I TIRED` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 45 | `isl_csltr_pose:i am very happy (2)` | `I VERY HAPPY` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 46 | `isl_csltr_pose:i can not help you there (2)` | `I NOT HELP YOU THERE` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 47 | `isl_csltr_pose:agree (3)` | `I DONOT AGREE` | ISL-CSLTR (CC BY 4.0) | 16 | 4400 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 48 | `isl_csltr_pose:hate (2)` | `I DO NOT LIKE IT` | ISL-CSLTR (CC BY 4.0) | 16 | 3520 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 49 | `isl_csltr_pose:i do not mean it (3)` | `I DO NOT MEAN IT` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 50 | `isl_csltr_pose:enjoyed (4)` | `I ENJOYED A LOT` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 51 | `isl_csltr_pose:got hurt (2)` | `I GOT HURT` | ISL-CSLTR (CC BY 4.0) | 16 | 3840 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 52 | `isl_csltr_pose:i love you (2)` | `I LIKE YOU I LOVE YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 53 | `isl_csltr_pose:i need water 1` | `I NEED WATER` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 54 | `isl_csltr_pose:i promise (2)` | `I PROMISE` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 55 | `isl_csltr_pose:i really appreciate it (1)` | `I REALLY APPRECIATE IT` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 56 | `isl_csltr_pose:i somehow got to know about it.` | `I SOMEHOW GOT KNOW ABOUT IT` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 57 | `isl_csltr_pose:i was stopped by someone (2)` | `I STOPPED BY SOMEONE` | ISL-CSLTR (CC BY 4.0) | 16 | 5040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 58 | `isl_csltr_pose:difference (2)` | `IT DO NOT MAKE ANY DIFFERENCE TO ME` | ISL-CSLTR (CC BY 4.0) | 16 | 6240 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 59 | `isl_csltr_pose:it was nice chatting with you (2)` | `IT NICE CHAT WITH YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 60 | `isl_csltr_pose:let him take time (2)` | `LET HIM TAKE TIME` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 61 | `isl_csltr_pose:my name is xxxxxxxx (4)` | `MY NAME XXXXXXXX` | ISL-CSLTR (CC BY 4.0) | 16 | 2880 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 62 | `isl_csltr_pose:nice to meet you (3)` | `NICE MEET YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 4640 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 63 | `isl_csltr_pose:never hurt (3)` | `NOW ONWARDS HE NEVER HURT YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 6800 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 64 | `isl_csltr_pose:pour (4)` | `POUR SOME MORE WATER INTO THE GLASS` | ISL-CSLTR (CC BY 4.0) | 16 | 3680 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 65 | `isl_csltr_pose:bed (2)` | `PREPARE BED` | ISL-CSLTR (CC BY 4.0) | 16 | 3840 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 66 | `isl_csltr_pose:serve (4)` | `SERVE FOOD` | ISL-CSLTR (CC BY 4.0) | 16 | 5040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 67 | `isl_csltr_pose:outside (3)` | `WE GO OUTSIDE` | ISL-CSLTR (CC BY 4.0) | 16 | 3920 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 68 | `isl_csltr_pose:softly (2)` | `SPEAK SOFTLY` | ISL-CSLTR (CC BY 4.0) | 16 | 3280 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 69 | `isl_csltr_pose:Take care (2)` | `TAKE CARE OF YOURSELF` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 70 | `isl_csltr_pose:tell me truth (2)` | `TELL ME TRUTH` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 71 | `isl_csltr_pose:thank you so much (7)` | `THANK YOU SO MUCH` | ISL-CSLTR (CC BY 4.0) | 16 | 2000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 72 | `isl_csltr_pose:MVI_6106` | `THAT KIND YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 73 | `isl_csltr_pose:beautiful (3)` | `THIS PLACE BEAUTIFUL` | ISL-CSLTR (CC BY 4.0) | 16 | 3840 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 74 | `isl_csltr_pose:try to understand (2)` | `TRY TO UNDERSTAND` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 75 | `isl_csltr_pose:turn on light turn off light` | `TURN ON LIGHT TURN OFF LIGHT` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 76 | `isl_csltr_pose:MVI_6208` | `WE ALL WITH YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 3600 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 77 | `isl_csltr_pose:shirt (5)` | `WEAR SHIRT` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 78 | `isl_csltr_pose:what are you doing (1)` | `WHAT YOU DO` | ISL-CSLTR (CC BY 4.0) | 16 | 3760 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 79 | `isl_csltr_pose:tell him (3)` | `WHAT YOU TELL HIM` | ISL-CSLTR (CC BY 4.0) | 16 | 4240 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 80 | `isl_csltr_pose:what do you do (3)` | `WHAT YOU DO` | ISL-CSLTR (CC BY 4.0) | 16 | 3600 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 81 | `isl_csltr_pose:what do you think (1)` | `WHAT DO YOU THINK` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 82 | `isl_csltr_pose:become (4)` | `WHAT DO YOU WANT BECOME` | ISL-CSLTR (CC BY 4.0) | 16 | 3680 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 83 | `isl_csltr_pose:happen` | `WHAT HAPPENED` | ISL-CSLTR (CC BY 4.0) | 16 | 3760 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 84 | `isl_csltr_pose:MVI_6499` | `WHAT HAVE YOU PLAN YOUR CAREER` | ISL-CSLTR (CC BY 4.0) | 16 | 5840 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 85 | `isl_csltr_pose:what is your phone number (3)` | `WHAT YOUR PHONE NUMBER` | ISL-CSLTR (CC BY 4.0) | 16 | 4640 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 86 | `isl_csltr_pose:what you want (5)` | `WHAT YOU WANT` | ISL-CSLTR (CC BY 4.0) | 16 | 3760 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 87 | `isl_csltr_pose:leave (5)` | `WHEN TRAIN LEAVE` | ISL-CSLTR (CC BY 4.0) | 16 | 4720 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 88 | `isl_csltr_pose:where are you from (3)` | `WHERE YOU FROM` | ISL-CSLTR (CC BY 4.0) | 16 | 3840 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 89 | `isl_csltr_pose:college school (3)` | `WHICH COLLEGESCHOOL ARE YOU FROM` | ISL-CSLTR (CC BY 4.0) | 16 | 6000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 90 | `isl_csltr_pose:who are you (6)` | `WHO YOU` | ISL-CSLTR (CC BY 4.0) | 16 | 3520 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 91 | `isl_csltr_pose:angry (4)` | `WHY YOU ANGRY` | ISL-CSLTR (CC BY 4.0) | 16 | 4000 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 92 | `isl_csltr_pose:crying (4)` | `WHY YOU CRY` | ISL-CSLTR (CC BY 4.0) | 16 | 3680 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 93 | `isl_csltr_pose:disappointed (5)` | `WHY YOU DISAPPOINTED` | ISL-CSLTR (CC BY 4.0) | 16 | 4640 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 94 | `isl_csltr_pose:bad (5)` | `YOU BAD` | ISL-CSLTR (CC BY 4.0) | 16 | 2320 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 95 | `isl_csltr_pose:good (5)` | `YOU GOOD` | ISL-CSLTR (CC BY 4.0) | 16 | 3040 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 96 | `isl_csltr_pose:welcome (2)` | `YOU WELCOME` | ISL-CSLTR (CC BY 4.0) | 16 | 2080 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 97 | `isl_csltr_pose:can do (3)` | `YOU DO IT` | ISL-CSLTR (CC BY 4.0) | 16 | 3920 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 98 | `isl_csltr_pose:care` | `YOU DO ANYTHING, I DO NOT CARE` | ISL-CSLTR (CC BY 4.0) | 16 | 6800 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
| 99 | `isl_csltr_pose:medicine (2)` | `YOU NEED A MEDICINE, TAKE THIS ONE` | ISL-CSLTR (CC BY 4.0) | 16 | 4720 | `EXPERIMENTAL_POSE_TRAJECTORY` | `PENDING` | - | - |
