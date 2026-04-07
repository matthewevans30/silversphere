"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const GAP = 0.08;
const SEGMENTS = 48;

interface BandProps {
  radius: number;
  thetaStart: number;
  thetaLength: number;
  rotationAxis: "x" | "y" | "z";
  speed: number;
  initialRotation?: [number, number, number];
}

function Band({ radius, thetaStart, thetaLength, rotationAxis, speed, initialRotation }: BandProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    return new THREE.SphereGeometry(
      radius,
      SEGMENTS,
      Math.max(6, Math.round(SEGMENTS * (thetaLength / Math.PI))),
      0,
      Math.PI * 2,
      thetaStart,
      thetaLength
    );
  }, [radius, thetaStart, thetaLength]);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation[rotationAxis] = state.clock.elapsedTime * speed;
  });

  return (
    <mesh ref={meshRef} geometry={geometry} rotation={initialRotation}>
      <meshStandardMaterial
        color="#849495"
        metalness={0.9}
        roughness={0.35}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function SegmentedSphere() {
  // 4 bands split evenly across PI, with gaps between each
  const quarter = Math.PI / 4;

  return (
    <group>
      <Band
        radius={2.2}
        thetaStart={0}
        thetaLength={quarter - GAP}
        rotationAxis="y"
        speed={0.15}
      />
      <Band
        radius={2.2}
        thetaStart={quarter + GAP}
        thetaLength={quarter - GAP * 2}
        rotationAxis="y"
        speed={-0.1}
      />
      <Band
        radius={2.2}
        thetaStart={quarter * 2 + GAP}
        thetaLength={quarter - GAP * 2}
        rotationAxis="y"
        speed={0.18}
      />
      <Band
        radius={2.2}
        thetaStart={quarter * 3 + GAP}
        thetaLength={quarter - GAP}
        rotationAxis="y"
        speed={-0.12}
      />
    </group>
  );
}

export default function WireframeScene() {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0.5, 6], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 4, 5]} intensity={2} />
        <directionalLight position={[-4, 2, 3]} intensity={0.8} color="#a0b8c8" />
        <SegmentedSphere />
      </Canvas>
    </div>
  );
}
