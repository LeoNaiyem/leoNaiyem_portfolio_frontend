"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/*
 * The 3D stack orbit. Loaded lazily by StackOrbit, never on first paint.
 * Cost controls: at most 1.5× device pixels, frames only render on demand (while
 * dragging and during the short spin-down), and nothing renders while off screen.
 * No model file: everything is built from primitives, plus one small icon per skill.
 */

export interface SceneColors {
  accent: string;
  surface: string;
  border: string;
}

export interface SceneIcon {
  id: number;
  /** Same-origin URL (through /_next/image), so WebGL may read the pixels. */
  src: string;
}

interface StackSceneProps {
  icons: SceneIcon[];
  colors: SceneColors;
  paused: boolean;
  onReady: () => void;
}

const RING_RADIUS = 2.1;
const ICON_SIZE = 0.78;
const TEXTURE_SIZE = 128;

export default function StackScene({ icons, colors, paused, onReady }: StackSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={paused ? "never" : "demand"}
      camera={{ position: [0, 0, 8.8], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={onReady}
      // Vertical swipes still scroll the page on touch screens; horizontal ones spin.
      style={{ touchAction: "pan-y", cursor: "grab" }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <Orbit icons={icons} colors={colors} />
    </Canvas>
  );
}

function Orbit({ icons, colors }: { icons: SceneIcon[]; colors: SceneColors }) {
  const spin = useRef<THREE.Group>(null);
  const velocity = useRef(0);
  const dragging = useRef(false);
  const { gl, invalidate } = useThree();

  // Drag to spin, with a little inertia after release.
  useEffect(() => {
    const canvas = gl.domElement;
    let lastX: number | null = null;
    let lastMoveAt = 0;

    const down = (event: PointerEvent) => {
      lastX = event.clientX;
      dragging.current = true;
      velocity.current = 0;
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const move = (event: PointerEvent) => {
      if (lastX === null || !spin.current) return;
      const delta = (event.clientX - lastX) * 0.012;
      lastX = event.clientX;
      lastMoveAt = performance.now();
      spin.current.rotation.y += delta;
      velocity.current = delta;
      invalidate();
    };
    const up = () => {
      lastX = null;
      dragging.current = false;
      canvas.style.cursor = "grab";
      // Held still before letting go: no fling.
      if (performance.now() - lastMoveAt > 80) velocity.current = 0;
      invalidate(); // start the spin-down
    };

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, [gl, invalidate]);

  // Spin-down: keeps asking for frames only while there is still motion. Time-based, so
  // it settles in about a second whatever the frame rate (`velocity` is per 60 Hz frame).
  useFrame((_, delta) => {
    if (!spin.current || dragging.current) return;
    if (Math.abs(velocity.current) < 0.001) {
      velocity.current = 0;
      return;
    }
    const frames = Math.min(delta * 60, 4); // clamp after a long pause
    spin.current.rotation.y += velocity.current * frames;
    velocity.current *= Math.pow(0.9, frames);
    invalidate();
  });

  const accent = useMemo(() => new THREE.Color(colors.accent), [colors.accent]);
  const border = useMemo(() => new THREE.Color(colors.border), [colors.border]);

  return (
    // Tilted so the ring reads as an orbit, not a line.
    <group rotation={[0.38, 0, -0.12]}>
      <group ref={spin}>
        {/* Glass core */}
        <mesh>
          <sphereGeometry args={[0.72, 48, 48]} />
          <meshPhysicalMaterial color={accent} emissive={accent} emissiveIntensity={0.35} roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1.02, 1]} />
          <meshBasicMaterial color={accent} wireframe transparent opacity={0.3} toneMapped={false} />
        </mesh>

        {/* Orbit ring: writes no depth, so the chips sitting on it paint over the line */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[RING_RADIUS, 0.01, 8, 160]} />
          <meshBasicMaterial color={border} toneMapped={false} depthWrite={false} />
        </mesh>

        {icons.map((icon, index) => {
          const angle = (index / icons.length) * Math.PI * 2;
          return (
            <IconSprite
              key={icon.id}
              src={icon.src}
              colors={colors}
              position={[Math.cos(angle) * RING_RADIUS, 0, Math.sin(angle) * RING_RADIUS]}
            />
          );
        })}
      </group>
    </group>
  );
}

/** A skill icon on a round chip in the surface colour, always facing the camera. */
function IconSprite({ src, colors, position }: { src: string; colors: SceneColors; position: [number, number, number] }) {
  const { invalidate } = useThree();
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  // Draws the chip and icon onto a canvas once the icon has loaded, and again when the
  // theme changes. The previous texture is freed.
  useEffect(() => {
    let cancelled = false;
    let created: THREE.CanvasTexture | null = null;

    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (cancelled) return;

      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = TEXTURE_SIZE;
      const context = canvas.getContext("2d");
      if (!context) return;

      const centre = TEXTURE_SIZE / 2;
      context.beginPath();
      context.arc(centre, centre, centre - 3, 0, Math.PI * 2);
      context.fillStyle = colors.surface;
      context.fill();
      context.lineWidth = 3;
      context.strokeStyle = colors.border;
      context.stroke();

      // An SVG without width/height can report a 0×0 size (Firefox): treat it as square.
      const size = TEXTURE_SIZE * 0.52;
      const naturalWidth = image.naturalWidth || size;
      const naturalHeight = image.naturalHeight || size;
      const scale = Math.min(size / naturalWidth, size / naturalHeight);
      const width = naturalWidth * scale;
      const height = naturalHeight * scale;
      context.drawImage(image, centre - width / 2, centre - height / 2, width, height);

      created = new THREE.CanvasTexture(canvas);
      created.colorSpace = THREE.SRGBColorSpace;
      setTexture(created);
      invalidate();
    };
    image.src = src;

    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, [src, colors.surface, colors.border, invalidate]);

  if (!texture) return null;

  return (
    <sprite position={position} scale={[ICON_SIZE, ICON_SIZE, 1]}>
      <spriteMaterial map={texture} transparent toneMapped={false} />
    </sprite>
  );
}
