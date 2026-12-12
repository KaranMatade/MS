import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * Generates a soft radial glow texture in memory (zero network fetch).
 */
export function useRadialGlowTexture(innerColor = "rgba(255,235,175,1)", midColor = "rgba(223,190,118,0.45)") {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.35, midColor);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [innerColor, midColor]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/**
 * Generates a crisp embossed metallic M & S monogram canvas texture for wax seals & crests.
 */
export function useMonogramTexture(bg = "#781226", ringColor = "#DFBE76", textColor = "#F5DFAA") {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createRadialGradient(210, 190, 20, 256, 256, 250);
    grad.addColorStop(0, "#A9223B");
    grad.addColorStop(0.6, bg);
    grad.addColorStop(1, "#3A0610");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 256, 212, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 186, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.save();
    ctx.translate(256, 256);
    // CylinderGeometry cap UV maps canvas -X to world +Y when rotated [PI/2, 0, 0]
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = textColor;
    ctx.font = '600 116px Georgia, "Times New Roman", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("M & S", 0, 4);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [bg, ringColor, textColor]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/**
 * Procedural Studio Environment using Lightformers so brass & gold metals shine with zero HDR fetches.
 */
export function MughalEnvironment() {
  return (
    <Environment resolution={128}>
      <group rotation={[-Math.PI / 3, 0, 0]}>
        <Lightformer form="circle" intensity={3.2} color="#FFE5A3" position={[0, 5, -2]} scale={6} />
        <Lightformer form="rect" intensity={2.2} color="#DFBE76" position={[-5, 2, 2]} scale={[6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.0} color="#C4943E" position={[5, 1, 2]} scale={[6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.4} color="#84182C" position={[0, -4, 3]} scale={8} target={[0, 0, 0]} />
      </group>
    </Environment>
  );
}

/**
 * Hanging 3D Antique Brass Fanoos Lantern with authentic pendulum physics & flickering flame core.
 */
export function BrassFanoosLantern({
  position = [0, 2, 0],
  chainLength = 1.6,
  scale = 1,
  swayAmp = 0.065,
  swaySpeed = 1.35,
  phase = 0,
  dropRef = null,
  withPointLight = false
}) {
  const pivotRef = useRef();
  const flameRef = useRef();
  const haloRef = useRef();
  const glowTex = useRadialGlowTexture("rgba(255,244,195,1)", "rgba(255,188,82,0.42)");

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const dropVal = dropRef ? dropRef.current : 1;
    if (pivotRef.current) {
      pivotRef.current.rotation.z = Math.sin(t * swaySpeed + phase) * swayAmp;
      pivotRef.current.rotation.x = Math.cos(t * swaySpeed * 0.72 + phase) * (swayAmp * 0.45);
      pivotRef.current.position.y = position[1] + (1 - dropVal) * 2.4;
    }
    const flicker = 0.92 + Math.sin(t * 7.5 + phase) * 0.08 + Math.cos(t * 13.1 + phase) * 0.04;
    if (flameRef.current) {
      flameRef.current.scale.setScalar(flicker);
    }
    if (haloRef.current) {
      haloRef.current.scale.setScalar(1.9 * flicker);
    }
  });

  return (
    <group ref={pivotRef} position={position} scale={scale}>
      {/* Suspension Chain */}
      <mesh position={[0, -chainLength / 2, 0]}>
        <cylinderGeometry args={[0.015, 0.015, chainLength, 8]} />
        <meshStandardMaterial color="#C4943E" metalness={0.9} roughness={0.22} />
      </mesh>

      {/* Lantern Body anchored below chain */}
      <group position={[0, -chainLength - 0.55, 0]}>
        {/* Top Ring & Dome */}
        <mesh position={[0, 0.52, 0]}>
          <torusGeometry args={[0.06, 0.015, 10, 20]} />
          <meshStandardMaterial color="#DFBE76" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <coneGeometry args={[0.25, 0.24, 6]} />
          <meshStandardMaterial color="#B5832E" metalness={0.88} roughness={0.26} />
        </mesh>

        {/* Hexagonal Brass Frame Crown & Base */}
        <mesh position={[0, 0.23, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.05, 6]} />
          <meshStandardMaterial color="#DFBE76" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.26, 0]}>
          <cylinderGeometry args={[0.23, 0.2, 0.06, 6]} />
          <meshStandardMaterial color="#DFBE76" metalness={0.9} roughness={0.22} />
        </mesh>

        {/* 6 Vertical Brass Struts */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i * Math.PI) / 3;
          return (
            <mesh key={i} position={[Math.cos(ang) * 0.22, -0.015, Math.sin(ang) * 0.22]}>
              <cylinderGeometry args={[0.016, 0.014, 0.48, 6]} />
              <meshStandardMaterial color="#C4943E" metalness={0.9} roughness={0.24} />
            </mesh>
          );
        })}

        {/* Frosted Warm Amber Glass Core */}
        <mesh position={[0, -0.015, 0]}>
          <cylinderGeometry args={[0.17, 0.14, 0.42, 6]} />
          <meshStandardMaterial
            color="#FFD788"
            emissive="#FFAD3B"
            emissiveIntensity={1.65}
            roughness={0.3}
            transparent
            opacity={0.78}
          />
        </mesh>

        {/* Inner Candle Flame */}
        <mesh ref={flameRef} position={[0, -0.04, 0]}>
          <octahedronGeometry args={[0.075, 1]} />
          <meshBasicMaterial color="#FFF6D6" />
        </mesh>

        {/* Soft Volumetric Bloom Halo Sprite */}
        <sprite ref={haloRef} position={[0, -0.02, 0]} scale={[1.9, 1.9, 1]}>
          <spriteMaterial
            map={glowTex}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            opacity={0.62}
          />
        </sprite>

        {/* Lower Finial */}
        <mesh position={[0, -0.37, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.16, 0.18, 6]} />
          <meshStandardMaterial color="#B5832E" metalness={0.88} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.49, 0]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color="#DFBE76" metalness={0.92} roughness={0.2} />
        </mesh>

        {withPointLight && (
          <pointLight color="#FFBE5C" intensity={2.6} distance={8} decay={2} />
        )}
      </group>
    </group>
  );
}

/**
 * 3D Mughal Palace Archway Frame (pillars + pointed scalloped arch + finials).
 */
export function IslamicPalaceArch3D({ position = [0, 0, 0], scale = 1, color = "#C4943E" }) {
  const archGeo = useMemo(() => {
    const outer = new THREE.Shape();
    outer.moveTo(-2.3, -2.5);
    outer.lineTo(-2.3, 0.9);
    outer.bezierCurveTo(-2.3, 2.35, -0.85, 2.75, 0, 3.35);
    outer.bezierCurveTo(0.85, 2.75, 2.3, 2.35, 2.3, 0.9);
    outer.lineTo(2.3, -2.5);
    outer.lineTo(1.92, -2.5);
    outer.lineTo(1.92, 0.85);
    outer.bezierCurveTo(1.92, 2.02, 0.72, 2.36, 0, 2.92);
    outer.bezierCurveTo(-0.72, 2.36, -1.92, 2.02, -1.92, 0.85);
    outer.lineTo(-1.92, -2.5);
    outer.closePath();

    return new THREE.ExtrudeGeometry(outer, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.035,
      bevelThickness: 0.035
    });
  }, []);

  useEffect(() => () => archGeo.dispose(), [archGeo]);

  return (
    <group position={position} scale={scale}>
      <mesh geometry={archGeo} position={[0, 0, -0.12]}>
        <meshStandardMaterial color={color} metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Left & Right Pillar Bases */}
      {[-2.11, 2.11].map((x, idx) => (
        <mesh key={idx} position={[x, -2.55, 0]}>
          <boxGeometry args={[0.56, 0.28, 0.44]} />
          <meshStandardMaterial color="#8E6723" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Floating Gold Dust Motes + Natural Tumbling Crimson Rose Petals in 3D space.
 */
export function GoldDustAndPetals({
  dustCount = 120,
  petalCount = 26,
  spread = [12, 8, 8],
  orbitCenter = false
}) {
  const dustRef = useRef();
  const petalMeshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const glowTex = useRadialGlowTexture("rgba(255,240,190,1)", "rgba(223,190,118,0.5)");

  // Dust particle positions
  const { dustPositions, dustSpeeds } = useMemo(() => {
    const pos = new Float32Array(dustCount * 3);
    const spd = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread[0];
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
      spd[i] = 0.15 + Math.random() * 0.35;
    }
    return { dustPositions: pos, dustSpeeds: spd };
  }, [dustCount, spread]);

  // Curved rose petal geometry
  const petalGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.12);
    s.bezierCurveTo(0.11, -0.04, 0.12, 0.08, 0, 0.13);
    s.bezierCurveTo(-0.12, 0.08, -0.11, -0.04, 0, -0.12);
    const geo = new THREE.ShapeGeometry(s, 8);
    // Slight natural curl
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      posAttr.setZ(i, (x * x + y * y) * 1.4);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const petalData = useMemo(() => {
    return Array.from({ length: petalCount }, (_, i) => ({
      x: (Math.random() - 0.5) * spread[0],
      y: (Math.random() - 0.5) * spread[1],
      z: (Math.random() - 0.5) * spread[2] * 0.7,
      vy: 0.25 + Math.random() * 0.35,
      sway: 0.4 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.4,
      scale: 0.7 + Math.random() * 0.65,
      angleOffset: (i / Math.max(1, petalCount)) * Math.PI * 2
    }));
  }, [petalCount, spread]);

  useEffect(() => () => petalGeo.dispose(), [petalGeo]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (dustRef.current) {
      const attr = dustRef.current.geometry.attributes.position;
      for (let i = 0; i < dustCount; i++) {
        let y = attr.getY(i) + dustSpeeds[i] * dt * 0.6;
        let x = attr.getX(i) + Math.sin(t * 0.5 + i) * 0.002;
        if (y > spread[1] / 2) y = -spread[1] / 2;
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;
    }

    if (petalMeshRef.current && petalCount > 0) {
      for (let i = 0; i < petalCount; i++) {
        const p = petalData[i];
        if (orbitCenter) {
          const ang = t * 0.28 + p.angleOffset;
          const rad = 2.1 + Math.sin(t * 0.6 + p.phase) * 0.45;
          dummy.position.set(
            Math.cos(ang) * rad,
            Math.sin(t * 0.45 + p.phase) * 1.35,
            Math.sin(ang) * rad * 0.65
          );
        } else {
          p.y -= p.vy * dt;
          if (p.y < -spread[1] / 2) {
            p.y = spread[1] / 2;
            p.x = (Math.random() - 0.5) * spread[0];
          }
          dummy.position.set(
            p.x + Math.sin(t * 1.1 + p.phase) * p.sway,
            p.y,
            p.z
          );
        }
        dummy.rotation.set(
          t * p.rotSpeed,
          t * p.rotSpeed * 0.7 + p.phase,
          Math.sin(t + p.phase) * 0.8
        );
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        petalMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      petalMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={dustCount}
            array={dustPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={glowTex}
          size={0.14}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={0.78}
        />
      </points>

      {petalCount > 0 && (
        <instancedMesh ref={petalMeshRef} args={[petalGeo, null, petalCount]}>
          <meshStandardMaterial
            color="#8D162C"
            roughness={0.55}
            metalness={0.05}
            side={THREE.DoubleSide}
          />
        </instancedMesh>
      )}
    </group>
  );
}
