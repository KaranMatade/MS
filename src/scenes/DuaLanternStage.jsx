import React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  BrassFanoosLantern,
  GoldDustAndPetals,
  MughalEnvironment
} from "./shared/Mughal3DPrimitives";

function DuaCameraParallax() {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 0.25 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.14 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function DuaLanternStage({ isMobile }) {
  return (
    <Canvas
      dpr={[1, isMobile ? 1.35 : 1.65]}
      camera={{ position: [0, 0, 5.2], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    >
      <ambientLight intensity={0.42} color="#FFE4BA" />
      <directionalLight position={[2, 4, 3]} intensity={1.2} color="#FFD799" />
      <MughalEnvironment />
      <DuaCameraParallax />

      <BrassFanoosLantern
        position={[isMobile ? -1.45 : -2.65, 2.35, -0.3]}
        chainLength={0.95}
        scale={isMobile ? 0.65 : 0.85}
        swayAmp={0.055}
        phase={0.7}
        withPointLight
      />
      <BrassFanoosLantern
        position={[isMobile ? 1.45 : 2.65, 2.35, -0.3]}
        chainLength={1.05}
        scale={isMobile ? 0.65 : 0.85}
        swayAmp={0.055}
        phase={2.9}
        withPointLight
      />

      <GoldDustAndPetals
        dustCount={isMobile ? 45 : 95}
        petalCount={0}
        spread={[9, 6, 4]}
      />
    </Canvas>
  );
}
