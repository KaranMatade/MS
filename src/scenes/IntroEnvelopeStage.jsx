import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import {
  BrassFanoosLantern,
  GoldDustAndPetals,
  IslamicPalaceArch3D,
  MughalEnvironment,
  useMonogramTexture,
  useRadialGlowTexture
} from "./shared/Mughal3DPrimitives";

/**
 * Generates an embossed ivory invitation card front texture for the 3D emerging card.
 */
function useIvoryCardTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 680;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#FAF6EE";
    ctx.fillRect(0, 0, 512, 680);

    ctx.strokeStyle = "#C4943E";
    ctx.lineWidth = 8;
    ctx.strokeRect(22, 22, 468, 636);

    ctx.strokeStyle = "rgba(196, 148, 62, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 440, 608);

    ctx.fillStyle = "#8E6723";
    ctx.font = "600 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("DAWAT-E-NIKAH", 256, 150);

    ctx.fillStyle = "#631020";
    ctx.font = "italic 48px Georgia, serif";
    ctx.fillText("Miraj Sharif", 256, 290);
    ctx.fillStyle = "#C4943E";
    ctx.font = "italic 30px Georgia, serif";
    ctx.fillText("&", 256, 345);
    ctx.fillStyle = "#631020";
    ctx.font = "italic 48px Georgia, serif";
    ctx.fillText("Shahnaz Shaikh", 256, 405);

    ctx.fillStyle = "#5D4B4E";
    ctx.font = "600 20px Georgia, serif";
    ctx.fillText("27 DECEMBER 2026", 256, 510);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function PalaceBackdropPlane() {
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
    <mesh position={[0, 0.4, -7.8]}>
      <planeGeometry args={[18, 10.2]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

function CrescentMoon3D() {
  const moonRef = useRef();
  const glowTex = useRadialGlowTexture("rgba(255,244,195,0.95)", "rgba(223,190,118,0.28)");

  const crescentGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.62, 0.35 * Math.PI, 1.65 * Math.PI, false);
    shape.absarc(0.24, 0.08, 0.5, 1.52 * Math.PI, 0.48 * Math.PI, true);
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.02,
      bevelThickness: 0.02
    });
  }, []);

  useEffect(() => () => crescentGeo.dispose(), [crescentGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (moonRef.current) {
      moonRef.current.position.y = 2.05 + Math.sin(t * 0.7) * 0.05;
    }
  });

  return (
    <group ref={moonRef} position={[0, 2.05, -4.8]}>
      <mesh geometry={crescentGeo}>
        <meshStandardMaterial
          color="#F7DDA0"
          emissive="#E2AE49"
          emissiveIntensity={1.25}
          metalness={0.65}
          roughness={0.22}
        />
      </mesh>
      <sprite scale={[3.4, 3.4, 1]} position={[-0.08, 0, -0.1]}>
        <spriteMaterial
          map={glowTex}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          opacity={0.55}
        />
      </sprite>
    </group>
  );
}

function OrnateEnvelope3D({ isOpening, onFinishOpen }) {
  const envelopeGroup = useRef();
  const flapPivot = useRef();
  const cardRef = useRef();
  const sealLeftRef = useRef();
  const sealRightRef = useRef();
  const sealGlowRef = useRef();
  const sealTex = useMonogramTexture();
  const cardTex = useIvoryCardTexture();

  // Triangular top flap geometry anchored at y=0 (hinge edge) extending down to -0.78
  const flapGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.18, 0);
    s.lineTo(1.18, 0);
    s.lineTo(0.08, -0.76);
    s.quadraticCurveTo(0, -0.82, -0.08, -0.76);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.02,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.01,
      bevelThickness: 0.01
    });
  }, []);

  useEffect(() => () => flapGeo.dispose(), [flapGeo]);

  // Subtle floating idle breath before opening
  useFrame(({ clock }) => {
    if (!envelopeGroup.current || isOpening) return;
    const t = clock.getElapsedTime();
    envelopeGroup.current.position.y = -1.28 + Math.sin(t * 1.35) * 0.045;
    envelopeGroup.current.rotation.y = Math.sin(t * 0.85) * 0.06;
    envelopeGroup.current.rotation.x = -0.14 + Math.cos(t * 0.9) * 0.025;
  });

  // Trigger physical 3D envelope opening sequence via GSAP
  useEffect(() => {
    if (!isOpening) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onFinishOpen?.();
        }
      });

      // 1. Envelope centers & tilts toward camera
      tl.to(envelopeGroup.current.position, {
        y: -0.32,
        z: 1.15,
        duration: 0.55,
        ease: "power3.out"
      }, 0);
      tl.to(envelopeGroup.current.rotation, {
        x: -0.05,
        y: 0,
        duration: 0.55,
        ease: "power3.out"
      }, 0);

      // 2. Wax seal breaks apart with golden flash
      tl.to(sealGlowRef.current.scale, {
        x: 2.2,
        y: 2.2,
        z: 2.2,
        duration: 0.4,
        ease: "power2.out"
      }, 0.25);
      tl.to(sealGlowRef.current.material, {
        opacity: 0,
        duration: 0.45,
        ease: "power2.out"
      }, 0.3);
      tl.to(sealLeftRef.current.position, {
        x: -0.22,
        y: 0.08,
        z: 0.28,
        duration: 0.45,
        ease: "power2.out"
      }, 0.28);
      tl.to(sealLeftRef.current.rotation, {
        z: 0.45,
        duration: 0.45
      }, 0.28);
      tl.to(sealRightRef.current.position, {
        x: 0.22,
        y: 0.05,
        z: 0.28,
        duration: 0.45,
        ease: "power2.out"
      }, 0.28);
      tl.to(sealRightRef.current.rotation, {
        z: -0.42,
        duration: 0.45
      }, 0.28);
      tl.to([sealLeftRef.current.scale, sealRightRef.current.scale], {
        x: 0.001,
        y: 0.001,
        z: 0.001,
        duration: 0.35,
        ease: "power2.in"
      }, 0.52);

      // 3. Top flap rotates open on physical hinge
      tl.to(flapPivot.current.rotation, {
        x: -2.68,
        duration: 0.65,
        ease: "power2.inOut"
      }, 0.48);

      // 4. Ivory invitation card glides out, rotates to camera, and expands toward viewer
      tl.to(cardRef.current.position, {
        y: 0.65,
        z: 0.28,
        duration: 0.65,
        ease: "power3.out"
      }, 0.85);
      tl.to(cardRef.current.position, {
        y: 0.15,
        z: 2.65,
        duration: 0.65,
        ease: "power2.in"
      }, 1.38);
      tl.to(cardRef.current.scale, {
        x: 2.35,
        y: 2.35,
        z: 2.35,
        duration: 0.65,
        ease: "power2.in"
      }, 1.38);
    });

    return () => ctx.revert();
  }, [isOpening, onFinishOpen]);

  return (
    <group ref={envelopeGroup} position={[0, -1.28, 0.35]} rotation={[-0.14, 0, 0]} scale={0.95}>
      {/* Burgundy Velvet Envelope Back Body */}
      <mesh position={[0, 0, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[2.42, 1.48, 0.08]} />
        <meshStandardMaterial color="#580C1B" roughness={0.72} metalness={0.14} />
      </mesh>

      {/* Gold Embossed Trim Frame */}
      <mesh position={[0, 0, -0.045]}>
        <boxGeometry args={[2.48, 1.54, 0.04]} />
        <meshStandardMaterial color="#C4943E" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Emerging Ivory Invitation Card inside pocket */}
      <mesh ref={cardRef} position={[0, -0.04, 0.015]} scale={[0.92, 0.92, 1]}>
        <boxGeometry args={[2.08, 1.24, 0.025]} />
        <meshStandardMaterial map={cardTex} roughness={0.5} metalness={0.05} />
      </mesh>

      {/* Envelope Front Pocket Panel */}
      <mesh position={[0, -0.14, 0.055]} castShadow>
        <boxGeometry args={[2.38, 1.18, 0.035]} />
        <meshStandardMaterial color="#6A1022" roughness={0.68} metalness={0.18} />
      </mesh>

      {/* Diagonal Gold Accent Ribbons on Pocket */}
      <mesh position={[0, -0.14, 0.076]}>
        <boxGeometry args={[2.22, 1.02, 0.008]} />
        <meshStandardMaterial color="#4A0815" roughness={0.75} metalness={0.12} />
      </mesh>

      {/* Hinged Top Flap */}
      <group ref={flapPivot} position={[0, 0.72, 0.07]}>
        <mesh geometry={flapGeo} position={[0, 0, 0]}>
          <meshStandardMaterial color="#721226" roughness={0.62} metalness={0.22} />
        </mesh>
        {/* Gold Rim on Flap Edge */}
        <mesh position={[0, -0.02, 0.022]}>
          <boxGeometry args={[2.36, 0.028, 0.012]} />
          <meshStandardMaterial color="#DFBE76" metalness={0.92} roughness={0.2} />
        </mesh>

        {/* Physical M&S Wax Seal (split halves for realistic break) */}
        <group position={[0, -0.74, 0.055]}>
          <mesh ref={sealLeftRef} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.27, 0.055, 28, 1, false, Math.PI, Math.PI]} />
            <meshStandardMaterial map={sealTex} metalness={0.35} roughness={0.32} />
          </mesh>
          <mesh ref={sealRightRef} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.27, 0.055, 28, 1, false, 0, Math.PI]} />
            <meshStandardMaterial map={sealTex} metalness={0.35} roughness={0.32} />
          </mesh>
          {/* Gold Ring around Seal */}
          <mesh ref={sealGlowRef} position={[0, 0, 0.02]}>
            <ringGeometry args={[0.24, 0.285, 32]} />
            <meshBasicMaterial color="#DFBE76" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function IntroCameraRig({ isOpening, isMobile }) {
  const { camera, pointer } = useThree();
  const introOffset = useRef({ z: 10.4, y: 0.75 });

  useEffect(() => {
    const targetZ = isMobile ? 6.6 : 5.75;
    const tween = gsap.to(introOffset.current, {
      z: targetZ,
      y: 0.25,
      duration: 2.8,
      ease: "power2.out"
    });
    return () => tween.kill();
  }, [isMobile]);

  useEffect(() => {
    if (!isOpening) return;
    const targetZ = isMobile ? 4.3 : 3.65;
    const tween = gsap.to(introOffset.current, {
      z: targetZ,
      y: -0.05,
      duration: 1.25,
      ease: "power2.inOut"
    });
    return () => tween.kill();
  }, [isOpening, isMobile]);

  useFrame(() => {
    camera.position.z = introOffset.current.z;
    camera.position.y = introOffset.current.y + pointer.y * 0.14;
    camera.position.x += (pointer.x * 0.28 - camera.position.x) * 0.05;
    camera.lookAt(0, isOpening ? -0.12 : 0.08, 0);
  });

  return null;
}

function IntroSceneContent({ isOpening, onFinishOpen, isMobile }) {
  const dropRef = useRef(0);

  useEffect(() => {
    const obj = { p: 0 };
    const tween = gsap.to(obj, {
      p: 1,
      duration: 2.1,
      ease: "power3.out",
      onUpdate: () => {
        dropRef.current = obj.p;
      }
    });
    return () => tween.kill();
  }, []);

  return (
    <>
      <color attach="background" args={["#1D050A"]} />
      <fog attach="fog" args={["#1D050A", 7.5, 19]} />

      <ambientLight intensity={0.48} color="#FFE8C2" />
      <directionalLight position={[2.5, 4.5, 5]} intensity={1.65} color="#FFDDA0" />
      <pointLight position={[0, 1.8, -2]} intensity={1.8} color="#FF9E44" distance={11} />

      <MughalEnvironment />
      <IntroCameraRig isOpening={isOpening} isMobile={isMobile} />

      <PalaceBackdropPlane />
      <CrescentMoon3D />

      {/* Layered Palace Archways for Dolly Depth */}
      <IslamicPalaceArch3D position={[0, 0.25, -1.6]} scale={1.15} color="#C4943E" />
      <IslamicPalaceArch3D position={[0, 0.35, -3.9]} scale={1.45} color="#8E6723" />

      {/* Swaying Pendulum Brass Lanterns */}
      <BrassFanoosLantern
        position={[isMobile ? -1.48 : -2.25, 3.05, 0.45]}
        chainLength={1.15}
        scale={isMobile ? 0.72 : 0.88}
        swayAmp={0.07}
        phase={0.3}
        dropRef={dropRef}
        withPointLight
      />
      <BrassFanoosLantern
        position={[isMobile ? 1.48 : 2.25, 3.05, 0.45]}
        chainLength={1.25}
        scale={isMobile ? 0.72 : 0.88}
        swayAmp={0.075}
        phase={2.4}
        dropRef={dropRef}
        withPointLight
      />

      {/* 3D Gold Dust & Rose Petals */}
      <GoldDustAndPetals
        dustCount={isMobile ? 75 : 150}
        petalCount={isMobile ? 14 : 26}
        spread={[10, 7, 7]}
      />

      {/* 3D Ornate Burgundy Envelope & Wax Seal */}
      <OrnateEnvelope3D isOpening={isOpening} onFinishOpen={onFinishOpen} />
    </>
  );
}

export default function IntroEnvelopeStage({ isOpening, onFinishOpen, isMobile }) {
  return (
    <Canvas
      dpr={[1, isMobile ? 1.4 : 1.75]}
      camera={{ position: [0, 0.75, 10.4], fov: 45, near: 0.1, far: 40 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <IntroSceneContent
        isOpening={isOpening}
        onFinishOpen={onFinishOpen}
        isMobile={isMobile}
      />
    </Canvas>
  );
}
