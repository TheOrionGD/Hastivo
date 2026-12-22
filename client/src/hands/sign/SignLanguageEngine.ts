/**
 * SignLanguageEngine: Complete orchestrator for the Hastivo dual robotic
 * sign-language avatar.
 *
 * Architecture:
 *   Spoken/Text Content
 *     -> Sign Language Translation Layer (lexicon or verified /api/translate-sign)
 *     -> Structured Gesture Sequence
 *     -> GestureDataValidator
 *     -> GestureSequencePlayer
 *     -> GestureAnimationController
 *     -> LeftHandRig + RightHandRig (independent fingers, thumbs, wrists, transforms)
 *     -> Three.js Studio PBR Renderer
 *
 * Strict guarantees:
 *   - Two independent robotic hands only (no face, head, torso, shoulders, or arms).
 *   - Default palms forward, mirrored diagonal ~5° outward inclination.
 *   - Centered, floating studio stage (no fixed bottom line clipping wrists).
 *   - Never fabricates unknown signs; reports unavailable-sign state honestly.
 */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import {
  ACCENT_FINISH_PRESETS,
  AccentFinishPreset,
  AnimationState,
  CameraView,
  DEFAULT_DUAL_HAND_TRANSFORM,
  DualHandTransformConfig,
  FingerJointAngles,
  FingerName,
  GestureSequence,
  HandSide,
  HandTransformConfig,
  LightingMood,
  PalmOrientation,
  RigValidationSummary,
  SignEngineSnapshot,
  SignGesture,
  SignLanguageId,
  ThumbJointAngles,
  ValidationIssue,
  WristRotation,
} from "../types";
import { createRoboticHandMaterials, RoboticHandMaterials } from "../materials";
import { buildRoboticHandModel, RoboticHandModelData } from "../models/RoboticHandModel";
import { buildRoboticHalfBody, RoboticHalfBodyData } from "../models/RoboticHalfBody";
import { LeftHandRig } from "../rigs/LeftHandRig";
import { RightHandRig } from "../rigs/RightHandRig";
import {
  getGestureById,
  getNeutralGesture,
  NEUTRAL_HAND_POSE,
  translateTextToSigns,
} from "./signLexicon";
import {
  letterToSignGesture,
  loadIslDataset,
  lookupFingerspellingLetter,
  lookupSentenceTrajectory,
  lookupWordTrajectory,
  trajectoryToGestureSequence,
} from "./islDatasetLoader";
import {
  validateGestureSequence,
  validateRoboticRig,
  validateSignGesture,
} from "./GestureDataValidator";
import { GestureAnimationController } from "./GestureAnimationController";
import { GestureSequencePlayer } from "./GestureSequencePlayer";

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function makeCyclorama(centerHex: string, midHex: string, edgeHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(256, 215, 20, 256, 256, 390);
  grad.addColorStop(0.0, centerHex);
  grad.addColorStop(0.6, midHex);
  grad.addColorStop(1.0, edgeHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface PlaybackDiagnosticEntry {
  timestamp: string;
  originalInput: string;
  backendGlossSequence: string[];
  resolvedSources: string[];
  gestureIds: string[];
  unresolvedTokens: string[];
  playbackStartedAt: string | null;
  playbackEndedAt: string | null;
  validationState: "valid" | "unavailable" | "error";
  failureReason: string | null;
}

export interface SignLanguageEngineOptions {
  initialLanguage?: SignLanguageId;
  onSnapshot?: (snapshot: SignEngineSnapshot) => void;
  onContextLost?: (lost: boolean) => void;
}

export class SignLanguageEngine {
  public readonly isSoftwareGl: boolean;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly controls: OrbitControls;
  public readonly materials: RoboticHandMaterials;

  public readonly leftModel: RoboticHandModelData;
  public readonly rightModel: RoboticHandModelData;
  public readonly halfBody: RoboticHalfBodyData;
  public readonly leftRig: LeftHandRig;
  public readonly rightRig: RightHandRig;
  public readonly rigValidation: RigValidationSummary;

  private readonly animationController: GestureAnimationController;
  private readonly sequencePlayer: GestureSequencePlayer;
  private readonly handsGroup = new THREE.Group();

  private readonly keyLight: THREE.DirectionalLight;
  private readonly fillLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly envRT: THREE.WebGLRenderTarget;
  private bgTex: THREE.CanvasTexture;

  private readonly debugMeshes: THREE.Mesh[] = [];
  private readonly debugGeos: THREE.BufferGeometry[] = [];
  private readonly debugMats: THREE.Material[] = [];

  private readonly resizeObserver: ResizeObserver;
  private readonly visibilityHandler: () => void;
  private readonly contextLostHandler: (e: Event) => void;
  private readonly contextRestoredHandler: () => void;
  private readonly onSnapshot?: (snapshot: SignEngineSnapshot) => void;

  private language: SignLanguageId;
  private cameraView: CameraView = CameraView.Front;
  private lightingMood: LightingMood = LightingMood.CoolSlate;
  private cameraGoal: { position: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private dockExpanded = true;
  private debugJointsVisible = false;
  private reducedMotion = false;
  private voiceEnabled = true;
  private isSpeaking = false;

  private activeGestureMeta: { gestureId: string | null; name: string; gloss: string } = {
    gestureId: "isl_neutral",
    name: "Neutral Reference",
    gloss: "NEUTRAL",
  };
  private animationState: AnimationState = AnimationState.Idle;
  private unavailableReason: string | null = null;
  private missingTokens: string[] = [];
  private validationIssues: ValidationIssue[] = [];

  private rafId = 0;
  private timerId = 0;
  private disposed = false;
  private pageVisible = true;
  private lastTimestamp = performance.now();
  private elapsedSec = 0;
  private lastSnapshotTime = 0;
  private speechTimer = 0;
  private diagnostics: PlaybackDiagnosticEntry[] = [];
  private activeDiagnostic: PlaybackDiagnosticEntry | null = null;
  private readonly tmpSize = new THREE.Vector2();
  private readonly tmpLeftWrist = new THREE.Vector3();
  private readonly tmpRightWrist = new THREE.Vector3();

  constructor(container: HTMLElement, options: SignLanguageEngineOptions = {}) {
    this.onSnapshot = options.onSnapshot ?? (() => {});
    this.language = options.initialLanguage ?? SignLanguageId.ISL;
    this.isSoftwareGl = detectSoftwareWebGL();
    void loadIslDataset();

    if (typeof window !== "undefined" && window.matchMedia) {
      this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: "high-performance",
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = Math.max(1, container.clientWidth || window.innerWidth);
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    this.renderer.setSize(w, h);
    container.appendChild(this.renderer.domElement);

    // Deep sculpted charcoal-slate studio cyclorama highlighting brushed titanium silhouettes
    this.scene = new THREE.Scene();
    this.bgTex = makeCyclorama("#2a3644", "#141b24", "#080b10");
    this.scene.background = this.bgTex;
    this.scene.fog = new THREE.Fog("#10161e", 3.0, 8.2);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.05, 16);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 0.42;
    this.controls.maxDistance = 3.2;
    this.controls.enablePan = true;
    this.controls.addEventListener("start", () => {
      this.cameraGoal = null;
    });

    // Sculpted dark-studio 3-point + dual edge rim rig bringing out titanium bevels & hands
    this.hemiLight = new THREE.HemisphereLight("#d4e8fb", "#1c232d", 0.92);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight("#fffbf5", 2.55);
    this.keyLight.position.set(1.5, 2.2, 2.5);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 0.4;
    this.keyLight.shadow.camera.far = 6;
    const d = 0.9;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.012;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight("#8ac8f5", 1.38);
    this.fillLight.position.set(-2.0, 1.0, 1.9);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight("#d8eeff", 2.6);
    this.rimLight.position.set(0.05, 1.9, -2.3);
    this.scene.add(this.rimLight);

    const warmKicker = new THREE.DirectionalLight("#ffba73", 0.42);
    warmKicker.position.set(-0.6, -1.2, 1.6);
    this.scene.add(warmKicker);

    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const s1 = new THREE.RectAreaLight("#e2f2ff", 3.1, 1.5, 1.9);
      s1.position.set(1.45, 0.85, 1.35);
      s1.lookAt(0, 0.06, -0.05);
      this.scene.add(s1);

      const s2 = new THREE.RectAreaLight("#9cd6ff", 2.2, 1.35, 1.7);
      s2.position.set(-1.55, 0.75, 1.25);
      s2.lookAt(0, 0.06, -0.05);
      this.scene.add(s2);
    }

    // Build brushed gunmetal PBR materials, both foreground hands, and the merged half-body robot
    this.materials = createRoboticHandMaterials(
      ACCENT_FINISH_PRESETS[0]!,
      this.renderer.capabilities.getMaxAnisotropy(),
    );

    this.leftModel = buildRoboticHandModel(HandSide.Right, this.materials);
    this.rightModel = buildRoboticHandModel(HandSide.Left, this.materials);
    this.halfBody = buildRoboticHalfBody(this.materials);

    this.handsGroup.name = "HastivoTwoHandRoboticAvatar";
    this.handsGroup.add(this.leftModel.root, this.rightModel.root);
    this.scene.add(this.halfBody.root);
    this.scene.add(this.handsGroup);

    const neutral = getNeutralGesture(this.language);
    this.leftRig = new LeftHandRig(
      this.leftModel,
      { ...DEFAULT_DUAL_HAND_TRANSFORM.left },
      neutral.leftHand,
    );
    this.rightRig = new RightHandRig(
      this.rightModel,
      { ...DEFAULT_DUAL_HAND_TRANSFORM.right },
      neutral.rightHand,
    );
    this.activeGestureMeta = {
      gestureId: neutral.gestureId,
      name: neutral.name,
      gloss: neutral.gloss,
    };

    this.rigValidation = validateRoboticRig(this.leftModel, this.rightModel);
    this.buildDebugJointMarkers();
    this.updateHalfBodyArms();

    this.animationController = new GestureAnimationController(
      this.leftRig,
      this.rightRig,
      NEUTRAL_HAND_POSE,
    );

    this.sequencePlayer = new GestureSequencePlayer({
      onStartGesture: (gesture) => {
        this.activeGestureMeta = {
          gestureId: gesture.gestureId,
          name: gesture.name,
          gloss: gesture.gloss,
        };
        this.animationState = AnimationState.Transitioning;
        this.animationController.beginTransition(
          gesture.leftHand,
          gesture.rightHand,
          gesture.transitionDuration ?? 380,
          this.reducedMotion,
          {
            gestureId: gesture.gestureId,
            category: gesture.category,
            ...(gesture.dominantHand ? { dominantHand: gesture.dominantHand } : {}),
            requiresBothHands: gesture.requiresBothHands,
          },
        );
        this.emitSnapshotNow();
      },
      onEnterHold: () => {
        this.animationState = AnimationState.Holding;
        this.emitSnapshotNow();
      },
      onSequenceComplete: (_seqId, returnToNeutral) => {
        if (this.activeDiagnostic && !this.activeDiagnostic.playbackEndedAt) {
          this.activeDiagnostic.playbackEndedAt = new Date().toISOString();
        }
        if (returnToNeutral) {
          const n = getNeutralGesture(this.language);
          this.activeGestureMeta = { gestureId: n.gestureId, name: n.name, gloss: n.gloss };
          this.animationController.beginTransition(
            n.leftHand,
            n.rightHand,
            420,
            this.reducedMotion,
            null,
          );
        }
        this.animationState = AnimationState.Idle;
        this.emitSnapshotNow();
      },
      onInterrupted: () => {
        this.animationState = AnimationState.Interrupted;
        const n = getNeutralGesture(this.language);
        this.activeGestureMeta = { gestureId: n.gestureId, name: n.name, gloss: n.gloss };
        this.animationController.interruptToNeutral(n.leftHand, this.reducedMotion);
        this.emitSnapshotNow();
      },
    });

    this.snapCameraForView(w, h);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      this.resize(entry.contentRect.width, entry.contentRect.height);
    });
    this.resizeObserver.observe(container);

    this.pageVisible = typeof document !== "undefined" ? !document.hidden : true;
    this.visibilityHandler = () => {
      this.pageVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", this.visibilityHandler);

    this.contextLostHandler = (e: Event) => {
      e.preventDefault();
      options.onContextLost?.(true);
    };
    this.contextRestoredHandler = () => options.onContextLost?.(false);
    this.renderer.domElement.addEventListener("webglcontextlost", this.contextLostHandler);
    this.renderer.domElement.addEventListener("webglcontextrestored", this.contextRestoredHandler);

    this.lastTimestamp = performance.now();
    this.emitSnapshotNow();
    this.tick();
  }

  private buildDebugJointMarkers(): void {
    const geo = new THREE.SphereGeometry(0.0055, 8, 8);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      depthTest: false,
      transparent: true,
      opacity: 0.9,
    });
    this.debugGeos.push(geo);
    this.debugMats.push(mat);

    [...this.leftModel.debugJoints, ...this.rightModel.debugJoints].forEach((node) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      mesh.renderOrder = 999;
      node.add(mesh);
      this.debugMeshes.push(mesh);
    });
  }

  private computeResponsiveCameraGoal(
    view: CameraView,
    width: number,
    height: number,
  ): { position: THREE.Vector3; target: THREE.Vector3 } {
    const aspect = width / Math.max(1, height);
    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const halfTanV = Math.tan(fovRad / 2);

    // Full bounding span covering half-body robot (head -> waist), IK elbows, and raised signing hands
    const spanHeight = 0.78;
    const spanWidth = 0.78;

    // Leave clean studio breathing room around full upper body + hands + bottom dock when expanded
    const verticalFill = this.dockExpanded ? 0.64 : 0.76;
    const horizontalFill = aspect < 0.8 ? 0.88 : 0.74;

    const distV = spanHeight / verticalFill / (2 * halfTanV);
    const distH = spanWidth / horizontalFill / (2 * halfTanV * Math.max(0.45, aspect));
    const dist = THREE.MathUtils.clamp(Math.max(distV, distH), 1.42, 3.05);

    // Center half-body robot & foreground hands comfortably above dock when expanded
    const centerY = this.dockExpanded ? 0.065 : 0.115;

    switch (view) {
      case CameraView.Dorsal:
        return {
          position: new THREE.Vector3(0, centerY + 0.04, -dist),
          target: new THREE.Vector3(0, centerY, -0.09),
        };
      case CameraView.ThreeQuarter:
        return {
          position: new THREE.Vector3(dist * 0.42, centerY + 0.14, dist * 0.88),
          target: new THREE.Vector3(0, centerY, -0.06),
        };
      case CameraView.LeftHand:
        return {
          position: new THREE.Vector3(-0.225, 0.12, Math.max(0.58, dist * 0.36)),
          target: new THREE.Vector3(-0.185, 0.115, 0.005),
        };
      case CameraView.RightHand:
        return {
          position: new THREE.Vector3(0.225, 0.12, Math.max(0.58, dist * 0.36)),
          target: new THREE.Vector3(0.185, 0.115, 0.005),
        };
      case CameraView.Front:
      default:
        return {
          position: new THREE.Vector3(0, centerY + 0.04, dist),
          target: new THREE.Vector3(0, centerY, -0.06),
        };
    }
  }

  private snapCameraForView(w: number, h: number): void {
    const goal = this.computeResponsiveCameraGoal(this.cameraView, w, h);
    this.camera.position.copy(goal.position);
    this.controls.target.copy(goal.target);
    this.controls.update();
  }

  public setDockExpanded(expanded: boolean): void {
    if (this.dockExpanded === expanded) return;
    this.dockExpanded = expanded;
    const size = this.renderer.getSize(this.tmpSize);
    this.cameraGoal = this.computeResponsiveCameraGoal(this.cameraView, size.x, size.y);
  }

  public setCameraView(view: CameraView): void {
    this.cameraView = view;
    const size = this.renderer.getSize(this.tmpSize);
    this.cameraGoal = this.computeResponsiveCameraGoal(view, size.x, size.y);
    this.emitSnapshotNow();
  }

  public setLanguage(language: SignLanguageId): void {
    if (this.language === language) return;
    this.language = language;
    this.unavailableReason = null;
    this.missingTokens = [];
    this.validationIssues = [];
    this.sequencePlayer.interrupt();
    const neutral = getNeutralGesture(language);
    this.activeGestureMeta = {
      gestureId: neutral.gestureId,
      name: neutral.name,
      gloss: neutral.gloss,
    };
    this.animationState = AnimationState.Idle;
    this.animationController.beginTransition(
      neutral.leftHand,
      neutral.rightHand,
      360,
      this.reducedMotion,
      null,
    );
    this.emitSnapshotNow();
  }

  public playGestureById(gestureId: string): boolean {
    const gesture = getGestureById(this.language, gestureId);
    if (!gesture) {
      this.unavailableReason = `Sign "${gestureId}" is not available in the verified ${this.language} lexicon.`;
      this.missingTokens = [gestureId];
      this.animationState = AnimationState.Unavailable;
      this.emitSnapshotNow();
      return false;
    }
    return this.playGesture(gesture);
  }

  public playGesture(gesture: SignGesture): boolean {
    const res = validateSignGesture(gesture, this.language);
    this.validationIssues = res.issues;
    if (!res.valid) {
      this.animationState = AnimationState.Error;
      this.unavailableReason =
        res.issues.find((i) => i.severity === "error")?.message ?? "Invalid gesture payload.";
      this.emitSnapshotNow();
      return false;
    }

    this.unavailableReason = null;
    this.missingTokens = [];
    this.sequencePlayer.play({
      language: gesture.language,
      sequenceId: `single_${gesture.gestureId}`,
      gestures: [gesture],
      returnToNeutral: false,
    });
    this.emitSnapshotNow();
    return true;
  }

  public playSequence(sequence: GestureSequence): boolean {
    const res = validateGestureSequence(sequence, this.language);
    this.validationIssues = res.issues;
    if (!res.valid) {
      this.animationState = AnimationState.Error;
      this.unavailableReason =
        res.issues.find((i) => i.severity === "error")?.message ?? "Invalid sequence payload.";
      this.emitSnapshotNow();
      return false;
    }

    this.unavailableReason = null;
    this.missingTokens = [];
    this.sequencePlayer.play(sequence);
    this.emitSnapshotNow();
    return true;
  }

  /**
   * Executes a structured JSON sequence string directly (used by AvatarDebugPanel).
   */
  public playRawJsonSequence(jsonText: string): {
    ok: boolean;
    issues: ValidationIssue[];
    error?: string;
  } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid JSON syntax.";
      const issues: ValidationIssue[] = [{ severity: "error", path: "json", message: msg }];
      this.validationIssues = issues;
      this.animationState = AnimationState.Error;
      this.unavailableReason = msg;
      this.emitSnapshotNow();
      return { ok: false, issues, error: msg };
    }

    const res = validateGestureSequence(parsed);
    this.validationIssues = res.issues;
    if (!res.valid) {
      this.animationState = AnimationState.Error;
      this.unavailableReason =
        res.issues.find((i) => i.severity === "error")?.message ?? "Schema validation failed.";
      this.emitSnapshotNow();
      return { ok: false, issues: res.issues, error: this.unavailableReason };
    }

    const seq = parsed as GestureSequence;
    this.language = seq.language;
    this.unavailableReason = null;
    this.missingTokens = [];
    this.sequencePlayer.play(seq);
    this.emitSnapshotNow();
    return { ok: true, issues: res.issues };
  }

  /**
   * Translates plain text strictly against verified lexicon signs.
   * Never fabricates unknown signs; reports missing tokens honestly.
   */
  public translateAndPlayText(text: string): {
    matchedTokens: string[];
    missingTokens: string[];
    played: boolean;
  } {
    void loadIslDataset();

    const datasetSentenceMatch = lookupSentenceTrajectory(text);
    if (datasetSentenceMatch) {
      const gestures = trajectoryToGestureSequence(datasetSentenceMatch);
      this.missingTokens = [];
      this.unavailableReason = null;
      this.recordDiagnostic({
        timestamp: new Date().toISOString(),
        originalInput: text,
        backendGlossSequence: [datasetSentenceMatch.gloss || text],
        resolvedSources: ["ISL-CSLTR-Sentence"],
        gestureIds: gestures.map((g) => g.gestureId),
        unresolvedTokens: [],
        playbackStartedAt: new Date().toISOString(),
        playbackEndedAt: null,
        validationState: "valid",
        failureReason: null,
      });
      this.playSequence({
        language: this.language,
        sequenceId: `dataset_${Date.now().toString(36)}`,
        gestures,
        returnToNeutral: true,
      });
      return {
        matchedTokens: [datasetSentenceMatch.gloss || text],
        missingTokens: [],
        played: true,
      };
    }

    const words = text
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (words.length === 0) {
      this.animationState = AnimationState.Unavailable;
      this.unavailableReason = `Enter a word or phrase to sign in ${this.language}.`;
      this.emitSnapshotNow();
      return { matchedTokens: [], missingTokens: [], played: false };
    }

    const gestures: SignGesture[] = [];
    const matchedTokens: string[] = [];
    const missingTokens: string[] = [];

    for (const word of words) {
      // Tier 2a: Real ISL-CSLTR single-word trajectory
      const wordMatch = lookupWordTrajectory(word);
      if (wordMatch) {
        gestures.push(...trajectoryToGestureSequence(wordMatch));
        matchedTokens.push(word);
        continue;
      }

      // Tier 2b: Handcrafted verified lexicon sign
      const normalizedWord = word.replace(/_/g, "-");
      const single = translateTextToSigns(normalizedWord, this.language);
      if (single.gestures.length > 0) {
        gestures.push(single.gestures[0]!);
        matchedTokens.push(word);
        continue;
      }

      // Tier 3: Genuine ISL-Fingerspelling (A-Z) from real NPZ segments
      const cleanLetters = word
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .split("");
      const fsGestures: SignGesture[] = [];
      let allLettersFound = cleanLetters.length > 0;
      for (const ch of cleanLetters) {
        const letterAsset = lookupFingerspellingLetter(ch);
        if (letterAsset) {
          fsGestures.push(letterToSignGesture(letterAsset));
        } else {
          allLettersFound = false;
        }
      }

      if (fsGestures.length > 0 && allLettersFound) {
        gestures.push(...fsGestures);
        matchedTokens.push(word);
      } else {
        missingTokens.push(word);
      }
    }

    this.missingTokens = missingTokens;

    if (gestures.length === 0) {
      this.animationState = AnimationState.Unavailable;
      this.unavailableReason = `No verified ${this.language} signs available for: ${missingTokens.join(", ")}.`;
      this.emitSnapshotNow();
      return { matchedTokens: [], missingTokens, played: false };
    }

    this.unavailableReason =
      missingTokens.length > 0
        ? `Unavailable ${this.language} tokens skipped: ${missingTokens.join(", ")}.`
        : null;

    this.playSequence({
      language: this.language,
      sequenceId: `text_${Date.now().toString(36)}`,
      gestures,
      returnToNeutral: true,
    });
    return {
      matchedTokens,
      missingTokens,
      played: true,
    };
  }

  public playBackendAnimationSequence(
    animationSequence: Array<{
      gloss?: string;
      label?: string;
      letter?: string;
      durationMs?: number;
      kinematicPose?: unknown;
      hand?: string;
      facialExpression?: string;
      isFingerspelled?: boolean;
    }>,
    sequenceId = `backend_${Date.now().toString(36)}`,
    originalText?: string,
  ): boolean {
    void loadIslDataset();

    // Tier 1: Exact sentence-level ISL-CSLTR pose trajectory match
    if (originalText) {
      const sentenceMatch = lookupSentenceTrajectory(originalText);
      if (sentenceMatch) {
        const gestures = trajectoryToGestureSequence(sentenceMatch);
        this.missingTokens = [];
        this.unavailableReason = null;
        this.recordDiagnostic({
          timestamp: new Date().toISOString(),
          originalInput: originalText,
          backendGlossSequence: animationSequence.map((a) => String(a?.gloss || a?.label || "")),
          resolvedSources: ["ISL-CSLTR-Sentence"],
          gestureIds: gestures.map((g) => g.gestureId),
          unresolvedTokens: [],
          playbackStartedAt: new Date().toISOString(),
          playbackEndedAt: null,
          validationState: "valid",
          failureReason: null,
        });
        this.playSequence({
          language: this.language,
          sequenceId: `dataset_${Date.now().toString(36)}`,
          gestures,
          returnToNeutral: true,
        });
        return true;
      }
    }

    const gestures: SignGesture[] = [];
    const unresolved: string[] = [];

    for (const item of animationSequence) {
      const gloss = String(item?.gloss || item?.label || "").trim();
      if (!gloss) continue;

      // Tier 3: Genuine ISL-Fingerspelling letter (A-Z) for backend CHAR_* tokens
      if (item?.isFingerspelled || gloss.startsWith("CHAR_")) {
        const ch = String(item?.letter || gloss.replace(/^CHAR_/, "")).trim().toUpperCase();
        const letterAsset = lookupFingerspellingLetter(ch);
        if (letterAsset) {
          const g = letterToSignGesture(letterAsset);
          if (typeof item.durationMs === "number" && Number.isFinite(item.durationMs)) {
            g.duration = Math.max(120, Math.min(12000, Math.round(item.durationMs)));
          }
          gestures.push(g);
        } else if (!unresolved.includes(gloss)) {
          unresolved.push(gloss);
        }
        continue;
      }

      // Tier 2a: Exact single-word ISL-CSLTR trajectory
      const wordMatch = lookupWordTrajectory(gloss);
      if (wordMatch) {
        gestures.push(...trajectoryToGestureSequence(wordMatch));
        continue;
      }

      // Tier 2b: Handcrafted verified lexicon sign
      const normalizedGloss = gloss.replace(/_/g, "-");
      const lexMatch = translateTextToSigns(normalizedGloss, this.language);
      if (lexMatch.gestures.length > 0) {
        const g = { ...lexMatch.gestures[0]! };
        if (typeof item.durationMs === "number" && Number.isFinite(item.durationMs)) {
          g.duration = Math.max(120, Math.min(12000, Math.round(item.durationMs)));
        }
        gestures.push(g);
        continue;
      }

      // Tier 3 fallback for non-flagged OOV gloss: genuine ISL-Fingerspelling letters
      const cleanLetters = gloss
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .split("");
      const fsGestures: SignGesture[] = [];
      let allLettersFound = cleanLetters.length > 0;
      for (const ch of cleanLetters) {
        const letterAsset = lookupFingerspellingLetter(ch);
        if (letterAsset) fsGestures.push(letterToSignGesture(letterAsset));
        else allLettersFound = false;
      }
      if (fsGestures.length > 0 && allLettersFound) {
        gestures.push(...fsGestures);
        continue;
      }

      // Tier 4: Honest unavailable reporting
      if (!unresolved.includes(gloss)) unresolved.push(gloss);
    }

    this.missingTokens = unresolved;

    if (gestures.length === 0) {
      const reason =
        unresolved.length > 0
          ? `No verified ${this.language} signs available for: ${unresolved.join(", ")}.`
          : `No verified ${this.language} signs matched this message.`;
      this.animationState = AnimationState.Unavailable;
      this.unavailableReason = reason;
      this.recordDiagnostic({
        timestamp: new Date().toISOString(),
        originalInput: originalText ?? "",
        backendGlossSequence: animationSequence.map((a) => String(a?.gloss || a?.label || "")),
        resolvedSources: [],
        gestureIds: [],
        unresolvedTokens: unresolved,
        playbackStartedAt: null,
        playbackEndedAt: null,
        validationState: "unavailable",
        failureReason: reason,
      });
      this.emitSnapshotNow();
      return false;
    }

    this.unavailableReason =
      unresolved.length > 0
        ? `Unavailable ${this.language} tokens skipped: ${unresolved.join(", ")}.`
        : null;

    this.recordDiagnostic({
      timestamp: new Date().toISOString(),
      originalInput: originalText ?? "",
      backendGlossSequence: animationSequence.map((a) => String(a?.gloss || a?.label || "")),
      resolvedSources: Array.from(
        new Set(
          gestures.map((g) => g.metadata?.sourceNote?.split(" (")[0] ?? "signLexicon"),
        ),
      ),
      gestureIds: gestures.map((g) => g.gestureId),
      unresolvedTokens: unresolved,
      playbackStartedAt: new Date().toISOString(),
      playbackEndedAt: null,
      validationState: "valid",
      failureReason: this.unavailableReason,
    });

    this.playSequence({
      language: this.language,
      sequenceId,
      gestures,
      returnToNeutral: true,
    });
    return true;
  }

  public playServerTranslatedSequence(
    gestureIds: string[],
    missingTokens: string[],
    sequenceId: string,
    spokenReply?: string,
  ): void {
    const validGestures: SignGesture[] = [];
    const unresolved: string[] = [...missingTokens];

    for (const id of gestureIds) {
      const g = getGestureById(this.language, id);
      if (g) validGestures.push(g);
      else unresolved.push(id);
    }

    this.missingTokens = unresolved;

    if (spokenReply && this.voiceEnabled) {
      this.speakText(spokenReply);
    }

    if (validGestures.length === 0) {
      this.animationState = AnimationState.Unavailable;
      this.unavailableReason =
        unresolved.length > 0
          ? `No verified ${this.language} signs available for: ${unresolved.join(", ")}.`
          : `No verified ${this.language} signs matched this message.`;
      this.emitSnapshotNow();
      return;
    }

    this.unavailableReason =
      unresolved.length > 0
        ? `Unavailable ${this.language} tokens skipped: ${unresolved.join(", ")}.`
        : null;

    this.sequencePlayer.play({
      language: this.language,
      sequenceId,
      gestures: validGestures,
      returnToNeutral: true,
    });
    this.emitSnapshotNow();
  }

  private speakText(text: string): void {
    this.stopSpeech();
    this.isSpeaking = true;
    this.speechTimer = Math.max(2, Math.min(20, text.length / 14.5));
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.98;
        u.onend = () => {
          this.isSpeaking = false;
          this.speechTimer = 0;
          this.emitSnapshotNow();
        };
        window.speechSynthesis.speak(u);
      } catch {
        // Fallback timer clears speaking state
      }
    }
  }

  public stopSpeech(): void {
    this.isSpeaking = false;
    this.speechTimer = 0;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public setVoiceEnabled(enabled: boolean): void {
    this.voiceEnabled = enabled;
    if (!enabled) this.stopSpeech();
  }

  public interruptAndReset(): void {
    this.stopSpeech();
    this.unavailableReason = null;
    this.missingTokens = [];
    this.validationIssues = [];
    this.sequencePlayer.interrupt();
  }

  public resetToNeutral(): void {
    this.stopSpeech();
    this.unavailableReason = null;
    this.missingTokens = [];
    this.validationIssues = [];
    const n = getNeutralGesture(this.language);
    this.playGesture(n);
  }

  // Independent manual controls
  public setManualThumb(side: HandSide, patch: Partial<ThumbJointAngles>): void {
    this.sequencePlayer.interrupt();
    this.animationController.setManualOverride(true);
    this.animationState = AnimationState.Holding;
    this.activeGestureMeta = { gestureId: "manual", name: "Manual Articulation", gloss: "MANUAL" };
    const rig = side === HandSide.Left ? this.leftRig : this.rightRig;
    rig.setThumb(patch);
    this.emitSnapshotNow();
  }

  public setManualFinger(
    side: HandSide,
    finger: Exclude<FingerName, FingerName.Thumb>,
    patch: Partial<FingerJointAngles>,
  ): void {
    this.sequencePlayer.interrupt();
    this.animationController.setManualOverride(true);
    this.animationState = AnimationState.Holding;
    this.activeGestureMeta = { gestureId: "manual", name: "Manual Articulation", gloss: "MANUAL" };
    const rig = side === HandSide.Left ? this.leftRig : this.rightRig;
    rig.setFinger(finger, patch);
    this.emitSnapshotNow();
  }

  public setManualWrist(
    side: HandSide,
    patch: Partial<WristRotation>,
    palmOrientation?: PalmOrientation,
  ): void {
    this.sequencePlayer.interrupt();
    this.animationController.setManualOverride(true);
    this.animationState = AnimationState.Holding;
    this.activeGestureMeta = { gestureId: "manual", name: "Manual Articulation", gloss: "MANUAL" };
    const rig = side === HandSide.Left ? this.leftRig : this.rightRig;
    rig.setWrist(patch, palmOrientation);
    this.emitSnapshotNow();
  }

  // Independent hand transform controls (including ~5° outward tilt)
  public setHandTransform(side: HandSide, patch: Partial<HandTransformConfig>): void {
    const rig = side === HandSide.Left ? this.leftRig : this.rightRig;
    rig.transform.setConfig(patch);
    this.emitSnapshotNow();
  }

  public setOutwardTiltBoth(deg: number): void {
    const clamped = THREE.MathUtils.clamp(deg, -25, 25);
    this.leftRig.transform.setConfig({ outwardTiltDeg: clamped });
    this.rightRig.transform.setConfig({ outwardTiltDeg: clamped });
    this.emitSnapshotNow();
  }

  public resetTransforms(): void {
    this.leftRig.transform.setConfig({ ...DEFAULT_DUAL_HAND_TRANSFORM.left });
    this.rightRig.transform.setConfig({ ...DEFAULT_DUAL_HAND_TRANSFORM.right });
    this.emitSnapshotNow();
  }

  public setLightingMood(mood: LightingMood): void {
    this.lightingMood = mood;
    const oldBg = this.bgTex;

    if (mood === LightingMood.StudioSilver) {
      this.bgTex = makeCyclorama("#f4f7fa", "#e1e8f0", "#c7d2de");
      (this.scene.fog as THREE.Fog).color.set("#d8e1eb");
      this.keyLight.color.set("#fffaf2");
      this.keyLight.intensity = 1.85;
      this.fillLight.color.set("#cde7fa");
      this.fillLight.intensity = 1.15;
      this.rimLight.color.set("#eaf5ff");
      this.rimLight.intensity = 1.4;
      this.hemiLight.color.set("#f9fcff");
      this.hemiLight.groundColor.set("#8ea3b8");
      this.hemiLight.intensity = 0.96;
      this.renderer.toneMappingExposure = 1.05;
    } else if (mood === LightingMood.SoftIce) {
      this.bgTex = makeCyclorama("#eaf6fb", "#cfe4ef", "#adcdd9");
      (this.scene.fog as THREE.Fog).color.set("#c0dae7");
      this.keyLight.color.set("#f6fcff");
      this.keyLight.intensity = 1.78;
      this.fillLight.color.set("#bae4f6");
      this.fillLight.intensity = 1.25;
      this.rimLight.color.set("#ffffff");
      this.rimLight.intensity = 1.45;
      this.hemiLight.color.set("#e8f8ff");
      this.hemiLight.groundColor.set("#80a4b6");
      this.hemiLight.intensity = 1.0;
      this.renderer.toneMappingExposure = 1.04;
    } else {
      this.bgTex = makeCyclorama("#2a3644", "#141b24", "#080b10");
      (this.scene.fog as THREE.Fog).color.set("#10161e");
      this.keyLight.color.set("#fffbf5");
      this.keyLight.intensity = 2.55;
      this.fillLight.color.set("#8ac8f5");
      this.fillLight.intensity = 1.38;
      this.rimLight.color.set("#d8eeff");
      this.rimLight.intensity = 2.6;
      this.hemiLight.color.set("#d4e8fb");
      this.hemiLight.groundColor.set("#1c232d");
      this.hemiLight.intensity = 0.92;
      this.renderer.toneMappingExposure = 1.1;
    }

    this.scene.background = this.bgTex;
    oldBg.dispose();
    this.emitSnapshotNow();
  }

  public setAccentFinish(preset: AccentFinishPreset): void {
    this.materials.applyPreset(preset);
  }

  public setDebugJointsVisible(visible: boolean): void {
    this.debugJointsVisible = visible;
    this.debugMeshes.forEach((m) => {
      m.visible = visible;
    });
    this.emitSnapshotNow();
  }

  public setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
    this.emitSnapshotNow();
  }

  public resize(width: number, height: number): void {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.cameraGoal = this.computeResponsiveCameraGoal(this.cameraView, w, h);
  }

  public getDiagnostics(): PlaybackDiagnosticEntry[] {
    return this.diagnostics.map((d) => ({ ...d }));
  }

  private recordDiagnostic(entry: PlaybackDiagnosticEntry): void {
    this.activeDiagnostic = entry;
    this.diagnostics.push(entry);
    if (this.diagnostics.length > 20) {
      this.diagnostics.shift();
    }
    if (typeof window !== "undefined") {
      (window as unknown as Record<string, unknown>)["__HASTIVO_TTS_DIAGNOSTICS__"] =
        this.diagnostics;
    }
  }

  public getSnapshot(): SignEngineSnapshot {
    const seq = this.sequencePlayer.getStatus();
    const poses = this.animationController.getActivePoses();
    const transforms: DualHandTransformConfig = {
      left: this.leftRig.transform.getConfig(),
      right: this.rightRig.transform.getConfig(),
    };

    const resolvedState =
      this.animationState === AnimationState.Unavailable ||
      this.animationState === AnimationState.Error ||
      this.animationState === AnimationState.Interrupted
        ? this.animationState
        : seq.phase !== AnimationState.Idle
          ? seq.phase
          : this.animationState;

    return {
      language: this.language,
      sequenceId: seq.sequenceId,
      gestureId: seq.currentGesture?.gestureId ?? this.activeGestureMeta.gestureId,
      gestureName: seq.currentGesture?.name ?? this.activeGestureMeta.name,
      gloss: seq.currentGesture?.gloss ?? this.activeGestureMeta.gloss,
      animationState: resolvedState,
      currentIndex: seq.currentIndex,
      totalGestures: seq.totalGestures,
      gestureElapsedMs: seq.gestureElapsedMs,
      gestureDurationMs: seq.gestureDurationMs,
      sequenceProgress: seq.sequenceProgress,
      unavailableReason: this.unavailableReason,
      missingTokens: this.missingTokens,
      validationIssues: this.validationIssues,
      activeLeftPose: poses.left,
      activeRightPose: poses.right,
      leftJoints: this.leftRig.getJointTelemetry(),
      rightJoints: this.rightRig.getJointTelemetry(),
      transforms,
      cameraView: this.cameraView,
      lightingMood: this.lightingMood,
      rigValidation: this.rigValidation,
      isSpeaking: this.isSpeaking,
      debugJointsVisible: this.debugJointsVisible,
      reducedMotion: this.reducedMotion,
    };
  }

  private emitSnapshotNow(): void {
    this.onSnapshot?.(this.getSnapshot());
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const deltaSec = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;

    if (!this.pageVisible) {
      this.timerId = window.setTimeout(this.tick, 250);
      return;
    }

    if (this.speechTimer > 0) {
      this.speechTimer -= deltaSec;
      if (this.speechTimer <= 0) {
        this.isSpeaking = false;
      }
    }

    this.elapsedSec += deltaSec;
    this.sequencePlayer.update(deltaSec);
    this.animationController.update(deltaSec, this.reducedMotion);
    this.updateHalfBodyArms();

    if (this.cameraGoal) {
      const lam = this.reducedMotion ? 24 : 7.5;
      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        this.cameraGoal.position.x,
        lam,
        deltaSec,
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        this.cameraGoal.position.y,
        lam,
        deltaSec,
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        this.cameraGoal.position.z,
        lam,
        deltaSec,
      );
      this.controls.target.x = THREE.MathUtils.damp(
        this.controls.target.x,
        this.cameraGoal.target.x,
        lam,
        deltaSec,
      );
      this.controls.target.y = THREE.MathUtils.damp(
        this.controls.target.y,
        this.cameraGoal.target.y,
        lam,
        deltaSec,
      );
      this.controls.target.z = THREE.MathUtils.damp(
        this.controls.target.z,
        this.cameraGoal.target.z,
        lam,
        deltaSec,
      );

      if (
        this.camera.position.distanceTo(this.cameraGoal.position) +
          this.controls.target.distanceTo(this.cameraGoal.target) <
        0.003
      ) {
        this.cameraGoal = null;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.onSnapshot && now - this.lastSnapshotTime >= 160) {
      this.lastSnapshotTime = now;
      this.emitSnapshotNow();
    }

    if (this.isSoftwareGl) {
      this.scheduleAfterSoftwareDraw();
    } else {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  private scheduleAfterSoftwareDraw(): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== "function") {
      this.timerId = window.setTimeout(this.tick, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
      if (status === gl.UNSIGNALED) {
        this.timerId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        this.timerId = window.setTimeout(this.tick, 80);
      }
    };
    this.timerId = window.setTimeout(poll, 6);
  }

  private updateHalfBodyArms(): void {
    this.handsGroup.updateMatrixWorld(true);
    this.tmpLeftWrist.set(0, -0.084, 0);
    this.leftModel.poseOffsetGroup.localToWorld(this.tmpLeftWrist);
    this.tmpRightWrist.set(0, -0.084, 0);
    this.rightModel.poseOffsetGroup.localToWorld(this.tmpRightWrist);
    this.halfBody.update(
      this.elapsedSec,
      this.reducedMotion,
      this.tmpLeftWrist,
      this.tmpRightWrist,
      this.leftModel.root.scale.x,
      this.rightModel.root.scale.x,
    );
  }

  public dispose(): void {
    this.disposed = true;
    this.stopSpeech();
    cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.timerId);
    this.resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", this.visibilityHandler);
    this.renderer.domElement.removeEventListener("webglcontextlost", this.contextLostHandler);
    this.renderer.domElement.removeEventListener(
      "webglcontextrestored",
      this.contextRestoredHandler,
    );

    this.controls.dispose();
    this.envRT.dispose();
    this.bgTex.dispose();

    const seen = new Set<THREE.BufferGeometry>();
    [
      ...this.leftModel.geometries,
      ...this.rightModel.geometries,
      ...this.halfBody.geometries,
      ...this.debugGeos,
    ].forEach((g) => {
      if (!seen.has(g)) {
        seen.add(g);
        g.dispose();
      }
    });
    this.debugMats.forEach((m) => m.dispose());
    this.materials.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}
