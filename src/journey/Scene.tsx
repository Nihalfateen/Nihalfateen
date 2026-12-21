import { Environment, Lightformer, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { C } from "./palette";
import { Beacon, Chip, Cloud, Pad, Phone, ProjectNet, Signals } from "./parts/Exhibits";
import { RobotArm } from "./parts/RobotArm";
import { Rover } from "./parts/Rover";
import { journey } from "./state";
import { sideAt, STATION_GAP, stationPosition, stations } from "./stations";

const FOV = 40;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
/** How far the exhibit stands from the track. */
const EXHIBIT_OFFSET = 2.7;
const TUBE_SEGMENTS = 400;

const stops = stations.map((_, i) => new THREE.Vector3(...stationPosition(i)));
const route = new THREE.CatmullRomCurve3(stops);
const rail = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, STATION_GAP),
  ...stops,
  new THREE.Vector3(...stationPosition(stations.length)),
]);

function exhibitAt(i: number): [number, number, number] {
  const p = stops[i] ?? new THREE.Vector3();
  return [p.x + (stations[i]?.side ?? 1) * EXHIBIT_OFFSET, 0, p.z];
}

const pos = new THREE.Vector3();
const ahead = new THREE.Vector3();
const look = new THREE.Vector3();
const want = new THREE.Vector3();

function Ground() {
  const map = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    if (g) {
      g.fillStyle = C.floor;
      g.fillRect(0, 0, 256, 256);
      // Worn floor: faint speckle, then the grid of a test hall.
      for (let i = 0; i < 900; i += 1) {
        g.fillStyle = `rgba(120,160,220,${Math.random() * 0.05})`;
        g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      }
      g.strokeStyle = "rgba(60,130,220,0.5)";
      g.lineWidth = 2;
      g.strokeRect(0, 0, 256, 256);
      g.strokeStyle = "rgba(60,130,220,0.16)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(128, 0);
      g.lineTo(128, 256);
      g.moveTo(0, 128);
      g.lineTo(256, 128);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(60, 60);
    t.anisotropy = 8;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -48]} receiveShadow>
      <planeGeometry args={[240, 240]} />
      <meshStandardMaterial map={map} metalness={0.5} roughness={0.55} />
    </mesh>
  );
}

function Track() {
  const lit = useRef<THREE.TubeGeometry>(null);
  useFrame(() => {
    const done = (1 + journey.smooth) / (stations.length + 1);
    lit.current?.setDrawRange(0, Math.floor(done * TUBE_SEGMENTS) * 8 * 6);
  });
  return (
    <group position={[0, 0.05, 0]}>
      <mesh>
        <tubeGeometry args={[rail, TUBE_SEGMENTS, 0.05, 8, false]} />
        <meshStandardMaterial color="#22406b" emissive={C.blue} emissiveIntensity={0.5} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.012, 0]}>
        <tubeGeometry ref={lit} args={[rail, TUBE_SEGMENTS, 0.062, 8, false]} />
        <meshStandardMaterial color={C.orange} emissive={C.orange} emissiveIntensity={2.6} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Rig({ onReady }: { onReady: () => void }) {
  const rover = useRef<THREE.Group>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const frames = useRef(0);
  const { size } = useThree();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    journey.smooth += (journey.target - journey.smooth) * (1 - Math.exp(-3.5 * dt));
    const t = THREE.MathUtils.clamp(journey.smooth / (stations.length - 1), 0, 1);
    route.getPoint(t, pos);
    route.getPoint(Math.min(1, t + 0.002), ahead);
    if (rover.current) {
      rover.current.position.copy(pos);
      if (t < 0.998) rover.current.lookAt(ahead.x, pos.y, ahead.z);
    }

    const side = sideAt(journey.smooth);
    const aspect = size.width / size.height;
    const portrait = aspect < 0.9;
    const dist = portrait ? 14.5 : THREE.MathUtils.clamp(13 / aspect, 8.5, 13);
    // The rover and exhibit share the half of the picture the text leaves free.
    const middle = side * EXHIBIT_OFFSET * 0.5;
    const shift = portrait ? 0 : side * 0.42 * dist * TAN * aspect;
    look.set(pos.x + middle - shift, portrait ? -1.7 : 1.15, pos.z);
    want.set(look.x + state.pointer.x * 0.5, (portrait ? 3.4 : 2.5) + state.pointer.y * 0.3, pos.z + dist);
    state.camera.position.lerp(want, 1 - Math.exp(-6 * dt));
    state.camera.lookAt(look);

    if (sun.current) {
      sun.current.position.set(pos.x + 5, 10, pos.z + 6);
      sun.current.target.position.copy(pos);
      sun.current.target.updateMatrixWorld();
    }
    frames.current += 1;
    if (frames.current === 3) onReady();
  });

  return (
    <>
      <directionalLight
        ref={sun}
        intensity={2.2}
        color="#dbe8ff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.05}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={40}
      />
      <Rover ref={rover} />
    </>
  );
}

export type SceneProps = {
  projectIds: readonly string[];
  selectedProject: string;
  onSelectProject: (id: string) => void;
};

export default function Scene({ projectIds, selectedProject, onSelectProject }: SceneProps) {
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(
    () => () => {
      document.body.style.cursor = "";
    },
    [],
  );

  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: FOV, near: 0.5, far: 90, position: [0, 2.5, 9] }}
        eventSource={document.body}
        eventPrefix="client"
        aria-hidden
      >
        <color attach="background" args={[C.night]} />
        <fog attach="fog" args={[C.night, 14, 62]} />
        <Environment resolution={128} environmentIntensity={0.55}>
          <Lightformer intensity={3} color="#bcd6ff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
          <Lightformer intensity={2} color={C.blue} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
          <Lightformer intensity={1.6} color={C.orange} position={[6, 1.5, -2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        </Environment>

        <Ground />
        <Track />
        <Rig
          onReady={() => {
            wrap.current?.setAttribute("data-scene-ready", "true");
          }}
        />

        {stations.map((s, i) => (i === 0 ? null : <Pad key={s.id} position={exhibitAt(i)} />))}
        <RobotArm position={exhibitAt(0)} station={0} />
        <Chip position={exhibitAt(1)} />
        <Phone position={exhibitAt(2)} />
        <Cloud position={exhibitAt(3)} />
        <Signals position={exhibitAt(4)} />
        <ProjectNet position={exhibitAt(5)} ids={projectIds} selected={selectedProject} onSelect={onSelectProject} />
        <Beacon position={exhibitAt(6)} />

        <Sparkles
          count={220}
          scale={[26, 7, STATION_GAP * stations.length]}
          position={[0, 3.6, (-STATION_GAP * (stations.length - 1)) / 2]}
          size={2.2}
          speed={0.25}
          opacity={0.5}
          color={C.sky}
        />

        <EffectComposer>
          <Bloom mipmapBlur luminanceThreshold={1} intensity={0.75} />
          <Vignette darkness={0.55} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
