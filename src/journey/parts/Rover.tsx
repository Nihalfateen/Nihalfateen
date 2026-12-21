import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { forwardRef, useRef } from "react";
import * as THREE from "three";

import { C } from "../palette";
import { journey } from "../state";
import { sideAt } from "../stations";

const WHEELS: [number, number][] = [
  [-0.48, 0.42],
  [0.48, 0.42],
  [-0.48, -0.42],
  [0.48, -0.42],
];

/** The little robot that drives the career path. Its head turns to whatever stands beside the track. */
export const Rover = forwardRef<THREE.Group>(function Rover(_props, ref) {
  const head = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group>(null);
  const tip = useRef<THREE.MeshStandardMaterial>(null);
  const last = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const moved = journey.smooth - last.current;
    last.current = journey.smooth;
    wheels.current?.children.forEach((w) => {
      w.rotation.x += moved * 40;
    });
    if (head.current) {
      const want = -sideAt(journey.smooth) * 1.15 + state.pointer.x * -0.25;
      head.current.rotation.y += (want - head.current.rotation.y) * (1 - Math.exp(-5 * dt));
      head.current.rotation.x = state.pointer.y * -0.15;
    }
    if (tip.current) tip.current.emissiveIntensity = 2 + Math.sin(state.clock.elapsedTime * 4) * 1.5;
  });

  return (
    <group ref={ref}>
      <RoundedBox args={[0.8, 0.34, 1.15]} radius={0.1} smoothness={4} position={[0, 0.42, 0]} castShadow>
        <meshStandardMaterial color={C.white} metalness={0.2} roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.83, 0.07, 1.0]} />
        <meshStandardMaterial color={C.orange} emissive={C.orange} emissiveIntensity={0.6} roughness={0.4} />
      </mesh>
      <group ref={wheels}>
        {WHEELS.map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 0.22, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.16, 20]} />
            <meshStandardMaterial color={C.hull} roughness={0.8} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0.68, -0.1]}>
        <cylinderGeometry args={[0.07, 0.1, 0.2, 12]} />
        <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
      </mesh>
      <group ref={head} position={[0, 0.9, -0.1]}>
        <RoundedBox args={[0.56, 0.34, 0.4]} radius={0.09} smoothness={4} castShadow>
          <meshStandardMaterial color={C.white} metalness={0.2} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0.01, 0.2]}>
          <boxGeometry args={[0.42, 0.14, 0.03]} />
          <meshStandardMaterial color="#04101f" emissive={C.sky} emissiveIntensity={2.6} toneMapped={false} />
        </mesh>
        <mesh position={[0.18, 0.3, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
          <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.18, 0.46, 0]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshStandardMaterial ref={tip} color={C.orange} emissive={C.orange} emissiveIntensity={3} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
});
