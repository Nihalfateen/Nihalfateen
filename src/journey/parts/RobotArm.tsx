import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

import { C } from "../palette";
import { journey } from "../state";

const SHOULDER_Y = 0.75;
const UPPER = 1.35;
const FORE = 1.15;

const ray = new THREE.Ray();
const plane = new THREE.Plane();
const hit = new THREE.Vector3();
const goal = new THREE.Vector3();
const ndc = new THREE.Vector3();

/** A six-axis style arm that reaches for the pointer while the visitor is at its station. */
export function RobotArm({ position, station }: { position: [number, number, number]; station: number }) {
  const base = useRef<THREE.Group>(null);
  const shoulder = useRef<THREE.Group>(null);
  const elbow = useRef<THREE.Group>(null);
  const jawA = useRef<THREE.Mesh>(null);
  const jawB = useRef<THREE.Mesh>(null);
  const angles = useRef({ yaw: 0.6, a: 1.0, e: -1.2 });
  const grip = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const near = Math.abs(journey.smooth - station) < 0.6;
    if (near) {
      // The point under the pointer, on an upright sheet just in front of the arm.
      plane.set(new THREE.Vector3(0, 0, 1), -(position[2] + 0.9));
      ndc.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      ray.set(state.camera.position, ndc.sub(state.camera.position).normalize());
      if (ray.intersectPlane(plane, hit)) goal.copy(hit);
    } else {
      goal.set(position[0] + Math.sin(t * 0.5) * 1.2, 1.6 + Math.sin(t * 0.8) * 0.4, position[2] + 0.9);
    }
    goal.y = Math.max(0.35, goal.y);
    const dx = goal.x - position[0];
    const dz = goal.z - position[2];
    const r = Math.hypot(dx, dz);
    const h = goal.y - SHOULDER_Y;
    const d = Math.min(UPPER + FORE - 0.05, Math.max(Math.abs(UPPER - FORE) + 0.05, Math.hypot(r, h)));
    const yaw = Math.atan2(-dz, dx);
    const a = Math.atan2(h, r) + Math.acos((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d));
    const e = -(Math.PI - Math.acos((UPPER * UPPER + FORE * FORE - d * d) / (2 * UPPER * FORE)));
    const k = 1 - Math.exp(-6 * dt);
    const v = angles.current;
    v.yaw += (yaw - v.yaw) * k;
    v.a += (a - v.a) * k;
    v.e += (e - v.e) * k;
    if (base.current) base.current.rotation.y = v.yaw;
    if (shoulder.current) shoulder.current.rotation.z = v.a;
    if (elbow.current) elbow.current.rotation.z = v.e;
    grip.current *= Math.exp(-3 * dt);
    const open = 0.1 - grip.current * 0.07 + Math.sin(t * 2) * 0.012 * journey.motion;
    if (jawA.current) jawA.current.position.z = open;
    if (jawB.current) jawB.current.position.z = -open;
  });

  const steel = <meshStandardMaterial color={C.white} metalness={0.35} roughness={0.3} />;
  const joint = <meshStandardMaterial color={C.orange} metalness={0.3} roughness={0.35} />;

  return (
    <group
      position={position}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
      onClick={() => {
        grip.current = 1;
      }}
    >
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.62, 0.4, 32]} />
        <meshStandardMaterial color={C.hull} metalness={0.7} roughness={0.35} />
      </mesh>
      <group ref={base}>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.4, 0.3, 32]} />
          {steel}
        </mesh>
        <group ref={shoulder} position={[0, SHOULDER_Y, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 0.6, 24]} />
            {joint}
          </mesh>
          <RoundedBox args={[UPPER, 0.26, 0.3]} radius={0.1} smoothness={4} position={[UPPER / 2, 0, 0]} castShadow>
            {steel}
          </RoundedBox>
          <group ref={elbow} position={[UPPER, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.5, 24]} />
              {joint}
            </mesh>
            <RoundedBox args={[FORE, 0.2, 0.22]} radius={0.08} smoothness={4} position={[FORE / 2, 0, 0]} castShadow>
              {steel}
            </RoundedBox>
            <group position={[FORE, 0, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.13, 0.13, 0.16, 20]} />
                <meshStandardMaterial color={C.hull} metalness={0.7} roughness={0.35} />
              </mesh>
              <mesh ref={jawA} position={[0.2, 0, 0.1]} castShadow>
                <boxGeometry args={[0.26, 0.1, 0.04]} />
                <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh ref={jawB} position={[0.2, 0, -0.1]} castShadow>
                <boxGeometry args={[0.26, 0.1, 0.04]} />
                <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0.1, 0, 0]}>
                <sphereGeometry args={[0.045, 12, 12]} />
                <meshStandardMaterial color={C.sky} emissive={C.sky} emissiveIntensity={3} toneMapped={false} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
