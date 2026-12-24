import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createHandRig, createRigMaterials } from "./rig/createHandRig";
import { PlaybackController } from "./animation/PlaybackController";
import { createSimaxBoneAnimator } from "../../../avatar-3d/simaxBoneAnimator";

export function AvatarCanvas({
  timeline,
  isPlaying,
  playbackSpeed = 1.0,
  replayTrigger = 0,
  onPlaybackStateChange,
  onSequenceComplete,
  className = "",
}) {
  const containerRef = useRef(null);
  const controllerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f17);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 1.35, 2.35);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.1;
    controls.maxDistance = 4.5;
    controls.update();

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(2.5, 4.0, 3.0);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x3b82f6, 0.55);
    rimLight.position.set(-2.5, 2.0, -2.0);
    scene.add(rimLight);

    // Subtle ground grid
    const grid = new THREE.GridHelper(6, 12, 0x1e293b, 0x111827);
    scene.add(grid);

    // Upper-body Torso, Shoulders, Neck & Head (cohesive interpreter silhouette)
    const materials = createRigMaterials();
    const bodyGroup = new THREE.Group();
    bodyGroup.name = "interpreterBody";

    const torsoMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.28, 0.85, 24),
      materials.surface,
    );
    torsoMesh.position.set(0, 0.42, -0.08);
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    bodyGroup.add(torsoMesh);

    const chestCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.022, 10, 24),
      materials.accentDark,
    );
    chestCollar.rotation.x = Math.PI * 0.5;
    chestCollar.position.set(0, 0.86, -0.08);
    bodyGroup.add(chestCollar);

    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.1, 0.18, 16),
      materials.joint,
    );
    neckMesh.position.set(0, 0.94, -0.08);
    bodyGroup.add(neckMesh);

    const headMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.16, 0.12, 12, 20),
      materials.surface,
    );
    headMesh.position.set(0, 1.18, -0.06);
    headMesh.castShadow = true;
    bodyGroup.add(headMesh);

    const visorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.075, 0.06),
      materials.accentDark,
    );
    visorMesh.position.set(0, 1.2, 0.08);
    bodyGroup.add(visorMesh);

    // Shoulder joints connecting torso to left/right arms
    [-0.44, 0.44].forEach((sx) => {
      const shoulder = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 16),
        materials.joint,
      );
      shoulder.position.set(sx, 0.78, -0.06);
      shoulder.castShadow = true;
      bodyGroup.add(shoulder);
    });

    scene.add(bodyGroup);

    // Left & Right Elbow-to-Fingertips Rigs
    const leftRig = createHandRig("left", materials);
    leftRig.root.position.set(-0.48, 0.1, 0);
    scene.add(leftRig.root);

    const rightRig = createHandRig("right", materials);
    rightRig.root.position.set(0.48, 0.1, 0);
    scene.add(rightRig.root);

    const controller = new PlaybackController({
      leftRig,
      rightRig,
      onStateChange: onPlaybackStateChange,
      onComplete: onSequenceComplete,
    });
    controllerRef.current = controller;

    let glbMixer = null;
    let boneAnimator = null;
    let lastTime = performance.now();
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      "/models/simax_interpreter.glb",
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.65 / maxDim;
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale + 0.15, -center.z * scale);
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        bodyGroup.visible = false;
        leftRig.root.visible = false;
        rightRig.root.visible = false;
        scene.add(model);
        controller.setSimaxMode(true);
        boneAnimator = createSimaxBoneAnimator(model);
        if (gltf.animations?.length) {
          glbMixer = new THREE.AnimationMixer(model);
          glbMixer.clipAction(gltf.animations[0]).play();
        }
      },
      undefined,
      () => {}
    );

    let rafId = null;
    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      if (glbMixer) glbMixer.update(dt);
      controller.update(now);
      if (boneAnimator) {
        boneAnimator.update(dt, controller.state === "playing", controller.getActivePose());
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
    window.addEventListener("resize", handleResize);
    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    if (resizeObserver) resizeObserver.observe(container);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      resizeObserver?.disconnect();
      controls.dispose();

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
      });
      Object.values(materials).forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (!controllerRef.current || !timeline) return;
    controllerRef.current.loadTimeline(timeline);
    if (isPlaying) {
      controllerRef.current.play();
    }
  }, [timeline]);

  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    if (isPlaying) {
      if (ctrl.state === "paused") ctrl.resume();
      else if (ctrl.state === "idle" || ctrl.state === "completed") ctrl.play();
    } else {
      if (ctrl.state === "playing") ctrl.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    controllerRef.current?.setSpeed(playbackSpeed);
  }, [playbackSpeed]);

  useEffect(() => {
    if (replayTrigger > 0) {
      controllerRef.current?.replay();
    }
  }, [replayTrigger]);

  return <div ref={containerRef} className={`w-full h-full ${className}`} />;
}
