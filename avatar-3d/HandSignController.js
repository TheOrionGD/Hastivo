import * as THREE from "three";

/**
 * Resting pose: hands gently folded in front at waist level (matching reference).
 */
export const REST_POSE = {
  left: {
    shoulder: [0.18, 0.05, 0.18],
    elbow: [-1.18, 0.0, -0.45],
    wrist: [0.05, 0.1, -0.1],
    curl: 0.28,
  },
  right: {
    shoulder: [0.18, -0.05, -0.18],
    elbow: [-1.15, 0.0, 0.45],
    wrist: [0.05, -0.1, 0.1],
    curl: 0.28,
  },
};

/**
 * Curated sign-language hand/arm poses for common words.
 */
const WORD_POSES = {
  hello: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.35, -0.15, -0.42],
      elbow: [-1.55, 0.1, 0.12],
      wrist: [0.0, 0.25, -0.25],
      curl: 0.05,
    },
  },
  thank: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.45, -0.08, -0.15],
      elbow: [-1.65, 0.0, 0.25],
      wrist: [0.15, 0.0, 0.0],
      curl: 0.08,
    },
  },
  you: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.25, -0.05, -0.1],
      elbow: [-0.85, 0.0, 0.1],
      wrist: [0.0, 0.0, 0.0],
      curl: 0.85,
      indexExtended: true,
    },
  },
  welcome: {
    left: {
      shoulder: [-0.15, 0.12, 0.3],
      elbow: [-1.1, 0.0, -0.2],
      wrist: [0.2, 0.0, 0.15],
      curl: 0.1,
    },
    right: {
      shoulder: [-0.15, -0.12, -0.3],
      elbow: [-1.1, 0.0, 0.2],
      wrist: [0.2, 0.0, -0.15],
      curl: 0.1,
    },
  },
  yes: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.2, -0.08, -0.2],
      elbow: [-1.35, 0.0, 0.15],
      wrist: [0.35, 0.0, 0.0],
      curl: 0.95,
    },
  },
  no: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.25, -0.1, -0.22],
      elbow: [-1.35, 0.0, 0.12],
      wrist: [0.0, 0.2, 0.0],
      curl: 0.45,
      indexExtended: true,
    },
  },
  please: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.32, 0.18, -0.12],
      elbow: [-1.45, 0.0, 0.18],
      wrist: [0.1, 0.0, 0.0],
      curl: 0.08,
    },
  },
  sorry: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.3, 0.2, -0.1],
      elbow: [-1.5, 0.0, 0.2],
      wrist: [0.0, 0.0, 0.0],
      curl: 0.9,
    },
  },
  help: {
    left: {
      shoulder: [-0.15, 0.15, 0.2],
      elbow: [-1.05, 0.0, -0.1],
      wrist: [0.15, 0.0, 0.0],
      curl: 0.12,
    },
    right: {
      shoulder: [-0.25, -0.1, -0.18],
      elbow: [-1.25, 0.0, 0.15],
      wrist: [0.0, 0.0, 0.0],
      curl: 0.92,
    },
  },
  good: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.38, -0.05, -0.15],
      elbow: [-1.55, 0.0, 0.2],
      wrist: [0.2, 0.0, 0.0],
      curl: 0.05,
    },
  },
  morning: {
    left: {
      shoulder: [-0.18, 0.12, 0.25],
      elbow: [-1.1, 0.0, -0.15],
      wrist: [0.0, 0.0, 0.0],
      curl: 0.1,
    },
    right: {
      shoulder: [-0.4, -0.12, -0.25],
      elbow: [-1.4, 0.0, 0.22],
      wrist: [0.15, 0.0, 0.0],
      curl: 0.08,
    },
  },
  water: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.42, -0.06, -0.14],
      elbow: [-1.6, 0.0, 0.22],
      wrist: [0.0, 0.15, 0.0],
      curl: 0.25,
    },
  },
  food: {
    left: REST_POSE.left,
    right: {
      shoulder: [-0.44, -0.08, -0.12],
      elbow: [-1.65, 0.0, 0.25],
      wrist: [0.25, 0.0, 0.0],
      curl: 0.72,
    },
  },
  friend: {
    left: {
      shoulder: [-0.22, 0.12, 0.22],
      elbow: [-1.2, 0.0, -0.15],
      wrist: [0.0, 0.0, 0.0],
      curl: 0.65,
      indexExtended: true,
    },
    right: {
      shoulder: [-0.22, -0.12, -0.22],
      elbow: [-1.2, 0.0, 0.15],
      wrist: [0.0, 0.0, 0.0],
      curl: 0.65,
      indexExtended: true,
    },
  },
  name: {
    left: {
      shoulder: [-0.2, 0.1, 0.2],
      elbow: [-1.15, 0.0, -0.12],
      wrist: [0.0, 0.0, 0.0],
      curl: 0.75,
      indexExtended: true,
    },
    right: {
      shoulder: [-0.24, -0.1, -0.2],
      elbow: [-1.25, 0.0, 0.12],
      wrist: [0.0, 0.0, 0.0],
      curl: 0.75,
      indexExtended: true,
    },
  },
  stop: {
    left: {
      shoulder: [-0.18, 0.1, 0.25],
      elbow: [-1.1, 0.0, -0.1],
      wrist: [0.2, 0.0, 0.0],
      curl: 0.05,
    },
    right: {
      shoulder: [-0.3, -0.1, -0.25],
      elbow: [-1.35, 0.0, 0.18],
      wrist: [0.0, 0.0, 0.0],
      curl: 0.05,
    },
  },
};

function hashWordPose(word) {
  let hash = 0;
  for (let i = 0; i < word.length; i += 1) {
    hash = (hash * 31 + word.charCodeAt(i)) >>> 0;
  }
  const n1 = ((hash % 100) / 100) * 2 - 1;
  const n2 = (((hash >> 4) % 100) / 100) * 2 - 1;
  const twoHanded = hash % 3 === 0;

  return {
    left: twoHanded
      ? {
          shoulder: [-0.2 + n1 * 0.15, 0.1, 0.25 + n2 * 0.1],
          elbow: [-1.25 + n2 * 0.2, 0.0, -0.2],
          wrist: [0.15 * n1, 0.1, 0.1],
          curl: 0.15 + Math.abs(n2) * 0.4,
        }
      : REST_POSE.left,
    right: {
      shoulder: [-0.3 + n1 * 0.18, -0.1, -0.22 - Math.abs(n2) * 0.15],
      elbow: [-1.35 + n2 * 0.25, 0.05, 0.15],
      wrist: [0.2 * n2, -0.15 * n1, 0.1 * n1],
      curl: 0.1 + Math.abs(n1) * 0.55,
    },
  };
}

function getPoseForWord(word) {
  if (!word) return REST_POSE;
  const key = word.trim().toLowerCase();
  return WORD_POSES[key] || hashWordPose(key);
}

/**
 * Controls articulated arm, wrist, and finger movement for signed words.
 * Only arms/hands move—torso and head remain steady.
 */
export class HandSignController {
  constructor({ leftArm, rightArm, wordDuration = 1.25 }) {
    this.leftArm = leftArm;
    this.rightArm = rightArm;
    this.wordDuration = wordDuration;

    this.words = [];
    this.currentIndex = 0;
    this.elapsedInWord = 0;
    this.isPlaying = false;
    this.singleWord = "";
  }

  setWord(word) {
    this.singleWord = word || "";
    this.words = this.singleWord ? [this.singleWord] : [];
    this.currentIndex = 0;
    this.elapsedInWord = 0;
    this.isPlaying = Boolean(this.singleWord);
  }

  setSentence(sentence) {
    const tokens = (sentence || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    this.words = tokens;
    this.singleWord = "";
    this.currentIndex = 0;
    this.elapsedInWord = 0;
    this.isPlaying = tokens.length > 0;
  }

  stop() {
    this.isPlaying = false;
    this.words = [];
    this.singleWord = "";
    this.currentIndex = 0;
    this.elapsedInWord = 0;
  }

  getActiveWord() {
    if (!this.isPlaying || this.words.length === 0) return "";
    return this.words[this.currentIndex] || "";
  }

  _lerpArm(arm, target, alpha, timePhase) {
    if (!arm || !target) return;

    const microWave = this.isPlaying ? Math.sin(timePhase * 4.5) * 0.04 : 0;

    arm.shoulder.rotation.x = THREE.MathUtils.lerp(arm.shoulder.rotation.x, target.shoulder[0], alpha);
    arm.shoulder.rotation.y = THREE.MathUtils.lerp(arm.shoulder.rotation.y, target.shoulder[1], alpha);
    arm.shoulder.rotation.z = THREE.MathUtils.lerp(arm.shoulder.rotation.z, target.shoulder[2], alpha);

    arm.elbow.rotation.x = THREE.MathUtils.lerp(arm.elbow.rotation.x, target.elbow[0] + microWave, alpha);
    arm.elbow.rotation.y = THREE.MathUtils.lerp(arm.elbow.rotation.y, target.elbow[1], alpha);
    arm.elbow.rotation.z = THREE.MathUtils.lerp(arm.elbow.rotation.z, target.elbow[2], alpha);

    arm.wrist.rotation.x = THREE.MathUtils.lerp(arm.wrist.rotation.x, target.wrist[0], alpha);
    arm.wrist.rotation.y = THREE.MathUtils.lerp(arm.wrist.rotation.y, target.wrist[1], alpha);
    arm.wrist.rotation.z = THREE.MathUtils.lerp(arm.wrist.rotation.z, target.wrist[2] + microWave, alpha);

    // Finger articulation
    for (const [key, finger] of Object.entries(arm.fingers)) {
      const curl =
        target.indexExtended && key === "index" ? 0.05 : target.curl;
      const targetProximal = curl * 1.1;
      const targetDistal = curl * 0.9;
      finger.proximal.rotation.x = THREE.MathUtils.lerp(
        finger.proximal.rotation.x,
        targetProximal,
        alpha,
      );
      finger.distal.rotation.x = THREE.MathUtils.lerp(
        finger.distal.rotation.x,
        targetDistal,
        alpha,
      );
    }
  }

  update(delta) {
    if (this.isPlaying && this.words.length > 0) {
      this.elapsedInWord += delta;
      if (this.elapsedInWord >= this.wordDuration) {
        this.elapsedInWord = 0;
        this.currentIndex += 1;
        if (this.currentIndex >= this.words.length) {
          this.isPlaying = false;
          this.currentIndex = 0;
        }
      }
    }

    const activeWord = this.getActiveWord();
    const targetPose = getPoseForWord(activeWord);
    const alpha = Math.min(1, delta * 9.5);

    this._lerpArm(this.leftArm, targetPose.left, alpha, this.elapsedInWord);
    this._lerpArm(this.rightArm, targetPose.right, alpha, this.elapsedInWord);
  }
}
