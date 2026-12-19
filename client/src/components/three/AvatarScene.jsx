import { Suspense, useLayoutEffect, useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import avatarAsset from "@/assets/hastivo-avatar.glb.asset.json";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import {
  AIM_JOINTS,
  FINGER_JOINTS,
  OFFSET_JOINTS,
  REST,
  sampleAvatarGesture,
  sampleTokenSignPose,
} from "@/animations/avatarGestures";

const CANONICAL_JOINT_ALIASES = {
  leftarm: "LeftArm",
  leftupperarm: "LeftArm",
  rightarm: "RightArm",
  rightupperarm: "RightArm",
  leftforearm: "LeftForeArm",
  leftlowerarm: "LeftForeArm",
  rightforearm: "RightForeArm",
  rightlowerarm: "RightForeArm",
  lefthand: "LeftHand",
  righthand: "RightHand",
  leftshoulder: "LeftShoulder",
  rightshoulder: "RightShoulder",
  neck: "Neck",
  spine: "Spine",
  spine1: "Spine1",
  spine2: "Spine2",
  chest: "Spine2",
  head: "Head",
};

// Dynamically register all 30 canonical finger bone aliases
for (const jointName of FINGER_JOINTS) {
  CANONICAL_JOINT_ALIASES[jointName.toLowerCase()] = jointName;
}

function resolveCanonicalJointName(boneName) {
  if (!boneName) return null;
  const cleaned = boneName
    .replace(/^mixamorig\d*[:_]?/i, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();
  return CANONICAL_JOINT_ALIASES[cleaned] || null;
}
export const AVATAR_MODELS = {
  "x-bot": {
    id: "x-bot",
    name: "X-Bot (Female Kinematic Rig)",
    type: "fbx",
    path: "/models/x-bot.fbx",
    scale: 0.024,
    yOffset: -1.75,
  },
  "y-bot": {
    id: "y-bot",
    name: "Y-Bot (Male Kinematic Rig)",
    type: "fbx",
    path: "/models/y-bot.fbx",
    scale: 0.024,
    yOffset: -1.75,
  },
  default: {
    id: "default",
    name: "Standard Procedural Rig",
    type: "gltf",
    path: avatarAsset.url,
    scale: 1.0,
    yOffset: 0.0,
  },
};

function KinematicAvatar({
  pointer,
  reduced,
  stage,
  modelType = "x-bot",
  activeToken = null,
  tokenProgress = 0,
  sequence = null,
  isPlaying = false,
  playbackSpeed = 1,
  currentTokenIndex = 0,
  onTokenChange,
  onSequenceComplete,
}) {
  const root = useRef(null);
  const rig = useRef([]);
  const time = useRef(0);
  const ready = useRef(false);
  const frameCountRef = useRef(0);
  const seqRef = useRef({ index: 0, progress: 0, lastIndex: -1 });
  const [loadedScene, setLoadedScene] = useState(null);

  useEffect(() => {
    seqRef.current.index = currentTokenIndex;
    seqRef.current.progress = 0;
    seqRef.current.lastIndex = currentTokenIndex;
  }, [currentTokenIndex, sequence]);

  const offset = useMemo(() => new THREE.Quaternion(), []);
  const euler = useMemo(() => new THREE.Euler(), []);
  const tmp = useMemo(
    () => ({
      ref: new THREE.Quaternion(),
      parent: new THREE.Quaternion(),
      aim: new THREE.Quaternion(),
      dir: new THREE.Vector3(),
    }),
    [],
  );
  const { camera, size } = useThree();

  const activeConfig = AVATAR_MODELS[modelType] || AVATAR_MODELS["x-bot"];

  useEffect(() => {
    let active = true;
    if (activeConfig.type === "fbx") {
      const loader = new FBXLoader();
      loader.load(
        activeConfig.path,
        (fbx) => {
          if (!active) return;
          fbx.updateMatrixWorld(true);
          const bounds = new THREE.Box3().setFromObject(fbx);
          const extent = bounds.getSize(new THREE.Vector3());
          const center = bounds.getCenter(new THREE.Vector3());
          const scale = 2.8 / Math.max(extent.y, 0.001);
          const normalized = new THREE.Group();
          fbx.scale.multiplyScalar(scale);
          fbx.position.sub(center.multiplyScalar(scale));
          normalized.add(fbx);

          // Apply PBR Materials
          fbx.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              child.material = new THREE.MeshStandardMaterial({
                color: modelType === "x-bot" ? 0x22d3ee : 0xf97316,
                roughness: 0.35,
                metalness: 0.25,
              });
            }
          });

          setLoadedScene({
            scene: normalized,
            width: extent.x * scale,
            height: extent.y * scale,
          });
        },
        undefined,
        (err) => {
          console.warn("FBX load fallback to GLTF:", err);
          const gltfLoader = new GLTFLoader();
          gltfLoader.load(avatarAsset.url, (gltf) => {
            if (!active) return;
            const scene = clone(gltf.scene);
            scene.updateMatrixWorld(true);
            const bounds = new THREE.Box3().setFromObject(scene);
            const extent = bounds.getSize(new THREE.Vector3());
            const center = bounds.getCenter(new THREE.Vector3());
            const scale = 2.8 / Math.max(extent.y, 0.001);
            const normalized = new THREE.Group();
            scene.scale.multiplyScalar(scale);
            scene.position.sub(center.multiplyScalar(scale));
            normalized.add(scene);
            setLoadedScene({
              scene: normalized,
              width: extent.x * scale,
              height: extent.y * scale,
            });
          });
        },
      );
    } else {
      const gltfLoader = new GLTFLoader();
      gltfLoader.load(activeConfig.path, (gltf) => {
        if (!active) return;
        const scene = clone(gltf.scene);
        scene.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(scene);
        const extent = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const scale = 2.8 / Math.max(extent.y, 0.001);
        const normalized = new THREE.Group();
        scene.scale.multiplyScalar(scale);
        scene.position.sub(center.multiplyScalar(scale));
        normalized.add(scene);
        setLoadedScene({
          scene: normalized,
          width: extent.x * scale,
          height: extent.y * scale,
        });
      });
    }

    return () => {
      active = false;
    };
  }, [modelType, activeConfig]);

  useLayoutEffect(() => {
    if (!loadedScene) return;
    const joints = [];
    const mappedNames = new Set();
    const names = [...AIM_JOINTS, ...OFFSET_JOINTS];
    loadedScene.scene.updateMatrixWorld(true);
    const refInv = loadedScene.scene.getWorldQuaternion(new THREE.Quaternion()).invert();
    const refMatInv = loadedScene.scene.matrixWorld.clone().invert();

    const registerBone = (node) => {
      if (!node || !node.name) return;
      const matched = resolveCanonicalJointName(node.name);
      if (!matched || mappedNames.has(matched)) return;
      mappedNames.add(matched);

      const joint = {
        node,
        name: matched,
        base: node.quaternion.clone(),
        aim: AIM_JOINTS.includes(matched),
      };

      if (joint.aim) {
        const child = node.children.find((c) => c.isBone);
        if (child) {
          const from = node.getWorldPosition(new THREE.Vector3()).applyMatrix4(refMatInv);
          const to = child.getWorldPosition(new THREE.Vector3()).applyMatrix4(refMatInv);
          joint.bindDir = to.sub(from).normalize();
          joint.bindQuat = refInv.clone().multiply(node.getWorldQuaternion(new THREE.Quaternion()));
        }
      }
      joints.push(joint);
    };

    loadedScene.scene.traverse((node) => {
      if (node.isBone) registerBone(node);
      if (node.isSkinnedMesh && node.skeleton?.bones) {
        for (const bone of node.skeleton.bones) {
          registerBone(bone);
        }
      }
    });

    if (stage.current) {
      stage.current.dataset.mappedBones = String(joints.length);
      stage.current.dataset.fingerBones = String(
        joints.filter((j) => FINGER_JOINTS.includes(j.name)).length,
      );
    }

    if (joints.length === 0) {
      console.warn("[AvatarScene] No rig bones matched canonical joint names for", modelType);
    }

    joints.sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));
    rig.current = joints;
    ready.current = false;
    time.current = 0;

    return () => {
      rig.current = [];
    };
  }, [loadedScene]);

  const distance = useMemo(() => {
    if (!loadedScene) return 4.5;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const aspect = size.width / Math.max(size.height, 1);
    const gestureWidth = loadedScene.width * 0.7;
    return (
      Math.max(
        loadedScene.height / 2 / Math.tan(halfFov),
        gestureWidth / 2 / (Math.tan(halfFov) * aspect),
      ) * 1.15
    );
  }, [camera.fov, size.width, size.height, loadedScene]);

  useFrame((state, delta) => {
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
    if (!root.current || !loadedScene) return;

    const dt = Math.min(delta, 0.05);
    if (!reduced) time.current += dt;
    const t = time.current;

    let effectiveToken = activeToken;
    let effectiveProgress = tokenProgress;

    if (Array.isArray(sequence) && sequence.length > 0) {
      if (isPlaying) {
        const currentItem = sequence[seqRef.current.index];
        const durationSec = Math.max(
          0.3,
          (typeof currentItem === "object" && currentItem?.durationMs
            ? currentItem.durationMs
            : 1000) /
            1000 /
            Math.max(0.25, playbackSpeed),
        );
        seqRef.current.progress += dt / durationSec;
        if (seqRef.current.progress >= 1) {
          seqRef.current.progress = 0;
          const nextIdx = seqRef.current.index + 1;
          if (nextIdx >= sequence.length) {
            seqRef.current.index = 0;
            seqRef.current.lastIndex = 0;
            onSequenceComplete?.();
          } else {
            seqRef.current.index = nextIdx;
            seqRef.current.lastIndex = nextIdx;
            const nextItem = sequence[nextIdx];
            onTokenChange?.(
              nextIdx,
              typeof nextItem === "object" ? nextItem.gloss || nextItem.label : nextItem,
            );
          }
        }
      }
      const activeItem = sequence[seqRef.current.index];
      effectiveToken =
        typeof activeItem === "object" ? activeItem?.gloss || activeItem?.label : activeItem;
      effectiveProgress = seqRef.current.progress;
    }

    const tokenPose = effectiveToken
      ? sampleTokenSignPose(effectiveToken, effectiveProgress)
      : null;
    const isUnsupported = Boolean(effectiveToken && !tokenPose);
    const pose = effectiveToken
      ? tokenPose || REST
      : sampleAvatarGesture(t, reduced);

    if (stage.current) {
      frameCountRef.current += 1;
      stage.current.dataset.frameCount = String(frameCountRef.current);
      stage.current.dataset.activePose = effectiveToken
        ? isUnsupported
          ? "unsupported"
          : String(effectiveToken)
        : "ambient";
      stage.current.dataset.tokenProgress = effectiveProgress.toFixed(3);
    }

    root.current.updateMatrixWorld(true);
    loadedScene.scene.getWorldQuaternion(tmp.ref).invert();

    for (const joint of rig.current) {
      const { node, name, base } = joint;
      if (!pose[name]) continue;
      if (joint.aim && joint.bindDir && joint.bindQuat && node.parent) {
        node.parent.updateWorldMatrix(true, false);
        node.parent.getWorldQuaternion(tmp.parent).premultiply(tmp.ref);
        tmp.dir.set(...pose[name]).normalize();
        tmp.aim.setFromUnitVectors(joint.bindDir, tmp.dir).multiply(joint.bindQuat);
        node.quaternion.copy(tmp.parent.invert().multiply(tmp.aim));
      } else if (pose[name]) {
        euler.set(...pose[name]);
        offset.setFromEuler(euler);
        node.quaternion.copy(base).multiply(offset);
      }
    }

    root.current.rotation.y = reduced
      ? 0
      : THREE.MathUtils.damp(
          root.current.rotation.y,
          pointer.current.x * 0.22 + Math.sin(t * 0.35) * 0.06,
          3,
          dt,
        );
    root.current.position.y = 0;

    if (!ready.current && stage.current) {
      if (time.current > 0 || reduced) {
        stage.current.dataset.sceneReady = "true";
        ready.current = true;
      }
    }
    if (stage.current) stage.current.dataset.gestureTime = t.toFixed(2);
  });

  if (!loadedScene) return null;

  return (
    <group ref={root}>
      <primitive object={loadedScene.scene} dispose={null} />
    </group>
  );
}

export default function AvatarScene({
  className = "",
  onReady,
  modelType = "x-bot",
  activeToken = null,
  tokenProgress = 0,
  sequence = null,
  isPlaying = false,
  playbackSpeed = 1,
  currentTokenIndex = 0,
  onTokenChange,
  onSequenceComplete,
}) {
  const pointer = useRef({ x: 0, y: 0 });
  const stage = useRef(null);
  const reduced = usePrefersReducedMotion();

  return (
    <div
      ref={stage}
      className={className}
      onPointerLeave={() => {
        pointer.current = { x: 0, y: 0 };
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        if (!r.width || !r.height) return;
        pointer.current = {
          x: ((e.clientX - r.left) / r.width) * 2 - 1,
          y: ((e.clientY - r.top) / r.height) * 2 - 1,
        };
      }}
    >
      {/* Sealed-Coating HASTIVO Emblem & Palette Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,107,107,0.16), rgba(77,171,247,0.10) 45%, rgba(8,9,12,0.85) 85%)",
        }}
      >
        <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] shadow-[inset_0_0_40px_rgba(77,171,247,0.12)]">
          <div className="absolute inset-3 rounded-full border border-coral/25" />
          <span className="font-display text-xs font-bold tracking-[0.35em] text-white/20 uppercase">
            HASTIVO
          </span>
        </div>
      </div>

      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={() => onReady?.()}
      >
        <ambientLight intensity={1.6} />
        <directionalLight position={[2.5, 3, 4]} intensity={3.2} color="#ffffff" />
        <directionalLight position={[-3, 1, 2]} intensity={2.0} color="#4dabf7" />
        <pointLight position={[2, -1, 2.5]} intensity={1.8} color="#ff6b6b" />
        <pointLight position={[0, 2.5, -1]} intensity={1.2} color="#ffd43b" />
        <Suspense fallback={null}>
          <KinematicAvatar
            pointer={pointer}
            reduced={reduced}
            stage={stage}
            modelType={modelType}
            activeToken={activeToken}
            tokenProgress={tokenProgress}
            sequence={sequence}
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
            currentTokenIndex={currentTokenIndex}
            onTokenChange={onTokenChange}
            onSequenceComplete={onSequenceComplete}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
