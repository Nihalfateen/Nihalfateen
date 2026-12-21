import { Line, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { C } from "../palette";
import { journey } from "../state";
import { fromPanel, Reactive } from "./Reactive";

type At = { position: [number, number, number] };
const dummy = new THREE.Object3D();
const tint = new THREE.Color();

/** The stand an exhibit hovers over. */
export function Pad({ position }: At) {
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.5, 1.65, 0.12, 48]} />
        <meshStandardMaterial color={C.hull} metalness={0.75} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.28, 1.34, 64]} />
        <meshStandardMaterial color={C.blue} emissive={C.blue} emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Computer systems engineering: a processor on its board, pins all round, traces that light up under the pointer. */
export function Chip({ position }: At) {
  const pins = useRef<THREE.InstancedMesh>(null);
  const traces = useRef<THREE.MeshStandardMaterial>(null);
  const hover = useRef(0);

  useLayoutEffect(() => {
    const m = pins.current;
    if (!m) return;
    let n = 0;
    for (let side = 0; side < 4; side += 1) {
      for (let i = 0; i < 8; i += 1) {
        const o = (i - 3.5) * 0.13;
        const x = side === 0 ? o : side === 1 ? 0.62 : side === 2 ? o : -0.62;
        const y = side === 0 ? 0.62 : side === 1 ? o : side === 2 ? -0.62 : o;
        dummy.position.set(x, y, 0.09);
        dummy.scale.set(side % 2 ? 0.16 : 0.06, side % 2 ? 0.06 : 0.16, 0.04);
        dummy.updateMatrix();
        m.setMatrixAt(n, dummy.matrix);
        n += 1;
      }
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    if (traces.current) {
      traces.current.emissiveIntensity = 1 + hover.current * 3 + Math.sin(state.clock.elapsedTime * 2) * 0.4;
    }
  });

  const lanes = [-0.78, -0.39, 0, 0.39, 0.78];
  return (
    <Reactive position={[position[0], position[1] + 1.75, position[2]]} hover={hover}>
      <group rotation={[0.25, 0, 0]}>
        <RoundedBox args={[2.3, 2.3, 0.1]} radius={0.05} smoothness={3} castShadow>
          <meshStandardMaterial color={C.board} metalness={0.3} roughness={0.55} />
        </RoundedBox>
        <RoundedBox args={[1.05, 1.05, 0.16]} radius={0.05} smoothness={3} position={[0, 0, 0.1]} castShadow>
          <meshStandardMaterial color="#10151f" metalness={0.6} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.19]}>
          <planeGeometry args={[0.5, 0.5]} />
          <meshStandardMaterial color={C.orange} emissive={C.orange} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        <instancedMesh ref={pins} args={[undefined, undefined, 32]}>
          <boxGeometry />
          <meshStandardMaterial color="#d9b25a" metalness={0.9} roughness={0.25} />
        </instancedMesh>
        {lanes.map((y) => (
          <mesh key={`h${y}`} position={[y < 0 ? -0.9 : 0.9, y, 0.056]}>
            <planeGeometry args={[0.42, 0.025]} />
            <meshStandardMaterial ref={y === 0 ? traces : undefined} color={C.sky} emissive={C.sky} emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
        ))}
        {lanes.map((x) => (
          <mesh key={`v${x}`} position={[x, x < 0 ? 0.9 : -0.9, 0.056]}>
            <planeGeometry args={[0.025, 0.42]} />
            <meshStandardMaterial color={C.sky} emissive={C.sky} emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </Reactive>
  );
}

/** Flutter work: a phone whose screen comes apart into its layers of widgets under the pointer. */
export function Phone({ position }: At) {
  const hover = useRef(0);
  const layers = useRef<THREE.Group>(null);
  useFrame((state) => {
    const spread = 0.12 + hover.current * 0.3 + Math.sin(state.clock.elapsedTime) * 0.03 * journey.motion;
    layers.current?.children.forEach((c, i) => {
      c.position.z = 0.07 + (i + 1) * spread;
    });
  });
  const cards: { p: [number, number]; s: [number, number]; c: string }[] = [
    { p: [0, 0.62], s: [0.86, 0.5], c: C.blue },
    { p: [-0.23, 0.02], s: [0.4, 0.5], c: C.sky },
    { p: [0.23, 0.02], s: [0.4, 0.5], c: C.orange },
    { p: [0, -0.6], s: [0.86, 0.5], c: "#3b4a6b" },
  ];
  return (
    <Reactive position={[position[0], position[1] + 1.85, position[2]]} sway hover={hover}>
      <RoundedBox args={[1.15, 2.3, 0.12]} radius={0.12} smoothness={5} castShadow>
        <meshStandardMaterial color="#0d1220" metalness={0.7} roughness={0.25} />
      </RoundedBox>
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[1.0, 2.12]} />
        <meshStandardMaterial color="#06111f" emissive="#0a2a4d" emissiveIntensity={1} />
      </mesh>
      <group ref={layers}>
        {cards.map((card, i) => (
          <mesh key={i} position={[card.p[0], card.p[1], 0.1]}>
            <planeGeometry args={card.s} />
            <meshStandardMaterial
              color={card.c}
              emissive={card.c}
              emissiveIntensity={0.9}
              transparent
              opacity={0.88}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </Reactive>
  );
}

/** Salesforce work: the cloud, with records circling it. A click sends a pulse through them. */
export function Cloud({ position }: At) {
  const records = useRef<THREE.InstancedMesh>(null);
  const pulse = useRef(0);
  const COUNT = 28;
  const puffs: [number, number, number, number][] = [
    [0, 0, 0, 0.72],
    [-0.75, -0.12, 0, 0.52],
    [0.75, -0.1, 0, 0.56],
    [-0.35, 0.38, 0.05, 0.5],
    [0.38, 0.42, -0.05, 0.46],
    [0, -0.2, 0.3, 0.5],
  ];
  useFrame((state, delta) => {
    const m = records.current;
    if (!m) return;
    pulse.current *= Math.exp(-2 * Math.min(delta, 0.05));
    const t = state.clock.elapsedTime * (0.35 + pulse.current * 2.5);
    for (let i = 0; i < COUNT; i += 1) {
      const ring = i % 2;
      const a = (i / COUNT) * Math.PI * 2 + t * (ring ? 1 : -0.7);
      const r = (ring ? 1.75 : 1.4) + pulse.current * 0.4;
      dummy.position.set(Math.cos(a) * r, Math.sin(a * 2 + i) * 0.18 + (ring ? 0.15 : -0.15), Math.sin(a) * r);
      dummy.rotation.set(a, a * 1.3, 0);
      dummy.scale.setScalar(0.07 + (i % 3) * 0.02);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <Reactive
      position={[position[0], position[1] + 1.9, position[2]]}
      sway
      onActivate={() => {
        pulse.current = 1;
      }}
    >
      {puffs.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <sphereGeometry args={[r, 32, 24]} />
          <meshStandardMaterial color={C.blue} emissive="#0b5cab" emissiveIntensity={0.55} metalness={0.1} roughness={0.25} />
        </mesh>
      ))}
      <instancedMesh ref={records} args={[undefined, undefined, COUNT]}>
        <boxGeometry />
        <meshStandardMaterial color={C.white} emissive={C.sky} emissiveIntensity={1.6} toneMapped={false} />
      </instancedMesh>
    </Reactive>
  );
}

/** The MSc dissertation: sensor readings streaming past, with the anomalies standing out in orange. */
export function Signals({ position }: At) {
  const dots = useRef<THREE.InstancedMesh>(null);
  const scan = useRef<THREE.Mesh>(null);
  const SERIES = 5;
  const POINTS = 44;
  useFrame((state) => {
    const m = dots.current;
    if (!m) return;
    const t = state.clock.elapsedTime * (0.6 * journey.motion + 0.05);
    let n = 0;
    for (let s = 0; s < SERIES; s += 1) {
      for (let i = 0; i < POINTS; i += 1) {
        const x = (i / (POINTS - 1) - 0.5) * 2.6;
        const phase = i * 0.32 - t * 3 + s * 1.7;
        // A reading that jumps where the machine misbehaves.
        const spike = Math.max(0, Math.sin(phase * 0.21 + s) - 0.93) * 9;
        const y = Math.sin(phase) * 0.12 + Math.sin(phase * 0.37) * 0.08 + spike;
        dummy.position.set(x, 0.7 + s * 0.5 + y, (s - 2) * 0.28);
        dummy.scale.setScalar(spike > 0.05 ? 0.06 : 0.032);
        dummy.updateMatrix();
        m.setMatrixAt(n, dummy.matrix);
        m.setColorAt(n, tint.set(spike > 0.05 ? C.orange : C.sky));
        n += 1;
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    if (scan.current) scan.current.position.x = Math.sin(state.clock.elapsedTime * 0.8) * 1.3;
  });
  return (
    <Reactive position={[position[0], position[1] + 0.35, position[2]]} sway>
      <instancedMesh ref={dots} args={[undefined, undefined, SERIES * POINTS]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <mesh ref={scan} position={[0, 1.75, 0]}>
        <boxGeometry args={[0.02, 2.9, 1.5]} />
        <meshBasicMaterial color={C.orange} transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <RoundedBox args={[2.9, 0.1, 1.7]} radius={0.04} smoothness={3} position={[0, 0.3, 0]}>
        <meshStandardMaterial color={C.hull} metalness={0.7} roughness={0.35} />
      </RoundedBox>
    </Reactive>
  );
}

/** The AI projects: a small network, one node per project. Clicking a node opens that project. */
export function ProjectNet({
  position,
  ids,
  selected,
  onSelect,
}: At & { ids: readonly string[]; selected: string; onSelect: (id: string) => void }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const nodes = useMemo(
    () =>
      ids.map((id, i) => {
        const a = (i / ids.length) * Math.PI * 2 + Math.PI / 2;
        return { id, p: [Math.cos(a) * 1.55, Math.sin(a) * 1.55, (i % 2 ? 0.35 : -0.35)] as [number, number, number] };
      }),
    [ids],
  );
  const links = useMemo(() => {
    const out: [number, number, number][] = [];
    nodes.forEach((n, i) => {
      const next = nodes[(i + 1) % nodes.length];
      out.push([0, 0, 0], n.p);
      if (next) out.push(n.p, next.p);
    });
    return out;
  }, [nodes]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.4) * 0.35 * journey.motion + state.pointer.x * 0.25;
      group.current.rotation.x = state.pointer.y * -0.15;
      group.current.children.forEach((c) => {
        if (!c.userData["node"]) return;
        const want = c.userData["id"] === selected ? 1.55 : 1;
        c.scale.setScalar(c.scale.x + (want - c.scale.x) * (1 - Math.exp(-8 * dt)));
      });
    }
    if (core.current) {
      core.current.rotation.x += dt * 0.5;
      core.current.rotation.z += dt * 0.3;
    }
  });

  return (
    <group ref={group} position={[position[0], position[1] + 2.15, position[2]]}>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color={C.white} emissive={C.sky} emissiveIntensity={0.8} metalness={0.6} roughness={0.2} flatShading />
      </mesh>
      <Line points={links} segments color={C.sky} lineWidth={1.4} transparent opacity={0.55} />
      {nodes.map((n) => {
        const on = n.id === selected;
        return (
          <mesh
            key={n.id}
            position={n.p}
            userData={{ node: true, id: n.id }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              document.body.style.cursor = "";
            }}
            onClick={(e) => {
              if (fromPanel(e)) return;
              e.stopPropagation();
              onSelect(n.id);
            }}
            castShadow
          >
            <sphereGeometry args={[0.24, 24, 24]} />
            <meshStandardMaterial
              color={on ? C.orange : C.blue}
              emissive={on ? C.orange : C.blue}
              emissiveIntensity={on ? 2.4 : 0.9}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}

/** The last stop: a beacon sending out rings, for getting in touch. */
export function Beacon({ position }: At) {
  const rings = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime * (0.45 * journey.motion + 0.05);
    rings.current?.children.forEach((c, i) => {
      const p = (t + i / 3) % 1;
      c.scale.setScalar(0.4 + p * 2.2);
      const mat = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - p) * 0.8;
    });
  });
  return (
    <Reactive position={[position[0], position[1] + 0.15, position[2]]}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.16, 2.2, 16]} />
        <meshStandardMaterial color={C.white} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.4, 0.5, 0.3, 24]} />
        <meshStandardMaterial color={C.hull} metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.3, 0]}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial color={C.orange} emissive={C.orange} emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <group ref={rings} position={[0, 2.3, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <torusGeometry args={[0.6, 0.012, 8, 64]} />
            <meshBasicMaterial color={C.orange} transparent opacity={0.6} toneMapped={false} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </Reactive>
  );
}
