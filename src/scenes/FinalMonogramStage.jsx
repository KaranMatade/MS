import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  BrassFanoosLantern,
  GoldDustAndPetals,
  IslamicPalaceArch3D,
  MughalEnvironment,
  useMonogramTexture,
  useRadialGlowTexture
} from "./shared/Mughal3DPrimitives";

function FinalPalaceBackdrop() {
  const [tex, setTex] = useState(null);
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let active = true;
    let loaded = null;
    loader.load("./assets/palace-sky.jpg", (t) => {
      if (!active) {
        t.dispose();
        return;
      }
      t.colorSpace = THREE.SRGBColorSpace;
      loaded = t;
      setTex(t);
    });
    return () => {
      active = false;
      if (loaded) loaded.dispose();
    };
  }, []);

  if (!tex) return null;
  return (
    <mesh position={[0, 0.25, -7.2]}>
      <planeGeometry args={[17, 9.6]} />
      <meshBasicMaterial map={tex} transparent opacity={0.82} />
    </mesh>
  );
}

function MonogramCrest3D() {
  const crestRef = useRef();
  const sealTex = useMonogramTexture("#5C0D1D", "#E5C67E", "#FFF1C9");
  const glowTex = useRadialGlowTexture("rgba(255,235,175,0.9)", "rgba(196,148,62,0.32)");

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (crestRef.current) {
      crestRef.current.rotation.y = Math.sin(t * 0.65) * 0.22;
      crestRef.current.position.y = 0.25 + Math.sin(t * 1.1) * 0.06;
    }
  });

  return (
    <group ref={crestRef} position={[0, 0.25, 0.2]}>
      <sprite scale={[3.4, 3.4, 1]} position={[0, 0, -0.25]}>
        <spriteMaterial
          map={glowTex}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          opacity={0.62}
        />
      </sprite>

      {/* Outer Gold Filigree Ring */}
      <mesh>
        <torusGeometry args={[0.92, 0.055, 16, 48]} />
        <meshStandardMaterial color="#DFBE76" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh>
        <torusGeometry args={[1.06, 0.02, 12, 48]} />
        <meshStandardMaterial color="#C4943E" metalness={0.88} roughness={0.25} />
      </mesh>

      {/* Embossed Burgundy & Gold Medallion */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.88, 0.88, 0.1, 48]} />
        <meshStandardMaterial map={sealTex} metalness={0.42} roughness={0.28} />
      </mesh>
    </group>
  );
}

function FinalCameraPullBack({ pullRef, isMobile }) {
  useFrame(({ camera, pointer }) => {
    const pullProgress = pullRef ? pullRef.current : 0;
    const baseZ = isMobile ? 5.8 : 5.1;
    const targetZ = baseZ + pullProgress * 2.1;
    camera.position.z += (targetZ - camera.position.z) * 0.06;
    camera.position.x += (pointer.x * 0.3 - camera.position.x) * 0.04;
    camera.position.y += (0.15 + pointer.y * 0.14 - camera.position.y) * 0.04;
    camera.lookAt(0, 0.1, 0);
  });
  return null;
}

export default function FinalMonogramStage({ pullRef, isMobile }) {
  return (
    <Canvas
      dpr={[1, isMobile ? 1.35 : 1.65]}
      camera={{ position: [0, 0.15, 5.1], fov: 45 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#1D050A"]} />
      <fog attach="fog" args={["#1D050A", 6.5, 17]} />

      <ambientLight intensity={0.48} color="#FFE8C2" />
      <directionalLight position={[2, 4, 4]} intensity={1.55} color="#FFDDA0" />
      <MughalEnvironment />
      <FinalCameraPullBack pullRef={pullRef} isMobile={isMobile} />

      <FinalPalaceBackdrop />
      <IslamicPalaceArch3D position={[0, -0.1, -1.5]} scale={1.1} color="#C4943E" />

      <MonogramCrest3D />

      <BrassFanoosLantern
        position={[isMobile ? -1.45 : -2.35, 2.75, 0.25]}
        chainLength={1.0}
        scale={isMobile ? 0.65 : 0.82}
        swayAmp={0.06}
        phase={0.5}
        withPointLight
      />
      <BrassFanoosLantern
        position={[isMobile ? 1.45 : 2.35, 2.75, 0.25]}
        chainLength={1.08}
        scale={isMobile ? 0.65 : 0.82}
        swayAmp={0.065}
        phase={2.2}
        withPointLight
      />

      <GoldDustAndPetals
        dustCount={isMobile ? 60 : 120}
        petalCount={isMobile ? 12 : 24}
        spread={[8, 6, 5]}
        orbitCenter
      />
    </Canvas>
  );
}
