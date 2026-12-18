"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Variant = "multitenant" | "hub" | "modular";

function EdgeBox({
  size,
  position = [0, 0, 0],
  fill = "#ffffff",
  edge = "#0a0a0a",
  edgeOpacity = 0.3,
}: {
  size: [number, number, number];
  position?: [number, number, number];
  fill?: string;
  edge?: string;
  edgeOpacity?: number;
}) {
  const [w, h, d] = size;
  const { geo, edges } = useMemo(() => {
    const g = new THREE.BoxGeometry(w, h, d);
    const e = new THREE.EdgesGeometry(g);
    return { geo: g, edges: e };
  }, [w, h, d]);

  useEffect(() => {
    return () => {
      geo.dispose();
      edges.dispose();
    };
  }, [geo, edges]);

  return (
    <group position={position}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={fill} roughness={0.85} metalness={0.04} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={edge} transparent opacity={edgeOpacity} />
      </lineSegments>
    </group>
  );
}

function Scene({
  variant,
  reducedMotion,
}: {
  variant: Variant;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const spokeGeo = useMemo(() => {
    const pts =
      variant === "hub"
        ? [
            0, 0, 0, -1.35, 0.35, -0.7,
            0, 0, 0, 1.35, 0.35, -0.7,
            0, 0, 0, -1.35, -0.25, 0.85,
            0, 0, 0, 1.35, -0.25, 0.85,
          ]
        : [
            0, -0.95, 0, 0, 0.95, 0,
            -0.75, -0.95, 0, -0.75, 0.95, 0,
            0.75, -0.95, 0, 0.75, 0.95, 0,
          ];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [variant]);

  useEffect(() => () => spokeGeo.dispose(), [spokeGeo]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const targetY = -0.65 + pointerRef.current.x * 0.35 + t * 0.12;
    const targetX = 0.48 - pointerRef.current.y * 0.16;
    groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * Math.min(dt * 4, 1);
    groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * Math.min(dt * 4, 1);
  });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <group ref={groupRef} rotation={[0.48, -0.65, 0]}>
      {variant !== "modular" && (
        <lineSegments geometry={spokeGeo}>
          <lineBasicMaterial color="#0a0a0a" transparent opacity={0.22} />
        </lineSegments>
      )}

      {variant === "multitenant" && (
        <>
          <EdgeBox size={[2.4, 0.08, 1.6]} position={[0, 0.8, 0]} fill="#ffffff" />
          <EdgeBox size={[0.5, 0.24, 0.5]} position={[0, 0.96, 0]} fill="#0a0a0a" edge="#a3a3a3" edgeOpacity={0.6} />
          <EdgeBox size={[2.4, 0.08, 1.6]} position={[0, 0, 0]} fill="#f5f5f4" />
          <EdgeBox size={[2.4, 0.08, 1.6]} position={[0, -0.8, 0]} fill="#ececea" />
          {[-0.75, 0, 0.75].map((x) => (
            <EdgeBox key={x} size={[0.5, 0.22, 1.0]} position={[x, -0.65, 0]} fill="#ffffff" />
          ))}
        </>
      )}

      {variant === "hub" && (
        <>
          <EdgeBox size={[0.72, 0.72, 0.72]} position={[0, 0, 0]} fill="#0a0a0a" edge="#a3a3a3" edgeOpacity={0.6} />
          <EdgeBox size={[0.52, 0.32, 0.52]} position={[-1.35, 0.35, -0.7]} fill="#ffffff" />
          <EdgeBox size={[0.52, 0.32, 0.52]} position={[1.35, 0.35, -0.7]} fill="#ffffff" />
          <EdgeBox size={[0.52, 0.32, 0.52]} position={[-1.35, -0.25, 0.85]} fill="#f5f5f4" />
          <EdgeBox size={[0.52, 0.32, 0.52]} position={[1.35, -0.25, 0.85]} fill="#f5f5f4" />
        </>
      )}

      {variant === "modular" && (
        <>
          {[-0.85, 0, 0.85].map((x, ix) =>
            [-0.45, 0.45].map((z, iz) => (
              <EdgeBox
                key={`${ix}-${iz}`}
                size={[0.65, ix === 1 && iz === 0 ? 0.52 : 0.3, 0.65]}
                position={[x, ix === 1 && iz === 0 ? 0.1 : 0, z]}
                fill={ix === 1 && iz === 0 ? "#0a0a0a" : "#ffffff"}
                edge={ix === 1 && iz === 0 ? "#a3a3a3" : "#0a0a0a"}
                edgeOpacity={ix === 1 && iz === 0 ? 0.6 : 0.28}
              />
            ))
          )}
        </>
      )}
    </group>
  );
}

const labels: Record<Variant, string> = {
  multitenant: "Topology · Multi-Tenant Layered Isolation",
  hub: "Topology · Unified API + Multi-App & Payment Gateways",
  modular: "Topology · Reusable Component Architecture",
};

export default function ArchitectureVisual3D({ slug }: { slug: string }) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(rm.matches);
  }, []);

  const variant: Variant =
    slug === "supagym-multitenant"
      ? "multitenant"
      : slug === "mingalar-trip-hotel-platform"
      ? "hub"
      : "modular";

  return (
    <div
      aria-hidden
      className="relative h-[220px] sm:h-[260px] w-full rounded-2xl border border-border bg-card overflow-hidden bg-[linear-gradient(to_right,rgba(10,10,10,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(10,10,10,0.03)_1px,transparent_1px)] bg-[size:32px_32px]"
    >
      <Canvas
        camera={{ position: [0, 0.2, 5.4], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[5, 7, 5]} intensity={1.0} color="#ffffff" />
        <Scene variant={variant} reducedMotion={reducedMotion} />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-4 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-foreground/50" />
        <span>{labels[variant]}</span>
      </div>
    </div>
  );
}
