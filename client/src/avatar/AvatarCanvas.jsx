import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createHandRig, createRigMaterials } from "./rig/createHandRig";
import { PlaybackController } from "./animation/PlaybackController";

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

    // Left & Right Elbow-to-Fingertips Rigs
    const materials = createRigMaterials();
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

    let rafId = null;
    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      controller.update(now);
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

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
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
