import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FaultState } from '@/lib/faultEngine';

interface EnergyCoreProps {
  gridHealth: number;
  riskScore: number;
  avgVoltage: number;
  totalPower: number;
  fault: FaultState | null;
}

export function EnergyCore({ gridHealth, riskScore, avgVoltage, totalPower, fault }: EnergyCoreProps) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  // Color based on grid health or fault state
  const coreColor = useMemo(() => {
    if (fault) {
      return new THREE.Color(fault.color);
    }
    if (gridHealth >= 80) return new THREE.Color(0x00e5ff); // cyan
    if (gridHealth >= 50) return new THREE.Color(0xe5a000); // amber
    return new THREE.Color(0xff3333); // red
  }, [gridHealth, fault]);

  const pulseSpeed = useMemo(() => {
    if (fault) return 4; // Fast pulse during fault
    if (riskScore > 60) return 3;
    if (riskScore > 30) return 2;
    return 1;
  }, [riskScore, fault]);

  // Increased emissive intensity during fault
  const emissiveIntensity = useMemo(() => {
    return fault ? 2.5 : 0.6;
  }, [fault]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.3;
      coreRef.current.rotation.x = Math.sin(t * 0.2) * 0.1;
      const pulse = 1 + Math.sin(t * pulseSpeed) * 0.05;
      coreRef.current.scale.setScalar(pulse);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 0.5;
      ring1Ref.current.rotation.z = t * 0.2;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = t * 0.4;
      ring2Ref.current.rotation.x = Math.PI * 0.3 + t * 0.15;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = -t * 0.3;
      ring3Ref.current.rotation.y = Math.PI * 0.5 + t * 0.1;
    }

    if (glowRef.current) {
      const glowPulse = 1.8 + Math.sin(t * pulseSpeed) * 0.3;
      glowRef.current.scale.setScalar(glowPulse);
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity = 0.08 + Math.sin(t * pulseSpeed) * 0.04;
    }
  });

  return (
    <group>
      {/* Outer glow sphere */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshBasicMaterial color={coreColor} transparent opacity={0.08} side={THREE.BackSide} />
      </mesh>

      {/* Main core sphere */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.8, 64, 64]} />
        <meshStandardMaterial
          color={coreColor}
          emissive={coreColor}
          emissiveIntensity={emissiveIntensity}
          roughness={0.2}
          metalness={0.8}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Inner bright core */}
      <mesh>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshBasicMaterial color={coreColor} transparent opacity={0.4} />
      </mesh>

      {/* Ring 1 */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.3, 0.02, 16, 100]} />
        <meshBasicMaterial color={coreColor} transparent opacity={0.6} />
      </mesh>

      {/* Ring 2 */}
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.6, 0.015, 16, 100]} />
        <meshBasicMaterial color={coreColor} transparent opacity={0.4} />
      </mesh>

      {/* Ring 3 */}
      <mesh ref={ring3Ref}>
        <torusGeometry args={[1.9, 0.01, 16, 100]} />
        <meshBasicMaterial color={coreColor} transparent opacity={0.25} />
      </mesh>

      {/* Point light from core */}
      <pointLight color={coreColor} intensity={fault ? 4 : 2} distance={15} decay={2} />
    </group>
  );
}
