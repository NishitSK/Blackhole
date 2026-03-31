import React, { useState, useRef, useEffect, useMemo } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Center, Bounds, Stars, Sparkles, Line, Html } from "@react-three/drei";
import { EffectComposer, Bloom, Noise, Vignette } from "@react-three/postprocessing";

const POIS = [
  {
    id: 'intro',
    title: 'Cinematic Intro',
    description: 'Starting from a far wide-angle view to capture the full structure, approaching the black hole.',
    cameraPos: [0, 40, 150],
    target: [0, 0, 0]
  },
  {
    id: 'overview',
    title: 'Overview',
    description: 'A scientifically accurate black hole in deep space. A region of spacetime where gravity is so strong that nothing, not even light, can escape.',
    cameraPos: [0, 15, 60],
    target: [0, 0, 0]
  },
  {
    id: 'event-horizon',
    title: 'Event Horizon',
    description: 'The perfectly dark event horizon. Beyond this boundary of no return, the escape velocity exceeds the speed of light.',
    cameraPos: [0, 1.2, 2.8],
    target: [0, 0, 0]
  },
  {
    id: 'accretion-disk',
    title: 'Accretion Disk & Photon Sphere',
    description: 'A glowing disk of superheated plasma spiraling inward. The visible photon sphere shows light bending due to extreme gravitational lensing.',
    cameraPos: [12, 2, 0],
    target: [0, 0, 0]
  },
  {
    id: 'jets',
    title: 'Relativistic Jets',
    description: 'Powerful relativistic jets shooting out from the poles, driven by the rotating ergosphere distorting spacetime.',
    cameraPos: [0, 50, 40],
    target: [0, 0, 0]
  },
  {
    id: 'free',
    title: 'Free View',
    description: 'Explore freely. Click and drag to orbit, scroll to zoom in and out.',
    cameraPos: null,
    target: null
  }
];

function CameraController({ activePOI, controlsRef }) {
  useFrame((state, delta) => {
    if (activePOI && activePOI.id !== 'free' && activePOI.cameraPos && controlsRef.current) {
      const step = (activePOI.id === 'intro' ? 0.5 : 2.0) * delta;
      state.camera.position.lerp(new THREE.Vector3(...activePOI.cameraPos), step);
      controlsRef.current.target.lerp(new THREE.Vector3(...activePOI.target), step);
      controlsRef.current.update();
    }
  });
  return null;
}

function RelativisticJets({ active }) {
  const group1 = useRef();
  const group2 = useRef();
  const scaleRef = useRef(0);
  
  useFrame((state, delta) => {
    const targetScale = active ? 1 : 0;
    scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, targetScale, delta * 3);

    if (group1.current && group2.current) {
      const pulse = active ? 1 + Math.sin(state.clock.elapsedTime * 20) * 0.05 : 1;
      const finalYScale = scaleRef.current * pulse;
      
      group1.current.scale.set(1, finalYScale, 1);
      group1.current.visible = scaleRef.current > 0.01;

      group2.current.scale.set(1, finalYScale, 1);
      group2.current.visible = scaleRef.current > 0.01;
    }
  });

  return (
    <group>
      <group ref={group1}>
        <mesh position={[0, 20, 0]} renderOrder={2}>
          <cylinderGeometry args={[0.05, 0.4, 40, 32, 1, true]} />
          <meshBasicMaterial color={[0.5, 0.8, 2.0]} transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 20, 0]} renderOrder={2}>
          <cylinderGeometry args={[0.01, 0.1, 40, 32, 1, true]} />
          <meshBasicMaterial color={[1.5, 2.0, 5.0]} transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
      
      <group ref={group2}>
        <mesh position={[0, -20, 0]} rotation={[Math.PI, 0, 0]} renderOrder={2}>
          <cylinderGeometry args={[0.05, 0.4, 40, 32, 1, true]} />
          <meshBasicMaterial color={[0.5, 0.8, 2.0]} transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -20, 0]} rotation={[Math.PI, 0, 0]} renderOrder={2}>
          <cylinderGeometry args={[0.01, 0.1, 40, 32, 1, true]} />
          <meshBasicMaterial color={[1.5, 2.0, 5.0]} transparent opacity={0.15} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

function DiagramPointer({ start, end, label }) {
  return (
    <group>
      <mesh position={start}>
        <sphereGeometry args={[0.015, 16, 16]} />
        <meshBasicMaterial color="white" />
      </mesh>
      <Line points={[start, end]} color="white" lineWidth={1.5} transparent opacity={0.6} />
      <Html position={end} center zIndexRange={[100, 0]}>
        <div style={{
          color: "white", 
          padding: "4px 10px", 
          fontSize: "13px", 
          fontFamily: "sans-serif", 
          background: "rgba(0,0,0,0.7)", 
          borderRadius: "4px", 
          border: "1px solid rgba(255,255,255,0.4)", 
          whiteSpace: "nowrap",
          backdropFilter: "blur(4px)",
          pointerEvents: "none"
        }}>
          {label}
        </div>
      </Html>
    </group>
  )
}

function Annotations({ activePOI }) {
  const visible = activePOI?.id === 'overview' || activePOI?.id === 'free' || activePOI?.id === 'intro';
  if (!visible) return null;

  return (
    <group>
      <DiagramPointer start={[-0.15, 0.42, 0]} end={[-1.8, 1.4, 0]} label="Photon Ring" />
      <DiagramPointer start={[0.3, 0.1, 0.1]} end={[1.8, 1.4, 0]} label="Event Horizon" />
      <DiagramPointer start={[0, 0, 0]} end={[2.1, 0.3, 0]} label="Singularity" />
      <DiagramPointer start={[1.1, -0.05, 0.4]} end={[2.0, -1.0, 0.5]} label="Accretion Disc" />
    </group>
  );
}

function BlackHole({ activePOI }) {
  const { scene } = useGLTF("/blackhole.glb");
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group>
      <group ref={groupRef}>
        <primitive object={scene} scale={1} />
        <RelativisticJets active={activePOI?.id === 'jets'} />
        <Sparkles count={1500} scale={[15, 0.2, 15]} size={2} speed={1} opacity={0.3} color="#ffaa44" />
      </group>
      <Annotations activePOI={activePOI} />
    </group>
  );
}

export default function App() {
  const [activePOI, setActivePOI] = useState(POIS[0]);
  const controlsRef = useRef();

  useEffect(() => {
    if (activePOI.id === 'intro') {
      const timer = setTimeout(() => {
        setActivePOI(POIS[1]);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [activePOI]);

  return (
    <div style={{ width: "100%", height: "100vh", background: "#000", margin: 0, padding: 0, overflow: "hidden", position: "relative" }}>
      <div style={{ position: "absolute", top: 20, left: 20, zIndex: 10, color: "white", fontFamily: "sans-serif", maxWidth: "320px" }}>
        <h1 style={{ margin: "0 0 5px 0", fontSize: "28px", letterSpacing: "2px", textTransform: "uppercase" }}>Singularity</h1>
        <p style={{ margin: "0 0 20px 0", fontSize: "12px", color: "#888", letterSpacing: "1px" }}>ASTROPHYSICS SIMULATION</p>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {POIS.slice(1).map((poi) => (
            <button
              key={poi.id}
              onClick={() => setActivePOI(poi)}
              style={{
                padding: "12px 15px",
                background: activePOI.id === poi.id ? "rgba(255, 255, 255, 0.15)" : "rgba(10, 10, 15, 0.6)",
                border: "1px solid",
                borderColor: activePOI.id === poi.id ? "rgba(255, 255, 255, 0.5)" : "rgba(255, 255, 255, 0.1)",
                color: "white",
                cursor: "pointer",
                textAlign: "left",
                borderRadius: "4px",
                transition: "all 0.3s ease",
                backdropFilter: "blur(4px)",
                fontFamily: "monospace",
                fontSize: "13px",
                letterSpacing: "1px"
              }}
            >
              {poi.title}
            </button>
          ))}
        </div>

        {activePOI && (
          <div style={{ marginTop: "30px", background: "rgba(5, 5, 10, 0.8)", padding: "20px", borderRadius: "4px", borderLeft: "3px solid #ffaa00", backdropFilter: "blur(10px)" }}>
            <h2 style={{ margin: "0 0 10px 0", fontSize: "16px", color: "#ffaa00", textTransform: "uppercase", letterSpacing: "1px" }}>{activePOI.title}</h2>
            <p style={{ margin: 0, fontSize: "13px", lineHeight: "1.6", color: "#ccc" }}>{activePOI.description}</p>
          </div>
        )}
      </div>

      <Canvas camera={{ position: POIS[0].cameraPos, fov: 45, near: 0.1, far: 200000 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.8 }}>
        <color attach="background" args={["#010103"]} />
        <ambientLight intensity={0.05} />
        <Stars radius={300} depth={50} count={10000} factor={8} saturation={1} fade speed={1} />
        <Stars radius={500} depth={100} count={5000} factor={15} saturation={0.5} fade speed={0.5} />

        <Center>
          <BlackHole activePOI={activePOI} />
        </Center>

        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.9} mipmapBlur intensity={0.8} levels={8} />
          <Noise opacity={0.02} />
          <Vignette eskil={false} offset={0.1} darkness={1.5} />
        </EffectComposer>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableZoom={true}
          autoRotate={activePOI.id === 'overview' || activePOI.id === 'intro'}
          autoRotateSpeed={0.5}
          maxDistance={500}
          minDistance={1}
        />

        <CameraController activePOI={activePOI} controlsRef={controlsRef} />
      </Canvas>
    </div>
  );
}
