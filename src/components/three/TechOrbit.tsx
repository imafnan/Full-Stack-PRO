"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";

function OrbitSystem() {
  const coreRef = useRef<THREE.Group>(null);
  const nodes: Array<[number, number, number]> = [
    [2.1, 0.3, 0],
    [-2.1, -0.3, 0],
    [0, 1.9, 0.7],
    [0, -1.9, -0.7],
    [1.4, -1.2, 1.1],
    [-1.4, 1.2, -1.1],
  ];

  useFrame((state, delta) => {
    if (!coreRef.current) return;
    coreRef.current.rotation.y += delta * 0.28;
    coreRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.2;
  });

  return (
    <Float speed={1.4} floatIntensity={0.3}>
      <group ref={coreRef}>
        <mesh>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial color="#080808" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshBasicMaterial color="#801CFF" wireframe transparent opacity={0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0.3, 0]}>
          <torusGeometry args={[2.1, 0.014, 12, 96]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 3, -0.6, 0.2]}>
          <torusGeometry args={[1.95, 0.012, 12, 96]} />
          <meshBasicMaterial color="#801CFF" transparent opacity={0.6} />
        </mesh>
        {nodes.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#801CFF" : "#FFFFFF"}
              emissive={idx % 2 === 0 ? "#801CFF" : "#000000"}
              emissiveIntensity={idx % 2 === 0 ? 1.2 : 0}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

export function TechOrbit() {
  return (
    <SceneCanvas className="h-[340px] w-full md:h-[420px]" cameraPosition={[0, 0, 5.4]} fov={42}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 4, 4]} intensity={1.8} />
      <pointLight position={[-3, 2, 3]} intensity={8} color="#801CFF" />
      <OrbitSystem />
    </SceneCanvas>
  );
}

function ContactBeacon() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_s, delta) => {
    if (!ref.current) return;
    ref.current.rotation.x += delta * 0.22;
    ref.current.rotation.y += delta * 0.35;
  });
  return (
    <Float speed={1.6} floatIntensity={0.4}>
      <mesh ref={ref}>
        <torusKnotGeometry args={[1.05, 0.28, 128, 24]} />
        <meshStandardMaterial
          color="#121216"
          emissive="#801CFF"
          emissiveIntensity={0.35}
          metalness={0.9}
          roughness={0.18}
        />
      </mesh>
    </Float>
  );
}

export function ContactScene() {
  return (
    <SceneCanvas className="h-[280px] w-full md:h-[340px]" cameraPosition={[0, 0, 4.6]} fov={42}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      <pointLight position={[-3, -2, 3]} intensity={10} color="#801CFF" />
      <ContactBeacon />
    </SceneCanvas>
  );
}
