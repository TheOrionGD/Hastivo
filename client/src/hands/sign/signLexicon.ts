/**
 * Structured Sign-Language Lexicon (ISL default, ASL extensible).
 *
 * Strictly separates Indian Sign Language (ISL) and American Sign Language (ASL)
 * configurations. Unknown words or phrases are NEVER fabricated as random poses —
 * the translation layer reports missing tokens explicitly.
 */

import {
  GestureSequence,
  HandPoseSpec,
  PalmOrientation,
  SignGesture,
  SignLanguageId,
} from "../types";

function clonePose(pose: HandPoseSpec): HandPoseSpec {
  return {
    palmOrientation: pose.palmOrientation,
    wristRotation: { ...pose.wristRotation },
    positionOffset: pose.positionOffset ? { ...pose.positionOffset } : undefined,
    fingers: {
      thumb: { ...pose.fingers.thumb },
      index: { ...pose.fingers.index },
      middle: { ...pose.fingers.middle },
      ring: { ...pose.fingers.ring },
      little: { ...pose.fingers.little },
    },
  };
}

/** Reference neutral pose matching the supplied two-hand robotic avatar image:
 *  both palms forward, five fingers slightly spread, wrists clearly visible. */
export const NEUTRAL_HAND_POSE: HandPoseSpec = {
  palmOrientation: PalmOrientation.Forward,
  wristRotation: { flex: -0.02, deviation: 0.0, twist: 0.0 },
  fingers: {
    thumb: { opposition: 0.06, curl: 0.05, spread: 0.48, rotation: -0.04 },
    index: { curl: 0.04, spread: 0.46 },
    middle: { curl: 0.05, spread: 0.22 },
    ring: { curl: 0.07, spread: 0.3 },
    little: { curl: 0.09, spread: 0.46 },
  },
};

const OPEN_PALM_POSE: HandPoseSpec = {
  palmOrientation: PalmOrientation.Forward,
  wristRotation: { flex: -0.04, deviation: 0.0, twist: 0.0 },
  fingers: {
    thumb: { opposition: 0.02, curl: 0.02, spread: 0.78, rotation: -0.08 },
    index: { curl: 0.0, spread: 0.68 },
    middle: { curl: 0.0, spread: 0.34 },
    ring: { curl: 0.01, spread: 0.42 },
    little: { curl: 0.01, spread: 0.64 },
  },
};

const CLOSED_FIST_POSE: HandPoseSpec = {
  palmOrientation: PalmOrientation.Forward,
  wristRotation: { flex: 0.08, deviation: 0.0, twist: 0.0 },
  fingers: {
    thumb: { opposition: 0.88, curl: 0.72, spread: -0.32, rotation: 0.22 },
    index: { curl: 0.96, spread: -0.15 },
    middle: { curl: 0.98, spread: -0.15 },
    ring: { curl: 0.98, spread: -0.18 },
    little: { curl: 0.98, spread: -0.2 },
  },
};

const FINGER_SPREAD_POSE: HandPoseSpec = {
  palmOrientation: PalmOrientation.Forward,
  wristRotation: { flex: -0.05, deviation: 0.0, twist: 0.0 },
  fingers: {
    thumb: { opposition: 0.0, curl: -0.04, spread: 1.0, rotation: -0.14 },
    index: { curl: -0.03, spread: 1.0 },
    middle: { curl: -0.03, spread: 0.68 },
    ring: { curl: -0.03, spread: 0.82 },
    little: { curl: -0.03, spread: 1.0 },
  },
};

const INDEX_POINT_POSE: HandPoseSpec = {
  palmOrientation: PalmOrientation.Forward,
  wristRotation: { flex: -0.04, deviation: 0.0, twist: 0.0 },
  fingers: {
    thumb: { opposition: 0.82, curl: 0.62, spread: -0.15, rotation: 0.16 },
    index: { curl: 0.0, spread: 0.14 },
    middle: { curl: 0.97, spread: -0.2 },
    ring: { curl: 0.98, spread: -0.22 },
    little: { curl: 0.98, spread: -0.24 },
  },
};

const THUMB_OPPOSITION_POSE: HandPoseSpec = {
  palmOrientation: PalmOrientation.Forward,
  wristRotation: { flex: 0.02, deviation: 0.04, twist: 0.16 },
  fingers: {
    thumb: { opposition: 0.98, curl: 0.34, spread: 0.0, rotation: 0.32 },
    index: { curl: 0.45, spread: 0.04, mcpRad: 0.72, pipRad: 0.72, dipRad: 0.46 },
    middle: { curl: 0.14, spread: 0.22 },
    ring: { curl: 0.12, spread: 0.26 },
    little: { curl: 0.1, spread: 0.36 },
  },
};

const FLAT_TOGETHER_PALM_POSE: HandPoseSpec = {
  palmOrientation: PalmOrientation.Forward,
  wristRotation: { flex: -0.02, deviation: 0.0, twist: 0.0 },
  fingers: {
    thumb: { opposition: 0.12, curl: 0.08, spread: -0.12, rotation: 0.08 },
    index: { curl: 0.02, spread: -0.24 },
    middle: { curl: 0.02, spread: -0.18 },
    ring: { curl: 0.02, spread: -0.18 },
    little: { curl: 0.02, spread: -0.22 },
  },
};

function makeNumberPose(lang: SignLanguageId, num: 1 | 2 | 3 | 4 | 5): HandPoseSpec {
  // Authentic distinction: ASL "3" uses thumb + index + middle, ISL "3" uses index + middle + ring
  if (lang === SignLanguageId.ASL && num === 3) {
    return {
      palmOrientation: PalmOrientation.Forward,
      wristRotation: { flex: -0.03, deviation: 0.0, twist: 0.0 },
      fingers: {
        thumb: { opposition: 0.04, curl: 0.02, spread: 0.78, rotation: -0.1 },
        index: { curl: 0.0, spread: 0.36 },
        middle: { curl: 0.0, spread: 0.24 },
        ring: { curl: 0.97, spread: -0.18 },
        little: { curl: 0.98, spread: -0.22 },
      },
    };
  }

  return {
    palmOrientation: PalmOrientation.Forward,
    wristRotation: { flex: -0.03, deviation: 0.0, twist: 0.0 },
    fingers: {
      thumb:
        num >= 5
          ? { opposition: 0.04, curl: 0.02, spread: 0.82, rotation: -0.1 }
          : { opposition: 0.86, curl: 0.64, spread: -0.18, rotation: 0.18 },
      index: num >= 1 ? { curl: 0.0, spread: 0.34 } : { curl: 0.96, spread: -0.16 },
      middle: num >= 2 ? { curl: 0.0, spread: 0.2 } : { curl: 0.97, spread: -0.16 },
      ring: num >= 3 ? { curl: 0.01, spread: 0.26 } : { curl: 0.98, spread: -0.18 },
      little: num >= 4 ? { curl: 0.02, spread: 0.42 } : { curl: 0.98, spread: -0.22 },
    },
  };
}

export const ISL_LEXICON: SignGesture[] = [
  {
    gestureId: "isl_neutral",
    language: SignLanguageId.ISL,
    name: "Neutral Reference",
    gloss: "NEUTRAL",
    category: "calibration",
    description:
      "Reference pose: both palms forward, slight outward inclination, fingers gently spread.",
    duration: 900,
    transitionDuration: 420,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: clonePose(NEUTRAL_HAND_POSE),
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_namaste",
    language: SignLanguageId.ISL,
    name: "Namaste",
    gloss: "NAMASTE",
    category: "greeting",
    description:
      "Two-handed respectful greeting: palms turned inward and brought gently toward center.",
    duration: 1300,
    transitionDuration: 480,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: {
      ...clonePose(FLAT_TOGETHER_PALM_POSE),
      palmOrientation: PalmOrientation.Inward,
      wristRotation: { flex: -0.04, deviation: 0.06, twist: 0.04 },
      positionOffset: { x: 0.108, y: 0.014, z: 0.042 },
    },
    rightHand: {
      ...clonePose(FLAT_TOGETHER_PALM_POSE),
      palmOrientation: PalmOrientation.Inward,
      wristRotation: { flex: -0.04, deviation: 0.06, twist: 0.04 },
      positionOffset: { x: -0.108, y: 0.014, z: 0.042 },
    },
    metadata: {
      region: "India",
      verified: true,
      nonManualNote: "Accompanied by calm slight head nod in human signing.",
    },
  },
  {
    gestureId: "isl_hello",
    language: SignLanguageId.ISL,
    name: "Hello",
    gloss: "HELLO",
    category: "greeting",
    description: "Right flat open hand raised slightly outward with palm facing forward.",
    duration: 1100,
    transitionDuration: 400,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: {
      ...clonePose(OPEN_PALM_POSE),
      wristRotation: { flex: -0.1, deviation: -0.12, twist: 0.0 },
      positionOffset: { x: 0.02, y: 0.04, z: 0.02 },
    },
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_thank_you",
    language: SignLanguageId.ISL,
    name: "Thank You",
    gloss: "THANK-YOU",
    category: "courtesy",
    description: "Flat hand held upward and inclined forward in gratitude.",
    duration: 1150,
    transitionDuration: 420,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: {
      ...clonePose(FLAT_TOGETHER_PALM_POSE),
      palmOrientation: PalmOrientation.Up,
      wristRotation: { flex: 0.1, deviation: 0.0, twist: 0.0 },
      positionOffset: { x: -0.025, y: 0.028, z: 0.062 },
    },
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_please",
    language: SignLanguageId.ISL,
    name: "Please",
    gloss: "PLEASE",
    category: "courtesy",
    description: "Respectful two-hand courteous open palms angled upward and slightly inward.",
    duration: 1150,
    transitionDuration: 420,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: {
      ...clonePose(FLAT_TOGETHER_PALM_POSE),
      palmOrientation: PalmOrientation.Up,
      wristRotation: { flex: 0.08, deviation: 0.08, twist: 0.16 },
      positionOffset: { x: 0.062, y: 0.008, z: 0.048 },
    },
    rightHand: {
      ...clonePose(FLAT_TOGETHER_PALM_POSE),
      palmOrientation: PalmOrientation.Up,
      wristRotation: { flex: 0.08, deviation: 0.08, twist: 0.16 },
      positionOffset: { x: -0.062, y: 0.008, z: 0.048 },
    },
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_help",
    language: SignLanguageId.ISL,
    name: "Help",
    gloss: "HELP",
    category: "common",
    description:
      "Two-handed sign: supporting flat palm upward with closed fist rising beside center.",
    duration: 1200,
    transitionDuration: 450,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: {
      ...clonePose(FLAT_TOGETHER_PALM_POSE),
      palmOrientation: PalmOrientation.Up,
      wristRotation: { flex: 0.06, deviation: 0.0, twist: 0.0 },
      positionOffset: { x: 0.092, y: -0.024, z: 0.045 },
    },
    rightHand: {
      ...clonePose(CLOSED_FIST_POSE),
      palmOrientation: PalmOrientation.Inward,
      wristRotation: { flex: -0.06, deviation: 0.0, twist: 0.0 },
      positionOffset: { x: -0.082, y: 0.042, z: 0.048 },
      fingers: {
        ...clonePose(CLOSED_FIST_POSE).fingers,
        thumb: { opposition: 0.06, curl: 0.02, spread: 0.65, rotation: 0.0 },
      },
    },
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_yes",
    language: SignLanguageId.ISL,
    name: "Yes",
    gloss: "YES",
    category: "common",
    description: "Affirmative closed fist with slight forward wrist flexion.",
    duration: 950,
    transitionDuration: 360,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: {
      ...clonePose(CLOSED_FIST_POSE),
      wristRotation: { flex: 0.34, deviation: 0.0, twist: 0.0 },
      positionOffset: { x: 0.0, y: 0.02, z: 0.025 },
    },
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_no",
    language: SignLanguageId.ISL,
    name: "No",
    gloss: "NO",
    category: "common",
    description: "Index and middle fingers meeting thumb tip while ring and little remain curled.",
    duration: 950,
    transitionDuration: 360,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: {
      palmOrientation: PalmOrientation.Forward,
      wristRotation: { flex: 0.08, deviation: 0.06, twist: 0.08 },
      fingers: {
        thumb: { opposition: 0.94, curl: 0.32, spread: -0.1, rotation: 0.3 },
        index: { curl: 0.56, spread: -0.05 },
        middle: { curl: 0.58, spread: -0.06 },
        ring: { curl: 0.98, spread: -0.2 },
        little: { curl: 0.98, spread: -0.22 },
      },
    },
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_friend",
    language: SignLanguageId.ISL,
    name: "Friend",
    gloss: "FRIEND",
    category: "common",
    description: "Two-handed sign: both index fingers gently curved inward facing each other.",
    duration: 1200,
    transitionDuration: 420,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: {
      palmOrientation: PalmOrientation.Inward,
      wristRotation: { flex: 0.02, deviation: 0.08, twist: 0.08 },
      positionOffset: { x: 0.095, y: 0.015, z: 0.038 },
      fingers: {
        thumb: { opposition: 0.85, curl: 0.65, spread: -0.2, rotation: 0.16 },
        index: { curl: 0.52, spread: 0.0 },
        middle: { curl: 0.97, spread: -0.2 },
        ring: { curl: 0.98, spread: -0.22 },
        little: { curl: 0.98, spread: -0.24 },
      },
    },
    rightHand: {
      palmOrientation: PalmOrientation.Inward,
      wristRotation: { flex: 0.02, deviation: 0.08, twist: 0.08 },
      positionOffset: { x: -0.095, y: 0.015, z: 0.038 },
      fingers: {
        thumb: { opposition: 0.85, curl: 0.65, spread: -0.2, rotation: 0.16 },
        index: { curl: 0.52, spread: 0.0 },
        middle: { curl: 0.97, spread: -0.2 },
        ring: { curl: 0.98, spread: -0.22 },
        little: { curl: 0.98, spread: -0.24 },
      },
    },
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_welcome",
    language: SignLanguageId.ISL,
    name: "Welcome",
    gloss: "WELCOME",
    category: "greeting",
    description: "Open welcoming gesture with both palms upturned and gently elevated.",
    duration: 1200,
    transitionDuration: 460,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: {
      ...clonePose(OPEN_PALM_POSE),
      palmOrientation: PalmOrientation.Up,
      wristRotation: { flex: -0.08, deviation: 0.08, twist: 0.18 },
      positionOffset: { x: -0.02, y: 0.02, z: 0.035 },
    },
    rightHand: {
      ...clonePose(OPEN_PALM_POSE),
      palmOrientation: PalmOrientation.Up,
      wristRotation: { flex: -0.08, deviation: 0.08, twist: 0.18 },
      positionOffset: { x: 0.02, y: 0.02, z: 0.035 },
    },
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_one",
    language: SignLanguageId.ISL,
    name: "Number 1",
    gloss: "ONE",
    category: "number",
    description: "ISL digit one: right index extended upward.",
    duration: 850,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ISL, 1),
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_two",
    language: SignLanguageId.ISL,
    name: "Number 2",
    gloss: "TWO",
    category: "number",
    description: "ISL digit two: index and middle extended upward.",
    duration: 850,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ISL, 2),
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_three",
    language: SignLanguageId.ISL,
    name: "Number 3",
    gloss: "THREE",
    category: "number",
    description: "ISL digit three: index, middle, and ring fingers extended upward.",
    duration: 850,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ISL, 3),
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_four",
    language: SignLanguageId.ISL,
    name: "Number 4",
    gloss: "FOUR",
    category: "number",
    description: "ISL digit four: four fingers extended with thumb folded inward.",
    duration: 850,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ISL, 4),
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_five",
    language: SignLanguageId.ISL,
    name: "Number 5",
    gloss: "FIVE",
    category: "number",
    description: "ISL digit five: all five fingers fully extended and spread.",
    duration: 900,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ISL, 5),
    metadata: { region: "India", verified: true },
  },
  {
    gestureId: "isl_open_palm",
    language: SignLanguageId.ISL,
    name: "Open Palm",
    gloss: "OPEN-PALM",
    category: "calibration",
    description: "Both hands fully open with balanced forward palm orientation.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(OPEN_PALM_POSE),
    rightHand: clonePose(OPEN_PALM_POSE),
    metadata: { verified: true },
  },
  {
    gestureId: "isl_closed_fist",
    language: SignLanguageId.ISL,
    name: "Closed Fist",
    gloss: "CLOSED-FIST",
    category: "calibration",
    description: "Both hands curled smoothly into closed mechanical fists.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(CLOSED_FIST_POSE),
    rightHand: clonePose(CLOSED_FIST_POSE),
    metadata: { verified: true },
  },
  {
    gestureId: "isl_finger_spread",
    language: SignLanguageId.ISL,
    name: "Finger Spread",
    gloss: "SPREAD",
    category: "calibration",
    description: "Full abduction across all ten fingers testing inter-finger clearance.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(FINGER_SPREAD_POSE),
    rightHand: clonePose(FINGER_SPREAD_POSE),
    metadata: { verified: true },
  },
  {
    gestureId: "isl_index_pointing",
    language: SignLanguageId.ISL,
    name: "Index Pointing",
    gloss: "POINT",
    category: "calibration",
    description: "Isolated index finger extension with remaining digits closed.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: clonePose(INDEX_POINT_POSE),
    metadata: { verified: true },
  },
  {
    gestureId: "isl_thumb_opposition",
    language: SignLanguageId.ISL,
    name: "Thumb Opposition",
    gloss: "OPPOSE",
    category: "calibration",
    description: "Full CMC thumb opposition meeting the flexed index fingertip.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(THUMB_OPPOSITION_POSE),
    rightHand: clonePose(THUMB_OPPOSITION_POSE),
    metadata: { verified: true },
  },
];

export const ASL_LEXICON: SignGesture[] = [
  {
    gestureId: "asl_neutral",
    language: SignLanguageId.ASL,
    name: "Neutral Reference",
    gloss: "NEUTRAL",
    category: "calibration",
    description:
      "Reference pose: both palms forward, slight outward inclination, fingers gently spread.",
    duration: 900,
    transitionDuration: 420,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: clonePose(NEUTRAL_HAND_POSE),
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_hello",
    language: SignLanguageId.ASL,
    name: "Hello",
    gloss: "HELLO",
    category: "greeting",
    description: "ASL open-hand salute greeting angled outward with palm forward.",
    duration: 1100,
    transitionDuration: 400,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: {
      ...clonePose(FLAT_TOGETHER_PALM_POSE),
      wristRotation: { flex: -0.08, deviation: -0.14, twist: 0.08 },
      positionOffset: { x: 0.02, y: 0.045, z: 0.03 },
    },
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_i_love_you",
    language: SignLanguageId.ASL,
    name: "I Love You",
    gloss: "ILY",
    category: "common",
    description:
      "Combined ASL handshape: thumb, index, and little extended; middle and ring curled.",
    duration: 1300,
    transitionDuration: 420,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: {
      palmOrientation: PalmOrientation.Forward,
      wristRotation: { flex: -0.04, deviation: 0.0, twist: 0.0 },
      fingers: {
        thumb: { opposition: 0.0, curl: 0.0, spread: 0.92, rotation: -0.12 },
        index: { curl: 0.0, spread: 0.42 },
        middle: { curl: 0.98, spread: -0.18 },
        ring: { curl: 0.98, spread: -0.18 },
        little: { curl: 0.0, spread: 0.56 },
      },
    },
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_thank_you",
    language: SignLanguageId.ASL,
    name: "Thank You",
    gloss: "THANK-YOU",
    category: "courtesy",
    description: "Flat hand held forward and slightly upward in gratitude.",
    duration: 1150,
    transitionDuration: 420,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: {
      ...clonePose(FLAT_TOGETHER_PALM_POSE),
      palmOrientation: PalmOrientation.Up,
      wristRotation: { flex: 0.08, deviation: 0.0, twist: 0.0 },
      positionOffset: { x: -0.025, y: 0.025, z: 0.062 },
    },
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_yes",
    language: SignLanguageId.ASL,
    name: "Yes",
    gloss: "YES",
    category: "common",
    description: "ASL S-handshape fist flexed affirmatively forward.",
    duration: 950,
    transitionDuration: 360,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: {
      ...clonePose(CLOSED_FIST_POSE),
      wristRotation: { flex: 0.36, deviation: 0.0, twist: 0.0 },
    },
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_no",
    language: SignLanguageId.ASL,
    name: "No",
    gloss: "NO",
    category: "common",
    description: "ASL index and middle fingers snapping onto the opposed thumb tip.",
    duration: 950,
    transitionDuration: 360,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: {
      palmOrientation: PalmOrientation.Forward,
      wristRotation: { flex: 0.06, deviation: 0.04, twist: 0.12 },
      fingers: {
        thumb: { opposition: 0.94, curl: 0.32, spread: -0.1, rotation: 0.28 },
        index: { curl: 0.56, spread: -0.04 },
        middle: { curl: 0.58, spread: -0.04 },
        ring: { curl: 0.98, spread: -0.2 },
        little: { curl: 0.98, spread: -0.22 },
      },
    },
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_one",
    language: SignLanguageId.ASL,
    name: "Number 1",
    gloss: "ONE",
    category: "number",
    description: "ASL digit one: index finger extended.",
    duration: 850,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ASL, 1),
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_two",
    language: SignLanguageId.ASL,
    name: "Number 2",
    gloss: "TWO",
    category: "number",
    description: "ASL digit two: index and middle extended.",
    duration: 850,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ASL, 2),
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_three",
    language: SignLanguageId.ASL,
    name: "Number 3",
    gloss: "THREE",
    category: "number",
    description: "ASL digit three: thumb, index, and middle fingers extended (distinct from ISL).",
    duration: 850,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ASL, 3),
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_four",
    language: SignLanguageId.ASL,
    name: "Number 4",
    gloss: "FOUR",
    category: "number",
    description: "ASL digit four: four fingers extended with thumb folded.",
    duration: 850,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ASL, 4),
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_five",
    language: SignLanguageId.ASL,
    name: "Number 5",
    gloss: "FIVE",
    category: "number",
    description: "ASL digit five: all five fingers extended and spread.",
    duration: 900,
    transitionDuration: 320,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: makeNumberPose(SignLanguageId.ASL, 5),
    metadata: { region: "United States", verified: true },
  },
  {
    gestureId: "asl_open_palm",
    language: SignLanguageId.ASL,
    name: "Open Palm",
    gloss: "OPEN-PALM",
    category: "calibration",
    description: "Both hands fully open with forward palm orientation.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(OPEN_PALM_POSE),
    rightHand: clonePose(OPEN_PALM_POSE),
    metadata: { verified: true },
  },
  {
    gestureId: "asl_closed_fist",
    language: SignLanguageId.ASL,
    name: "Closed Fist",
    gloss: "CLOSED-FIST",
    category: "calibration",
    description: "Both hands curled smoothly into closed mechanical fists.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(CLOSED_FIST_POSE),
    rightHand: clonePose(CLOSED_FIST_POSE),
    metadata: { verified: true },
  },
  {
    gestureId: "asl_finger_spread",
    language: SignLanguageId.ASL,
    name: "Finger Spread",
    gloss: "SPREAD",
    category: "calibration",
    description: "Full abduction across all ten fingers.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(FINGER_SPREAD_POSE),
    rightHand: clonePose(FINGER_SPREAD_POSE),
    metadata: { verified: true },
  },
  {
    gestureId: "asl_index_pointing",
    language: SignLanguageId.ASL,
    name: "Index Pointing",
    gloss: "POINT",
    category: "calibration",
    description: "Isolated index finger extension.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: false,
    dominantHand: "right",
    leftHand: clonePose(NEUTRAL_HAND_POSE),
    rightHand: clonePose(INDEX_POINT_POSE),
    metadata: { verified: true },
  },
  {
    gestureId: "asl_thumb_opposition",
    language: SignLanguageId.ASL,
    name: "Thumb Opposition",
    gloss: "OPPOSE",
    category: "calibration",
    description: "Thumb CMC opposition meeting flexed index tip.",
    duration: 1000,
    transitionDuration: 380,
    requiresBothHands: true,
    dominantHand: "both",
    leftHand: clonePose(THUMB_OPPOSITION_POSE),
    rightHand: clonePose(THUMB_OPPOSITION_POSE),
    metadata: { verified: true },
  },
];

export const SIGN_LEXICONS: Record<SignLanguageId, SignGesture[]> = {
  [SignLanguageId.ISL]: ISL_LEXICON,
  [SignLanguageId.ASL]: ASL_LEXICON,
};

const SYNONYM_MAP: Record<SignLanguageId, Record<string, string>> = {
  [SignLanguageId.ISL]: {
    namaste: "isl_namaste",
    hi: "isl_hello",
    hello: "isl_hello",
    hey: "isl_hello",
    welcome: "isl_welcome",
    thanks: "isl_thank_you",
    "thank you": "isl_thank_you",
    thankyou: "isl_thank_you",
    please: "isl_please",
    help: "isl_help",
    assist: "isl_help",
    yes: "isl_yes",
    ok: "isl_yes",
    no: "isl_no",
    friend: "isl_friend",
    one: "isl_one",
    "1": "isl_one",
    two: "isl_two",
    "2": "isl_two",
    three: "isl_three",
    "3": "isl_three",
    four: "isl_four",
    "4": "isl_four",
    five: "isl_five",
    "5": "isl_five",
    open: "isl_open_palm",
    fist: "isl_closed_fist",
    spread: "isl_finger_spread",
    point: "isl_index_pointing",
    oppose: "isl_thumb_opposition",
    neutral: "isl_neutral",
  },
  [SignLanguageId.ASL]: {
    hi: "asl_hello",
    hello: "asl_hello",
    hey: "asl_hello",
    "i love you": "asl_i_love_you",
    ily: "asl_i_love_you",
    love: "asl_i_love_you",
    thanks: "asl_thank_you",
    "thank you": "asl_thank_you",
    thankyou: "asl_thank_you",
    yes: "asl_yes",
    no: "asl_no",
    one: "asl_one",
    "1": "asl_one",
    two: "asl_two",
    "2": "asl_two",
    three: "asl_three",
    "3": "asl_three",
    four: "asl_four",
    "4": "asl_four",
    five: "asl_five",
    "5": "asl_five",
    open: "asl_open_palm",
    fist: "asl_closed_fist",
    spread: "asl_finger_spread",
    point: "asl_index_pointing",
    oppose: "asl_thumb_opposition",
    neutral: "asl_neutral",
  },
};

export function getLexiconForLanguage(language: SignLanguageId): SignGesture[] {
  return SIGN_LEXICONS[language] ?? ISL_LEXICON;
}

export function getGestureById(
  language: SignLanguageId,
  gestureId: string,
): SignGesture | undefined {
  const lexicon = SIGN_LEXICONS[language] ?? ISL_LEXICON;
  return lexicon.find((g) => g.gestureId === gestureId);
}

export function getNeutralGesture(language: SignLanguageId): SignGesture {
  return (
    getGestureById(language, language === SignLanguageId.ISL ? "isl_neutral" : "asl_neutral") ??
    ISL_LEXICON[0]
  );
}

export function getPresetSequences(language: SignLanguageId): GestureSequence[] {
  if (language === SignLanguageId.ISL) {
    return [
      {
        language: SignLanguageId.ISL,
        sequenceId: "isl_seq_greeting",
        label: "Greeting Flow",
        returnToNeutral: true,
        gestures: [
          getGestureById(SignLanguageId.ISL, "isl_namaste")!,
          getGestureById(SignLanguageId.ISL, "isl_welcome")!,
          getGestureById(SignLanguageId.ISL, "isl_help")!,
        ],
      },
      {
        language: SignLanguageId.ISL,
        sequenceId: "isl_seq_count_1_5",
        label: "Count 1–5 (ISL)",
        returnToNeutral: true,
        gestures: [
          getGestureById(SignLanguageId.ISL, "isl_one")!,
          getGestureById(SignLanguageId.ISL, "isl_two")!,
          getGestureById(SignLanguageId.ISL, "isl_three")!,
          getGestureById(SignLanguageId.ISL, "isl_four")!,
          getGestureById(SignLanguageId.ISL, "isl_five")!,
        ],
      },
      {
        language: SignLanguageId.ISL,
        sequenceId: "isl_seq_courtesy",
        label: "Courtesy Phrase",
        returnToNeutral: true,
        gestures: [
          getGestureById(SignLanguageId.ISL, "isl_please")!,
          getGestureById(SignLanguageId.ISL, "isl_thank_you")!,
          getGestureById(SignLanguageId.ISL, "isl_friend")!,
        ],
      },
    ];
  }

  return [
    {
      language: SignLanguageId.ASL,
      sequenceId: "asl_seq_greeting",
      label: "Greeting Flow",
      returnToNeutral: true,
      gestures: [
        getGestureById(SignLanguageId.ASL, "asl_hello")!,
        getGestureById(SignLanguageId.ASL, "asl_thank_you")!,
        getGestureById(SignLanguageId.ASL, "asl_i_love_you")!,
      ],
    },
    {
      language: SignLanguageId.ASL,
      sequenceId: "asl_seq_count_1_5",
      label: "Count 1–5 (ASL)",
      returnToNeutral: true,
      gestures: [
        getGestureById(SignLanguageId.ASL, "asl_one")!,
        getGestureById(SignLanguageId.ASL, "asl_two")!,
        getGestureById(SignLanguageId.ASL, "asl_three")!,
        getGestureById(SignLanguageId.ASL, "asl_four")!,
        getGestureById(SignLanguageId.ASL, "asl_five")!,
      ],
    },
  ];
}

export interface TranslationResult {
  language: SignLanguageId;
  gestures: SignGesture[];
  matchedTokens: string[];
  missingTokens: string[];
}

/**
 * Translates plain text strictly against verified signs in the chosen language.
 * Multi-word phrases ("thank you", "i love you") are matched first.
 * Unknown words are returned in `missingTokens` — never fabricated.
 */
export function translateTextToSigns(text: string, language: SignLanguageId): TranslationResult {
  const cleaned = text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    return { language, gestures: [], matchedTokens: [], missingTokens: [] };
  }

  const dict = SYNONYM_MAP[language];
  const tokens = cleaned.split(" ");
  const matchedTokens: string[] = [];
  const missingTokens: string[] = [];
  const gestures: SignGesture[] = [];

  let i = 0;
  while (i < tokens.length) {
    // Check 3-word and 2-word phrases first
    let found = false;
    for (const span of [3, 2]) {
      if (i + span <= tokens.length) {
        const phrase = tokens.slice(i, i + span).join(" ");
        const gid = dict[phrase];
        if (gid) {
          const g = getGestureById(language, gid);
          if (g) {
            gestures.push(g);
            matchedTokens.push(phrase);
            i += span;
            found = true;
            break;
          }
        }
      }
    }
    if (found) continue;

    const word = tokens[i];
    const gid = dict[word];
    const g = gid ? getGestureById(language, gid) : undefined;
    if (g) {
      gestures.push(g);
      matchedTokens.push(word);
    } else if (!["the", "a", "an", "to", "is", "am", "are", "and", "my", "me"].includes(word)) {
      missingTokens.push(word);
    }
    i += 1;
  }

  return { language, gestures, matchedTokens, missingTokens };
}
