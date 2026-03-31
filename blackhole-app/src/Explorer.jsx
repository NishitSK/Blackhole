import React, { useRef, useMemo, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Center, Stars, Sparkles, Html } from "@react-three/drei";
import { EffectComposer, Bloom, Noise, Vignette } from "@react-three/postprocessing";

const POIS = {
  Overview: { position: [0, 5, 20], lookAt: [0, 0, 0] },
  "Event Horizon": { position: [0, 0.5, 4], lookAt: [0, 0, 0] },
  "Accretion Disk": { position: [0, 2, 8], lookAt: [0, 0, 0] },
  Jets: { position: [0, 10, 0], lookAt: [0, 0, 0] },
};

function BlackHoleModel() {
  const { scene } = useGLTF("/blackhole.glb");
  const jetRef = useRef();

  useMemo(() => {
    scene.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        if (obj.material.name.toLowerCase().includes("core") || obj.name.toLowerCase().includes("core")) {
          obj.material.color.setHex(0x000000);
          obj.material.emissive.setHex(0x000000);
          obj.material.roughness = 1;
          obj.renderOrder = 0;
          obj.material.opacity = 1;
          if (!obj.userData.fixed) obj.userData.fixed = true;
        } else {
          obj.material.transparent = true;
          obj.material.depthWrite = false;
          obj.material.blending = THREE.AdditiveBlending;
          obj.material.side = THREE.DoubleSide;
          obj.material.opacity = 1;
          if (obj.material.emissiveIntensity !== undefined) {
             // For the explorer, force the intensity drastically down so it doesn't look like a sun
             obj.material.emissiveIntensity = 0.5;
          }
        }
      }
    });
  }, [scene]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (jetRef.current) {
        // Pulsate jets slightly
        const scaleY = 1 + Math.sin(t * 10) * 0.1;
        jetRef.current.scale.set(1, scaleY, 1);
    }
  });

  return (
    <group>
      <primitive object={scene} />
      
      {/* Relativistic Jets */}
      <group ref={jetRef}>
        <mesh position={[0, 4, 0]}>
          <cylinderGeometry args={[0.1, 0.5, 8, 32]} />
          <meshBasicMaterial color="#7aa0ff" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -4, 0]} rotation={[Math.PI, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.5, 8, 32]} />
          <meshBasicMaterial color="#7aa0ff" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Hawking Radiation */}
      <Sparkles count={500} scale={[2.5, 2.5, 2.5]} size={1.5} speed={0.4} opacity={0.5} color="#ffffff" />
      
      {/* Annotations */}
      <Html position={[0, 0.35, 0.35]} center distanceFactor={10} zIndexRange={[100, 0]}>
        <div style={{ color: "white", background: "rgba(0,0,0,0.7)", padding: "4px 8px", borderLeft: "2px solid #ffaa00", fontSize: "12px", whiteSpace: "nowrap" }}>
          Event Horizon
        </div>
      </Html>
      <Html position={[2.5, 0, 0]} center distanceFactor={10} zIndexRange={[100, 0]}>
        <div style={{ color: "white", background: "rgba(0,0,0,0.7)", padding: "4px 8px", borderLeft: "2px solid #00aaff", fontSize: "12px", whiteSpace: "nowrap" }}>
          Accretion Disk
        </div>
      </Html>
      <Html position={[0, 3, 0]} center distanceFactor={10} zIndexRange={[100, 0]}>
        <div style={{ color: "white", background: "rgba(0,0,0,0.7)", padding: "4px 8px", borderLeft: "2px solid #7aa0ff", fontSize: "12px", whiteSpace: "nowrap" }}>
          Relativistic Jet
        </div>
      </Html>
    </group>
  );
}

function CameraController({ targetPOI }) {
  const controlsRef = useRef();

  useFrame((state) => {
    if (controlsRef.current && targetPOI) {
      const targetPos = new THREE.Vector3(...targetPOI.position);
      state.camera.position.lerp(targetPos, 0.05);
      controlsRef.current.target.lerp(new THREE.Vector3(...targetPOI.lookAt), 0.05);
      controlsRef.current.update();
    }
  });

  return <OrbitControls ref={controlsRef} enableDamping autoRotate={false} />;
}

export default function Explorer({ onBack }) {
  const [poi, setPoi] = useState("Overview");

  return (
    <div style={{ width: "100%", height: "100vh", background: "#000", overflow: "hidden", position: "relative" }}>
      {/* Sidebar UI */}
      <div style={{ position: "absolute", top: 0, left: 0, width: "300px", height: "100vh", background: "rgba(10, 10, 15, 0.8)", backdropFilter: "blur(10px)", color: "white", padding: "30px", zIndex: 10, borderRight: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column" }}>
        
        <button onClick={onBack} style={{ alignSelf: "flex-start", background: "transparent", color: "#888", border: "none", cursor: "pointer", padding: "0 0 20px 0", fontSize: "14px", display: "flex", alignItems: "center", gap: "5px" }}>
          ← Back to Menu
        </button>

        <h1 style={{ margin: "0 0 10px 0", fontSize: "24px", letterSpacing: "2px", textTransform: "uppercase" }}>Black Hole Explorer</h1>
        <p style={{ margin: "0 0 30px 0", fontSize: "14px", color: "#aaa", lineHeight: "1.5" }}>Interactive scientific breakdown of a supermassive black hole and its fundamental components.</p>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {Object.keys(POIS).map(name => (
            <button
              key={name}
              onClick={() => setPoi(name)}
              style={{
                background: poi === name ? "rgba(255,255,255,0.15)" : "transparent",
                color: "white",
                border: "1px solid rgba(255,255,255,0.2)",
                padding: "12px 15px",
                cursor: "pointer",
                textAlign: "left",
                fontSize: "14px",
                textTransform: "uppercase",
                letterSpacing: "1px",
                transition: "all 0.2s"
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <Canvas camera={{ position: POIS.Overview.position, fov: 45, near: 0.1, far: 100000 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.8 }}>
        <color attach="background" args={["#010103"]} />
        <ambientLight intensity={0.05} />
        <Stars radius={300} depth={50} count={10000} factor={8} saturation={1} fade speed={1} />
        <Stars radius={500} depth={100} count={5000} factor={15} saturation={0.5} fade speed={0.5} />
        
        <Center>
          <BlackHoleModel />
        </Center>

        <CameraController targetPOI={POIS[poi]} />

        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.9} mipmapBlur intensity={0.8} levels={8} />
          <Noise opacity={0.02} />
          <Vignette eskil={false} offset={0.1} darkness={1.5} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}