"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";

interface SceneCanvasProps {
  children: ReactNode;
  className?: string;
  cameraPosition?: [number, number, number];
  fov?: number;
  fallback?: ReactNode;
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function SceneCanvas({
  children,
  className = "h-full w-full",
  cameraPosition = [0, 0, 6.2],
  fov = 42,
  fallback,
}: SceneCanvasProps) {
  const [supported, setSupported] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    setSupported(detectWebGL());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (!supported || reducedMotion) {
    return (
      <div className={className} aria-hidden="true">
        {fallback ?? (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[#080808] via-[#06152E] to-[#080808]">
            <div className="h-56 w-56 rounded-full bg-[#801CFF]/20 blur-3xl" />
            <div className="absolute font-display text-7xl font-bold tracking-widest text-white/15">
              ANAN
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={className} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: cameraPosition, fov }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        {children}
      </Canvas>
    </div>
  );
}
