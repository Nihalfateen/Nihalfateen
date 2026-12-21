import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { type MutableRefObject, type ReactNode, useRef } from "react";
import * as THREE from "three";

import { journey } from "../state";

/** True when the click or move happened on a text panel lying over the scene. */
export function fromPanel(e: ThreeEvent<MouseEvent>): boolean {
  const target = e.nativeEvent.target;
  return target instanceof Element && target.closest("[data-panel]") !== null;
}

type Props = {
  children: ReactNode;
  position: [number, number, number];
  /** Sways from side to side instead of turning all the way round. */
  sway?: boolean;
  /** Written every frame: 0 at rest, 1 while the pointer is on the object. */
  hover?: MutableRefObject<number>;
  onActivate?: () => void;
};

/** An object the visitor can play with: it floats, grows under the pointer, and a click sends it spinning. */
export function Reactive({ children, position, sway = false, hover, onActivate }: Props) {
  const group = useRef<THREE.Group>(null);
  const s = useRef({ hover: 0, want: 0, spin: 0, turn: 0 });

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const v = s.current;
    v.hover += (v.want - v.hover) * (1 - Math.exp(-8 * dt));
    v.spin *= Math.exp(-2.2 * dt);
    v.turn += (v.spin + (sway ? 0 : 0.25 * journey.motion)) * dt;
    const t = state.clock.elapsedTime;
    g.rotation.y = v.turn + (sway ? Math.sin(t * 0.6) * 0.45 * journey.motion : 0);
    g.position.y = position[1] + Math.sin(t * 0.9 + position[2]) * 0.09 * journey.motion;
    g.scale.setScalar(1 + v.hover * 0.08);
    if (hover) hover.current = v.hover;
  });

  return (
    <group
      ref={group}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        s.current.want = 1;
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        s.current.want = 0;
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        if (fromPanel(e)) return;
        e.stopPropagation();
        s.current.spin += 7;
        onActivate?.();
      }}
    >
      {children}
    </group>
  );
}
