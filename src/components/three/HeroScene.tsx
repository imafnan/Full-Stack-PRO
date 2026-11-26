"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import { atmosphereFragmentShader, atmosphereVertexShader } from "./shaders/atmosphere";

function BrandMonogram3D() {
  const groupRef = useRef<THREE.Group>(null);

  const monogramGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    // Sculptural angular "A" monogram inspired by AFNAN ALAM ANAN brand geometry
    shape.moveTo(-1.15, -1.25);
    shape.lineTo(-0.18, 1.35);
    shape.lineTo(0.18, 1.35);
    shape.lineTo(1.15, -1.25);
    shape.lineTo(0.68, -1.25);
    shape.lineTo(0.0, 0.62);
    shape.lineTo(-0.68, -1.25);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      monogramGeometry.dispose();
    };
  }, [monogramGeometry]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const targetY = Math.sin(t * 0.45) * 0.25 + state.pointer.x * 0.45;
    const targetX = -state.pointer.y * 0.28 + Math.cos(t * 0.3) * 0.08;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, delta * 3);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, delta * 3);
  });

  return (
    <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef}>
        {/* Primary Obsidian-Metallic Monogram */}
        <mesh geometry={monogramGeometry} castShadow receiveShadow>
          <meshStandardMaterial
            color="#121216"
            metalness={0.88}
            roughness={0.18}
            envMapIntensity={1.2}
          />
        </mesh>

        {/* Brand Purple Luminous Crossbar */}
        <mesh position={[0, -0.25, 0.26]}>
          <boxGeometry args={[1.1, 0.14, 0.16]} />
          <meshStandardMaterial
            color="#801CFF"
            emissive="#801CFF"
            emissiveIntensity={1.65}
            metalness={0.4}
            roughness={0.2}
          />
        </mesh>

        {/* Orbital Precision Rings */}
        <mesh rotation={[Math.PI / 2.6, 0.2, 0]}>
          <torusGeometry args={[1.85, 0.018, 16, 120]} />
          <meshStandardMaterial color="#FFFFFF" metalness={0.9} roughness={0.2} opacity={0.65} transparent />
        </mesh>
        <mesh rotation={[Math.PI / 3.4, -0.55, 0.4]}>
          <torusGeometry args={[2.25, 0.014, 16, 120]} />
          <meshStandardMaterial color="#801CFF" emissive="#801CFF" emissiveIntensity={0.9} />
        </mesh>

        {/* Floating Satellite Geometry */}
        <mesh position={[-2.1, 0.9, -0.4]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color="#FFFFFF" wireframe />
        </mesh>
        <mesh position={[2.15, -0.75, 0.35]}>
          <icosahedronGeometry args={[0.26, 0]} />
          <MeshTransmissionMaterial
            backside
            samples={4}
            thickness={0.5}
            chromaticAberration={0.04}
            color="#801CFF"
            roughness={0.1}
          />
        </mesh>
      </group>
    </Float>
  );
}

function ParticleField({ count = 260 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution to avoid impure Math.random during render
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      arr[i * 3] = ((s1 - Math.floor(s1)) - 0.5) * 14;
      arr[i * 3 + 1] = ((s2 - Math.floor(s2)) - 0.5) * 9;
      arr[i * 3 + 2] = ((s3 - Math.floor(s3)) - 0.5) * 8 - 1.5;
    }
    return arr;
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.025;
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      state.pointer.y * 0.08,
      delta * 2
    );
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.032} color="#C4B5FD" transparent opacity={0.65} sizeAttenuation />
    </points>
  );
}

function AtmosphereBackdrop() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime!.value = state.clock.elapsedTime;
    matRef.current.uniforms.uPointer!.value.set(state.pointer.x, state.pointer.y);
  });

  return (
    <mesh position={[0, 0, -4.5]} scale={[20, 14, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={atmosphereVertexShader}
        fragmentShader={atmosphereFragmentShader}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

function InteractiveLights() {
  const pointerLight = useRef<THREE.PointLight>(null);
  const { viewport } = useThree();

  useFrame((state, delta) => {
    if (!pointerLight.current) return;
    const x = (state.pointer.x * viewport.width) / 2;
    const y = (state.pointer.y * viewport.height) / 2;
    pointerLight.current.position.x = THREE.MathUtils.lerp(pointerLight.current.position.x, x, delta * 5);
    pointerLight.current.position.y = THREE.MathUtils.lerp(pointerLight.current.position.y, y, delta * 5);
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 5, 5]} intensity={1.8} color="#FFFFFF" />
      <directionalLight position={[-4, -3, 2]} intensity={0.9} color="#06152E" />
      <pointLight ref={pointerLight} position={[0, 0, 3.2]} intensity={12} distance={10} color="#801CFF" />
    </>
  );
}

export function HeroScene() {
  return (
    <SceneCanvas className="h-full w-full" cameraPosition={[0, 0, 6.2]} fov={40}>
      <AtmosphereBackdrop />
      <InteractiveLights />
      <ParticleField />
      <BrandMonogram3D />
    </SceneCanvas>
  );
}
