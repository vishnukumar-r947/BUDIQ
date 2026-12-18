
import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function HoloPanel({
  text,
  position,
  color = '#EAAA00',
}: {
  text: string;
  position: [number, number, number];
  color?: string;
}) {
  const panelRef = useRef<THREE.Sprite>(null);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.clearRect(0, 0, 512, 256);

      // Glass panel background
      ctx.fillStyle = 'rgba(58, 15, 52, 0.82)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;

      ctx.beginPath();
      ctx.roundRect(12, 12, 488, 232, 28);
      ctx.fill();
      ctx.stroke();

      // Holographic label
      ctx.font = 'bold 76px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = color;
      ctx.shadowBlur = 22;
      ctx.fillStyle = color;
      ctx.fillText(text, 256, 128);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [text, color]);

  useFrame((state) => {
    if (!panelRef.current) return;

    const time = state.clock.elapsedTime;

    panelRef.current.position.y =
      position[1] + Math.sin(time * 0.8 + position[0] * 2) * 0.06;
  });

  return (
    <sprite
      ref={panelRef}
      position={position}
      scale={[0.75, 0.38, 1]}
    >
      <spriteMaterial
        map={texture}
        transparent
        depthWrite={false}
      />
    </sprite>
  );
}

function FloatingCube({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const cubeEdges = useMemo(() => {
    const geometry = new THREE.BoxGeometry(1.85, 1.85, 1.85);
    return new THREE.EdgesGeometry(geometry);
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;

    if (!reducedMotion) {
      groupRef.current.rotation.y += delta * 0.16;

      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        pointerY * 0.16,
        0.04
      );

      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -pointerX * 0.1,
        0.04
      );

      groupRef.current.position.y =
        Math.sin(state.clock.elapsedTime * 0.7) * 0.07;

      if (coreRef.current) {
        coreRef.current.rotation.y += delta * 0.3;
        coreRef.current.rotation.x += delta * 0.12;
      }
    }

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      reducedMotion ? 0 : pointerX * 0.25,
      0.03
    );

    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      reducedMotion ? 0 : pointerY * 0.18,
      0.03
    );

    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={groupRef}>
      {/* Transparent glass cube */}
      <mesh>
        <boxGeometry args={[1.85, 1.85, 1.85]} />
        <meshPhysicalMaterial
          color="#DDE3E8"
          metalness={0.25}
          roughness={0.12}
          transmission={0.65}
          thickness={0.5}
          transparent
          opacity={0.3}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Marigold cube edges */}
      <lineSegments geometry={cubeEdges}>
        <lineBasicMaterial
          color="#EAAA00"
          transparent
          opacity={0.95}
        />
      </lineSegments>

      {/* Inner metallic cube */}
      <mesh>
        <boxGeometry args={[1.05, 1.05, 1.05]} />
        <meshPhysicalMaterial
          color="#3A0F34"
          metalness={0.8}
          roughness={0.2}
          clearcoat={1}
          emissive="#3A0F34"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* AI energy core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.43, 2]} />
        <meshPhysicalMaterial
          color="#DDE3E8"
          metalness={0.85}
          roughness={0.15}
          clearcoat={1}
          emissive="#EAAA00"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Inner core highlight */}
      <mesh>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshBasicMaterial
          color="#EAAA00"
        />
      </mesh>

      {/* Floating holographic panels */}
      <HoloPanel
        text="AI"
        position={[-1.65, 1.25, 0.25]}
      />

      <HoloPanel
        text="{ }"
        position={[1.65, 1.0, 0.2]}
        color="#DDE3E8"
      />

      <HoloPanel
        text="</>"
        position={[1.7, -1.15, 0.2]}
      />

      <HoloPanel
        text="CODE"
        position={[-1.65, -1.2, 0.25]}
        color="#DDE3E8"
      />

      {/* Soft floating light points */}
      <mesh position={[-1.25, 0.65, 0.9]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color="#EAAA00" />
      </mesh>

      <mesh position={[1.25, -0.65, 0.9]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color="#DDE3E8" />
      </mesh>
    </group>
  );
}

export default function HeroNeuralScene({
  reducedMotion = false,
  theme = 'dark',
}: {
  reducedMotion?: boolean;
  theme?: 'dark' | 'light';
}) {
  return (
    <div
      className="relative h-[340px] w-full sm:h-[380px] lg:h-[410px] min-h-0"
      aria-label="Interactive 3D BUDIQ holographic AI cube"
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 4.5], fov: 42 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <ambientLight
          intensity={theme === 'dark' ? 0.8 : 1.1}
        />

        <directionalLight
          position={[4, 5, 4]}
          intensity={2}
          color="#DDE3E8"
        />

        <pointLight
          position={[-3, 2, 3]}
          intensity={2}
          color="#EAAA00"
        />

        <pointLight
          position={[2, -3, -2]}
          intensity={1.5}
          color="#9E3B90"
        />

        <pointLight
          position={[0, 0, 3]}
          intensity={0.8}
          color="#DDE3E8"
        />

        <FloatingCube reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
