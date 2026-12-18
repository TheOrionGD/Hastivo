import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function isWebGLAvailable() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function SuspendedObject({ objectType, angle, finish, color, scale, spin, imageUrl }) {
  const groupRef = useRef(null);
  const meshRef = useRef(null);
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    if (!imageUrl) {
      setTexture(null);
      return;
    }
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.load(
      imageUrl,
      (loaded) => {
        if (!cancelled) {
          loaded.colorSpace = THREE.SRGBColorSpace;
          setTexture(loaded);
        }
      },
      undefined,
      () => {
        if (!cancelled) setTexture(null);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = angle;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * spin;
      meshRef.current.rotation.x += delta * spin * 0.35;
    }
  });

  const materialProps = useMemo(() => {
    switch (finish) {
      case "metallic":
        return { metalness: 0.85, roughness: 0.2, clearcoat: 0.4 };
      case "matte":
        return { metalness: 0.05, roughness: 0.85, clearcoat: 0 };
      case "glass":
        return { metalness: 0.1, roughness: 0.08, transmission: 0.65, thickness: 0.8 };
      case "glossy":
      default:
        return { metalness: 0.25, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 };
    }
  }, [finish]);

  const geometry = useMemo(() => {
    switch (objectType) {
      case "octahedron":
        return <octahedronGeometry args={[0.72, 0]} />;
      case "box":
        return <boxGeometry args={[1.05, 1.05, 1.05]} />;
      case "torus":
        return <torusGeometry args={[0.62, 0.24, 24, 48]} />;
      case "dodecahedron":
        return <dodecahedronGeometry args={[0.72, 0]} />;
      case "torusKnot":
        return <torusKnotGeometry args={[0.5, 0.16, 80, 16]} />;
      case "icosahedron":
        return <icosahedronGeometry args={[0.72, 0]} />;
      case "cone":
        return <coneGeometry args={[0.68, 1.2, 32]} />;
      case "sphere":
      default:
        return <sphereGeometry args={[0.7, 32, 32]} />;
    }
  }, [objectType]);

  return (
    <group ref={groupRef} position={[0, 2.38, 0]}>
      {/* Suspension line */}
      <mesh position={[0, -1.8, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 3.6, 8]} />
        <meshStandardMaterial color="#a1a1aa" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Hanging 3D Object */}
      <mesh ref={meshRef} position={[0, -3.6, 0]} scale={scale * 0.38} castShadow receiveShadow>
        {geometry}
        <meshPhysicalMaterial
          key={texture ? texture.uuid : "default"}
          color={texture ? "#ffffff" : color}
          map={texture}
          {...materialProps}
        />
      </mesh>
    </group>
  );
}

export function PendulumScene3D({
  objectType,
  angle,
  finish = "glossy",
  color = "#ff6b6b",
  scale = 1,
  spin = 0.5,
  imageUrl,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}) {
  const webgl = useMemo(() => isWebGLAvailable(), []);

  if (!webgl) {
    return (
      <div
        className="w-full h-full flex items-center justify-center pointer-events-none"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      title="Grab, swing & throw"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.2, 6.2], fov: 42 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 6, 5]} intensity={1.4} castShadow />
        <pointLight position={[-4, -2, 3]} intensity={0.6} color={color} />
        <SuspendedObject
          objectType={objectType}
          angle={angle}
          finish={finish}
          color={color}
          scale={scale}
          spin={spin}
          imageUrl={imageUrl}
        />
      </Canvas>
    </div>
  );
}
