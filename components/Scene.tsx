"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid } from "@react-three/drei";

export default function Scene({ spec }: { spec: any }) {
  return (
    <Canvas camera={{ position: [4, 4, 4], fov: 50 }} style={{ height: "500px", background: "#0a0a0a" }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
      <directionalLight position={[-5, 3, -5]} intensity={0.3} color="#4a90d9" />
      <Grid args={[20, 20]} cellColor="#333" sectionColor="#555" fadeDistance={15} position={[0, -1, 0]} />
      <OrbitControls />
      {spec?.primitives?.map((p: any) => (
        <PrimitiveMesh key={p.id} primitive={p} />
      ))}
    </Canvas>
  );
}

function PrimitiveMesh({ primitive }: { primitive: any }) {
  const { type, params, position = [0, 0, 0], rotation = [0, 0, 0], color = "#4a90d9" } = primitive;

  if (type === "cylinder") {
    return (
      <mesh position={position} rotation={rotation as [number, number, number]}>
        <cylinderGeometry args={[params.radius || 1, params.radius || 1, params.height || 0.5, 32]} />
        <meshStandardMaterial color={color} metalness={0.4} roughness={0.4} />
      </mesh>
    );
  }

  if (type === "box") {
    return (
      <mesh position={position} rotation={rotation as [number, number, number]}>
        <boxGeometry args={[params.width || 1, params.height || 1, params.depth || 1]} />
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.5} />
      </mesh>
    );
  }

  if (type === "sphere") {
    return (
      <mesh position={position}>
        <sphereGeometry args={[params.radius || 0.5, 32, 32]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.4} />
      </mesh>
    );
  }

  if (type === "prism") {
    return (
      <mesh position={position} rotation={rotation as [number, number, number]}>
        <cylinderGeometry args={[0, Math.max(params.width || 1, params.depth || 1) / 1.4, params.height || 1, 3]} />
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.5} />
      </mesh>
    );
  }

  if (type === "cone") {
    return (
      <mesh position={position} rotation={rotation as [number, number, number]}>
        <coneGeometry args={[params.radius || 0.5, params.height || 1, 32]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.4} />
      </mesh>
    );
  }

  if (type === "torus") {
    return (
      <mesh position={position} rotation={rotation as [number, number, number]}>
        <torusGeometry args={[params.radius || 0.5, params.tube || 0.15, 16, 32]} />
        <meshStandardMaterial color={color} metalness={0.4} roughness={0.4} />
      </mesh>
    );
  }

  if (type === "tube") {
    return (
      <mesh position={position} rotation={rotation as [number, number, number]}>
        <cylinderGeometry args={[params.radius || 0.5, params.radius || 0.5, params.height || 1, 32, 1, true]} />
        <meshStandardMaterial color={color} metalness={0.4} roughness={0.4} side={2} />
      </mesh>
    );
  }

  return null;
}