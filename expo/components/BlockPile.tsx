import { type ReactNode, useCallback, useEffect, useRef } from "react";
import { GestureDetector, usePanGesture, useSimultaneousGestures, useTapGesture } from "react-native-gesture-handler";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as THREE from "three/webgpu";

import { Scene3D, type Scene3DApi } from "@/components/three";
import { BLOCK_SIZE, blocks, pileSlots } from "@/lib/blocks";
import { impact, tick } from "@/lib/haptics";
import { useReduceMotion } from "@/lib/motion";
import { useAppColorScheme } from "@/lib/theme";

/** Radians the pile turns per point of drag. */
const TURN_PER_POINT = 0.01;
/** How fast a flick dies, per second. */
const FRICTION = 2.6;
/** Radians per second the pile turns on its own. */
const IDLE_SPEED = 0.18;
/** How high a tapped block hops, in block heights. */
const HOP_HEIGHT = 0.5;
/** Seconds a hop lasts before the block is opened. */
const HOP_TIME = 0.34;
const QUARTER_TURN = Math.PI / 2;

const worlds = {
  light: {
    look: { zenith: "#ffe6bd", horizon: "#fff4e0", ground: "#e8c48f", sun: "#fff0d8", sunElevation: 48, haze: 0.3 },
    desk: "#e6be84",
    poster: require("@/assets/pile-light.jpg"),
  },
  dark: {
    look: { zenith: "#15110f", horizon: "#1f1a17", ground: "#3a281a", sun: "#ffc98a", sunElevation: 56, haze: 0.25 },
    desk: "#5a3d26",
    poster: require("@/assets/pile-dark.jpg"),
  },
} as const;

type Turn = { yaw: number; speed: number; grab: number; held: boolean };
type Hop = { index: number; t: number };

/** The pile of project blocks on the desk. A drag turns it, and a tap on a block makes it hop and opens its project. */
export function BlockPile({ onPick, children }: { onPick: (id: string) => void; children?: ReactNode }) {
  const scheme = useAppColorScheme();
  const world = worlds[scheme];
  const reduceMotion = useReduceMotion();
  const idleSpeed = useRef(IDLE_SPEED);
  const turn = useRef<Turn>({ yaw: 0.35, speed: 0, grab: 0, held: false });
  const hop = useRef<Hop>({ index: -1, t: 0 });
  const live = useRef<Scene3DApi | null>(null);
  const pile = useRef<THREE.Group | null>(null);
  const meshes = useRef<THREE.Mesh[]>([]);
  const lastQuarter = useRef(0);
  const opening = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    idleSpeed.current = reduceMotion ? 0 : IDLE_SPEED;
  }, [reduceMotion]);

  useEffect(
    () => () => {
      if (opening.current) clearTimeout(opening.current);
    },
    [],
  );

  const deskColor = world.desk;
  const setup = useCallback(
    (api: Scene3DApi) => {
      const { scene, shadow, markReady } = api;
      const desk = new THREE.Mesh(
        new THREE.CircleGeometry(30, 64),
        new THREE.MeshStandardMaterial({ color: deskColor, roughness: 0.9 }),
      );
      desk.rotation.x = -Math.PI / 2;
      scene.add(desk);

      const group = new THREE.Group();
      const geometry = new RoundedBoxGeometry(BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE, 5, 0.11);
      const slots = pileSlots(blocks.length);
      const made = blocks.map((block, i) => {
        // Painted wood: matte, with a little sheen on the rounded edges.
        const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: block.color, roughness: 0.55 }));
        const slot = slots[i];
        mesh.position.set(slot.x, slot.y, slot.z);
        mesh.rotation.y = slot.yaw;
        mesh.userData = { index: i, restY: slot.y, restYaw: slot.yaw };
        group.add(mesh);
        // Blocks on the desk get the contact shadow; the ones above rest on blocks.
        if (slot.y < BLOCK_SIZE) shadow(mesh, { radius: 0.85, opacity: 0.4 });
        return mesh;
      });
      scene.add(group);
      pile.current = group;
      meshes.current = made;
      live.current = api;
      markReady();
      return () => {
        pile.current = null;
        meshes.current = [];
        live.current = null;
      };
    },
    [deskColor],
  );

  const frame = useCallback((_api: Scene3DApi, dt: number) => {
    const t = turn.current;
    if (!t.held) {
      t.yaw += (t.speed + idleSpeed.current) * dt;
      t.speed *= Math.exp(-FRICTION * dt);
    }
    if (pile.current) pile.current.rotation.y = t.yaw;
    const quarter = Math.round(t.yaw / QUARTER_TURN);
    if (quarter !== lastQuarter.current && (t.held || Math.abs(t.speed) > 0.5)) tick();
    lastQuarter.current = quarter;

    const h = hop.current;
    if (h.index < 0) return;
    h.t += dt;
    const mesh = meshes.current[h.index];
    if (!mesh) return;
    const p = Math.min(1, h.t / HOP_TIME);
    // Up and back down once, then settled.
    mesh.position.y = mesh.userData.restY + Math.sin(p * Math.PI) * HOP_HEIGHT;
    mesh.rotation.y = mesh.userData.restYaw + Math.sin(p * Math.PI) * 0.5;
    if (p >= 1) h.index = -1;
  }, []);

  const pan = usePanGesture({
    runOnJS: true,
    onBegin: () => {
      const t = turn.current;
      t.held = true;
      t.speed = 0;
      t.grab = t.yaw;
    },
    onUpdate: (e) => {
      turn.current.yaw = turn.current.grab + e.translationX * TURN_PER_POINT;
    },
    onDeactivate: (e) => {
      turn.current.speed = e.velocityX * TURN_PER_POINT;
    },
    onFinalize: () => {
      turn.current.held = false;
    },
  });

  const ray = useRef(new THREE.Raycaster());
  const point = useRef(new THREE.Vector2());
  const tap = useTapGesture({
    runOnJS: true,
    onActivate: (e) => {
      const api = live.current;
      if (!api || api.size.width === 0 || api.size.height === 0) return;
      point.current.set((e.x / api.size.width) * 2 - 1, -(e.y / api.size.height) * 2 + 1);
      ray.current.setFromCamera(point.current, api.camera);
      const hit = ray.current.intersectObjects(meshes.current, false)[0];
      if (!hit) return;
      const index = hit.object.userData.index as number;
      impact();
      if (opening.current) clearTimeout(opening.current);
      if (reduceMotion) {
        onPick(blocks[index].id);
        return;
      }
      hop.current = { index, t: 0 };
      opening.current = setTimeout(() => onPick(blocks[index].id), HOP_TIME * 1000);
    },
  });

  const gesture = useSimultaneousGestures(pan, tap);

  return (
    <GestureDetector gesture={gesture}>
      <Scene3D
        // The desk is rebuilt for day or night.
        key={scheme}
        label="A pile of six coloured toy blocks, one for each of Nihal's projects"
        poster={world.poster}
        look={world.look}
        camera={{ fov: 30, position: [0, 3.5, 9.6], target: [0, 1.95, 0] }}
        setup={setup}
        frame={frame}
        style={{ flex: 1 }}
      >
        {children}
      </Scene3D>
    </GestureDetector>
  );
}
