import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const MODULES_COUNT = 5;
const ORBIT_RADIUS = 3.5;
const POINTS_PER_LINE = 60;
const ENERGY_PARTICLES_PER_LINE = 4;

/**
 * Soft nervous-system style lines flowing from center core to each button.
 * Organic curves with gentle pulsing — no harsh crackle.
 */
export function ElectricCurrentLines({ visible, coreColor }: { visible: boolean; coreColor: THREE.Color }) {
  const linesRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const lineObjects = useMemo(() => {
    const objects: THREE.Line[] = [];
    for (let i = 0; i < MODULES_COUNT; i++) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(POINTS_PER_LINE * 3);
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({ color: coreColor, transparent: true, opacity: 0.25 });
      objects.push(new THREE.Line(geo, mat));
    }
    return objects;
  }, []);

  const glowObjects = useMemo(() => {
    return lineObjects.map((line) => {
      const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.06 });
      return new THREE.Line(line.geometry, mat);
    });
  }, [lineObjects]);

  const particlePositions = useMemo(() => {
    return new Float32Array(MODULES_COUNT * ENERGY_PARTICLES_PER_LINE * 3);
  }, []);

  const particleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    return geo;
  }, [particlePositions]);

  useFrame((state) => {
    if (!visible) return;
    const t = state.clock.getElapsedTime();
    const angleStep = (Math.PI * 2) / MODULES_COUNT;

    for (let i = 0; i < MODULES_COUNT; i++) {
      (lineObjects[i].material as THREE.LineBasicMaterial).color.copy(coreColor);
    }

    for (let i = 0; i < MODULES_COUNT; i++) {
      // Fixed angle — buttons don't rotate
      const angle = i * angleStep;
      const targetX = Math.cos(angle) * ORBIT_RADIUS;
      const targetZ = Math.sin(angle) * ORBIT_RADIUS;
      const targetY = Math.sin(t * 0.6 + angle) * 0.25 + Math.cos(t * 0.35 + angle * 2) * 0.15;

      const posArr = lineObjects[i].geometry.getAttribute('position') as THREE.BufferAttribute;

      for (let p = 0; p < POINTS_PER_LINE; p++) {
        const frac = p / (POINTS_PER_LINE - 1);

        // Base interpolation from center to target
        let x = targetX * frac;
        let y = targetY * frac;
        let z = targetZ * frac;

        // Organic nervous-system wave — smooth sine curves, no jitter
        const wave = Math.sin(frac * Math.PI); // peaks at midpoint
        const nerveSeed = i * 3.7;

        // Slow, flowing lateral displacement
        const waveX = Math.sin(t * 1.2 + frac * 4.0 + nerveSeed) * wave * 0.18;
        const waveY = Math.cos(t * 0.9 + frac * 3.5 + nerveSeed + 1.5) * wave * 0.12;
        const waveZ = Math.sin(t * 0.7 + frac * 5.0 + nerveSeed + 3.0) * wave * 0.08;

        // Subtle pulse traveling along the nerve
        const pulse = Math.sin(t * 3.0 - frac * 8.0 + i * 1.2) * 0.03 * wave;

        x += waveX + pulse;
        y += waveY + pulse * 0.5;
        z += waveZ;

        posArr.setXYZ(p, x, y, z);
      }
      posArr.needsUpdate = true;

      // Particles flowing along nerve paths
      for (let ep = 0; ep < ENERGY_PARTICLES_PER_LINE; ep++) {
        const speed = 0.3 + ep * 0.08;
        const particleFrac = ((t * speed + ep * 0.25 + i * 0.2) % 1);
        const idx = (i * ENERGY_PARTICLES_PER_LINE + ep) * 3;

        const wave = Math.sin(particleFrac * Math.PI);
        const nerveSeed = i * 3.7;

        let px = targetX * particleFrac;
        let py = targetY * particleFrac;
        let pz = targetZ * particleFrac;

        px += Math.sin(t * 1.2 + particleFrac * 4.0 + nerveSeed) * wave * 0.18;
        py += Math.cos(t * 0.9 + particleFrac * 3.5 + nerveSeed + 1.5) * wave * 0.12;
        pz += Math.sin(t * 0.7 + particleFrac * 5.0 + nerveSeed + 3.0) * wave * 0.08;

        particlePositions[idx] = px;
        particlePositions[idx + 1] = py;
        particlePositions[idx + 2] = pz;
      }
    }

    if (particlesRef.current) {
      (particlesRef.current.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    }
  });

  if (!visible) return null;

  return (
    <group ref={linesRef}>
      {lineObjects.map((obj, i) => (
        <primitive key={i} object={obj} />
      ))}
      {glowObjects.map((obj, i) => (
        <primitive key={`glow-${i}`} object={obj} />
      ))}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          size={0.045}
          color={coreColor}
          transparent
          opacity={0.8}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
