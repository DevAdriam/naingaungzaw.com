"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const BASE_ROT_X = 0.56;
const BASE_ROT_Y = -0.72;

function WireBox({
  size,
  position = [0, 0, 0],
  fill = "#ffffff",
  edge = "#0a0a0a",
  edgeOpacity = 0.28,
  opacity = 1,
}: {
  size: [number, number, number];
  position?: [number, number, number];
  fill?: string;
  edge?: string;
  edgeOpacity?: number;
  opacity?: number;
}) {
  const [w, h, d] = size;
  const { boxGeo, edgesGeo } = useMemo(() => {
    const b = new THREE.BoxGeometry(w, h, d);
    const e = new THREE.EdgesGeometry(b);
    return { boxGeo: b, edgesGeo: e };
  }, [w, h, d]);

  useEffect(() => {
    return () => {
      boxGeo.dispose();
      edgesGeo.dispose();
    };
  }, [boxGeo, edgesGeo]);

  return (
    <group position={position}>
      <mesh geometry={boxGeo}>
        <meshStandardMaterial
          color={fill}
          roughness={0.85}
          metalness={0.04}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color={edge} transparent opacity={edgeOpacity} />
      </lineSegments>
    </group>
  );
}

const BUS_COORDS: [number, number][] = [
  [-0.75, -0.75],
  [0.75, -0.75],
  [-0.75, 0.75],
  [0.75, 0.75],
  [0, 0],
];

const TENANT_GRID: [number, number][] = [
  [-0.78, -0.78],
  [0, -0.78],
  [0.78, -0.78],
  [-0.78, 0],
  [0, 0],
  [0.78, 0],
  [-0.78, 0.78],
  [0, 0.78],
  [0.78, 0.78],
];

function ArchitecturalStack({ reducedMotion }: { reducedMotion: boolean }) {
  const rootRef = useRef<THREE.Group>(null);
  const topLayerRef = useRef<THREE.Group>(null);
  const midLayerRef = useRef<THREE.Group>(null);
  const botLayerRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const packetRefs = useRef<Array<THREE.Mesh | null>>([]);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);

  const busGeo = useMemo(() => {
    const points: number[] = [];
    for (const [x, z] of BUS_COORDS) {
      points.push(x, -1.15, z, x, 1.15, z);
    }
    // Horizontal cross-traces on middle plane
    points.push(-0.75, 0, 0, 0.75, 0, 0);
    points.push(0, 0, -0.75, 0, 0, 0.75);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    return geo;
  }, []);

  const packetGeo = useMemo(() => new THREE.BoxGeometry(0.065, 0.065, 0.065), []);

  useEffect(() => {
    return () => {
      busGeo.dispose();
      packetGeo.dispose();
    };
  }, [busGeo, packetGeo]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onScroll = () => {
      scrollRef.current = Math.min(window.scrollY / 600, 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (reducedMotion) {
      rootRef.current.rotation.set(BASE_ROT_X, BASE_ROT_Y, 0);
      return;
    }

    const targetRotY = BASE_ROT_Y + pointerRef.current.x * 0.24 + Math.sin(t * 0.25) * 0.06;
    const targetRotX = BASE_ROT_X - pointerRef.current.y * 0.14 + Math.cos(t * 0.2) * 0.03;

    rootRef.current.rotation.y += (targetRotY - rootRef.current.rotation.y) * Math.min(dt * 4.5, 1);
    rootRef.current.rotation.x += (targetRotX - rootRef.current.rotation.x) * Math.min(dt * 4.5, 1);
    rootRef.current.position.y = Math.sin(t * 0.7) * 0.05;

    // Gentle vertical layer expansion on scroll
    const spread = 1 + scrollRef.current * 0.35;
    if (topLayerRef.current) {
      const targetY = 1.05 * spread;
      topLayerRef.current.position.y += (targetY - topLayerRef.current.position.y) * 0.1;
    }
    if (botLayerRef.current) {
      const targetY = -1.05 * spread;
      botLayerRef.current.position.y += (targetY - botLayerRef.current.position.y) * 0.1;
    }

    // Subtle rotation of the central domain core
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.35;
    }

    // Glide micro data-packets along vertical buses
    for (let i = 0; i < BUS_COORDS.length; i++) {
      const mesh = packetRefs.current[i];
      if (!mesh) continue;
      const [bx, bz] = BUS_COORDS[i];
      const phase = ((t * 0.42 + i * 0.23) % 1);
      const dir = i % 2 === 0 ? 1 : -1;
      const y = (phase * 2 - 1) * 1.02 * spread * dir;
      mesh.position.set(bx, y, bz);
    }
  });

  return (
    <group ref={rootRef} rotation={[BASE_ROT_X, BASE_ROT_Y, 0]}>
      {/* Vertical bus lines */}
      <lineSegments geometry={busGeo}>
        <lineBasicMaterial color="#0a0a0a" transparent opacity={0.14} />
      </lineSegments>

      {/* Gliding data packets */}
      {BUS_COORDS.map(([bx, bz], i) => (
        <mesh
          key={`pkt-${i}`}
          ref={(el) => {
            packetRefs.current[i] = el;
          }}
          geometry={packetGeo}
          position={[bx, 0, bz]}
        >
          <meshStandardMaterial color="#0a0a0a" roughness={0.4} />
        </mesh>
      ))}

      {/* TOP TIER — Client Edge (Web, Mobile, Admin) */}
      <group ref={topLayerRef} position={[0, 1.05, 0]}>
        <WireBox size={[2.35, 0.08, 2.35]} fill="#ffffff" edge="#0a0a0a" edgeOpacity={0.22} />
        {/* Three client app blocks */}
        <WireBox size={[0.58, 0.22, 0.58]} position={[-0.65, 0.15, -0.52]} fill="#fafaf9" edge="#0a0a0a" edgeOpacity={0.38} />
        <WireBox size={[0.58, 0.3, 0.58]} position={[0.08, 0.19, 0.18]} fill="#141414" edge="#525252" edgeOpacity={0.65} />
        <WireBox size={[0.58, 0.18, 0.58]} position={[0.68, 0.13, -0.52]} fill="#f5f5f4" edge="#0a0a0a" edgeOpacity={0.34} />
      </group>

      {/* MIDDLE TIER — API & Domain Core */}
      <group ref={midLayerRef} position={[0, 0, 0]}>
        <WireBox size={[2.55, 0.06, 2.55]} fill="#f5f5f4" edge="#0a0a0a" edgeOpacity={0.2} opacity={0.82} />
        {/* Central obsidian core */}
        <group ref={coreRef} position={[0, 0.28, 0]}>
          <WireBox size={[0.56, 0.44, 0.56]} fill="#0a0a0a" edge="#a3a3a3" edgeOpacity={0.55} />
        </group>
        {/* Satellite service nodes */}
        <WireBox size={[0.28, 0.2, 0.28]} position={[-0.78, 0.14, 0]} fill="#ffffff" edge="#0a0a0a" edgeOpacity={0.35} />
        <WireBox size={[0.28, 0.2, 0.28]} position={[0.78, 0.14, 0]} fill="#ffffff" edge="#0a0a0a" edgeOpacity={0.35} />
        <WireBox size={[0.28, 0.2, 0.28]} position={[0, 0.14, -0.78]} fill="#ffffff" edge="#0a0a0a" edgeOpacity={0.35} />
        <WireBox size={[0.28, 0.2, 0.28]} position={[0, 0.14, 0.78]} fill="#ffffff" edge="#0a0a0a" edgeOpacity={0.35} />
      </group>

      {/* BOTTOM TIER — Multi-Tenant Persistence Grid */}
      <group ref={botLayerRef} position={[0, -1.05, 0]}>
        <WireBox size={[2.65, 0.09, 2.65]} fill="#ececea" edge="#0a0a0a" edgeOpacity={0.24} />
        {TENANT_GRID.map(([tx, tz], i) => (
          <WireBox
            key={`tenant-${i}`}
            size={[0.42, i % 3 === 0 ? 0.22 : 0.15, 0.42]}
            position={[tx, i % 3 === 0 ? 0.155 : 0.12, tz]}
            fill={i === 4 ? "#171717" : "#ffffff"}
            edge={i === 4 ? "#737373" : "#0a0a0a"}
            edgeOpacity={i === 4 ? 0.6 : 0.26}
          />
        ))}
      </group>
    </group>
  );
}

export default function HeroBackground() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(rm.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    rm.addEventListener("change", onChange);
    return () => rm.removeEventListener("change", onChange);
  }, []);

  return (
    <div
      aria-hidden
      className="relative w-full h-[320px] sm:h-[380px] lg:h-[460px] select-none"
    >
      <Canvas
        camera={{ position: [0, 0.1, 6.8], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[5, 8, 6]} intensity={1.1} color="#ffffff" />
        <directionalLight position={[-6, -3, -4]} intensity={0.35} color="#e7e5e4" />
        <ArchitecturalStack reducedMotion={reducedMotion} />
      </Canvas>
      <div className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-muted/70">
        <span className="h-1.5 w-1.5 rounded-full bg-foreground/50" />
        <span>System Topology · 03 Tiers</span>
      </div>
    </div>
  );
}
