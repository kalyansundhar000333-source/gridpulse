import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FaultState } from '@/lib/faultEngine';

const PARTICLE_COUNT = 200;

interface ParticlesProps {
  fault: FaultState | null;
}

export function Particles({ fault }: ParticlesProps) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 3 + Math.random() * 12;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  const particleColor = useMemo(() => {
    if (fault) {
      return new THREE.Color(fault.color);
    }
    return new THREE.Color(0x00e5ff);
  }, [fault]);

  const particleSpeed = fault ? 0.06 : 0.02;

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.getElapsedTime() * particleSpeed;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={fault ? 0.05 : 0.03}
        color={particleColor}
        transparent
        opacity={fault ? 0.8 : 0.5}
        sizeAttenuation
      />
    </points>
  );
}
