import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HandSignController } from "./HandSignController.js";
import { createSimaxBoneAnimator } from "./simaxBoneAnimator.js";
import { loadSignDatasets } from "../client/src/avatar/data/loadSignDatasets.js";
import { mapSequenceToJoints } from "../client/src/avatar/mapping/SignToJointMapper.js";

/**
 * Pure Three.js 3D Sign Language Avatar Scene.
 * Only animates hand/arm signing, procedural eye blinking, and word-dictated mouth movement.
 */
export function AvatarScene({
  text = "",
  isPlaying = false,
  wordDuration = 1.25,
  backgroundColor = 0xf8fafc,
  onActiveWordChange,
  className = "",
}) {
  const containerRef = useRef(null);
  const handControllerRef = useRef(null);
  const onActiveWordChangeRef = useRef(onActiveWordChange);
  onActiveWordChangeRef.current = onActiveWordChange;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(backgroundColor);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    camera.position.set(0, 0.42, 1.55);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.36, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.9;
    controls.maxDistance = 3.0;
    controls.maxPolarAngle = Math.PI * 0.6;
    controls.update();

    // 3-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    keyLight.position.set(1.6, 2.4, 2.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.55);
    fillLight.position.set(-1.8, 1.2, 1.4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.45);
    rimLight.position.set(0, 1.8, -2.0);
    scene.add(rimLight);

    const handController = new HandSignController({
      leftArm: { shoulder: { rotation: new THREE.Euler() }, elbow: { rotation: new THREE.Euler() }, wrist: { rotation: new THREE.Euler() } },
      rightArm: { shoulder: { rotation: new THREE.Euler() }, elbow: { rotation: new THREE.Euler() }, wrist: { rotation: new THREE.Euler() } },
      wordDuration,
    });
    handControllerRef.current = handController;

    let glbMixer = null;
    let boneAnimator = null;
    let datasetsRef = null;
    const poseCache = new Map();
    loadSignDatasets().then((ds) => { datasetsRef = ds; }).catch(() => {});
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      "/models/simax_interpreter.glb",
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.2 / maxDim;
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale - 0.15, -center.z * scale);
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        scene.add(model);
        boneAnimator = createSimaxBoneAnimator(model);
        if (gltf.animations?.length) {
          glbMixer = new THREE.AnimationMixer(model);
          glbMixer.clipAction(gltf.animations[0]).play();
        }
      },
      undefined,
      () => {}
    );

    const timer = new THREE.Timer();
    let lastReportedWord = "";
    let rafId = null;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      timer.update();
      const delta = Math.min(timer.getDelta(), 0.05);
      if (glbMixer) glbMixer.update(delta);
      handController.update(delta);
      const activeWord = handController.getActiveWord();
      let activePose = null;
      if (activeWord && datasetsRef) {
        const key = activeWord.trim().toUpperCase();
        if (!poseCache.has(key)) {
          const mapped = mapSequenceToJoints([key], datasetsRef);
          const item = mapped.items?.[0];
          const kf = item?.keyframes?.[0];
          poseCache.set(key, kf ? { left: kf.left || null, right: kf.right || null } : null);
        }
        activePose = poseCache.get(key) || null;
      }
      if (boneAnimator) boneAnimator.update(delta, Boolean(activePose), activePose);

      if (activeWord !== lastReportedWord) {
        lastReportedWord = activeWord;
        onActiveWordChangeRef.current?.(activeWord);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      handControllerRef.current = null;
    };
  }, [backgroundColor, wordDuration]);

  useEffect(() => {
    const controller = handControllerRef.current;
    if (!controller) return;
    if (isPlaying && text.trim()) {
      controller.setSentence(text);
    } else {
      controller.stop();
    }
  }, [text, isPlaying]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: "100%", height: "100%", minHeight: "360px" }}
    />
  );
}
