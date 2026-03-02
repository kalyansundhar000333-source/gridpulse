import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

export type ModuleId = 'dashboard' | 'faults' | 'ai' | 'twin' | 'settings';

interface ModuleButton {
  id: ModuleId;
  label: string;
  icon: string;
  color: string;
}

const MODULES: ModuleButton[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊', color: '#00e5ff' },
  { id: 'faults', label: 'Faults', icon: '⚡', color: '#ff3333' },
  { id: 'ai', label: 'AI', icon: '🤖', color: '#e040fb' },
  { id: 'twin', label: '3D Twin', icon: '🌐', color: '#00e676' },
  { id: 'settings', label: 'Settings', icon: '⚙️', color: '#ffc107' },
];

interface OrbitButtonsProps {
  onSelect: (id: ModuleId) => void;
  visible: boolean;
}

function OrbitButton({ module, angle, onSelect, visible }: { module: ModuleButton; angle: number; onSelect: (id: ModuleId) => void; visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const radius = 3.5;

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    // Fixed position — no rotation, just gentle floating
    groupRef.current.position.x = Math.cos(angle) * radius;
    groupRef.current.position.z = Math.sin(angle) * radius;
    groupRef.current.position.y = Math.sin(t * 0.6 + angle) * 0.25 + Math.cos(t * 0.35 + angle * 2) * 0.15;

    // Fade in/out
    const scale = visible ? (hovered ? 1.2 : 1) : 0;
    groupRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
  });

  return (
    <group ref={groupRef}>
      <Html center distanceFactor={8} style={{ pointerEvents: visible ? 'auto' : 'none' }}>
        <button
          onClick={() => onSelect(module.id)}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="orbit-btn group"
          style={{
            '--btn-color': module.color,
            opacity: visible ? 1 : 0,
            transition: 'all 0.4s ease',
            transform: hovered ? 'scale(1.1)' : 'scale(1)',
          } as React.CSSProperties}
        >
          <span className="text-2xl block mb-1">{module.icon}</span>
          <span className="font-orbitron text-[9px] tracking-widest uppercase" style={{ color: module.color }}>
            {module.label}
          </span>
        </button>
      </Html>
    </group>
  );
}

export function OrbitButtons({ onSelect, visible }: OrbitButtonsProps) {
  const angleStep = (Math.PI * 2) / MODULES.length;

  return (
    <group>
      {MODULES.map((mod, i) => (
        <OrbitButton
          key={mod.id}
          module={mod}
          angle={i * angleStep}
          onSelect={onSelect}
          visible={visible}
        />
      ))}
    </group>
  );
}
