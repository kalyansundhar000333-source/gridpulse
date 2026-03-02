import { useMemo, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { EnergyCore } from './EnergyCore';
import { OrbitButtons, ModuleId } from './OrbitButtons';
import { Particles } from './Particles';
import { CameraController } from './CameraController';
import { ElectricCurrentLines } from './ElectricCurrentLines';
import { FaultState } from '@/lib/faultEngine';

interface EnergyCoreSceneProps {
  gridHealth: number;
  riskScore: number;
  avgVoltage: number;
  totalPower: number;
  onModuleSelect: (id: ModuleId) => void;
  activeModule: ModuleId | null;
  fault: FaultState | null;
  isFaultActive?: boolean;
}

export function EnergyCoreScene({ 
  gridHealth, 
  riskScore, 
  avgVoltage, 
  totalPower, 
  onModuleSelect, 
  activeModule, 
  fault,
  isFaultActive
}: EnergyCoreSceneProps) {
  const [canvasError, setCanvasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Mark as loaded after a short delay
    const timer = setTimeout(() => setIsLoaded(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const coreColor = useMemo(() => {
    if (fault || isFaultActive) {
      return new THREE.Color(0xff3333);
    }
    if (gridHealth >= 80) return new THREE.Color(0x00e5ff);
    if (gridHealth >= 50) return new THREE.Color(0xe5a000);
    return new THREE.Color(0xff3333);
  }, [gridHealth, fault, isFaultActive]);

  // Fallback UI if Canvas fails
  if (canvasError) {
    return (
      <div 
        className="fixed inset-0 z-0 flex items-center justify-center"
        style={{ background: 'linear-gradient(180deg, #0a0a1a 0%, #050510 100%)' }}
      >
        <div style={{
          textAlign: 'center',
          color: '#00ffff',
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚡</div>
          <h2 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '18px', marginBottom: '8px' }}>
            GRID PULSE
          </h2>
          <p style={{ color: '#888', fontSize: '14px' }}>3D View Unavailable</p>
          <p style={{ color: '#666', fontSize: '12px', marginTop: '20px' }}>
            Grid Health: {gridHealth.toFixed(1)}%
          </p>
          <p style={{ color: '#666', fontSize: '12px' }}>
            Risk Score: {riskScore.toFixed(1)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0">
      {/* Loading indicator */}
      {!isLoaded && (
        <div 
          className="absolute inset-0 flex items-center justify-center z-50"
          style={{ background: '#000' }}
        >
          <div style={{ textAlign: 'center', color: '#00ffff' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              border: '3px solid #333', 
              borderTopColor: '#00ffff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 16px'
            }} />
            <style>{`
              @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
            <p style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '12px' }}>LOADING GRID...</p>
          </div>
        </div>
      )}
      
      <Canvas
        camera={{ position: [0, 1.5, 7], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
        frameloop="always"
        onCreated={() => setIsLoaded(true)}
        onError={(e) => {
          console.error('Canvas error:', e);
          setCanvasError(true);
        }}
      >
        <ambientLight intensity={0.15} />
        <directionalLight position={[5, 5, 5]} intensity={0.3} color={0x8899bb} />

        <CameraController 
          zoomedIn={activeModule !== null} 
          fault={fault}
          isFaultActive={isFaultActive}
        />

        <EnergyCore
          gridHealth={gridHealth}
          riskScore={riskScore}
          avgVoltage={avgVoltage}
          totalPower={totalPower}
          fault={fault}
        />

        <ElectricCurrentLines
          visible={activeModule === null}
          coreColor={coreColor}
        />

        <OrbitButtons
          onSelect={onModuleSelect}
          visible={activeModule === null}
        />

        <Particles fault={fault} />

        <fog attach="fog" args={[0x050510, 5, 25]} />
      </Canvas>
    </div>
  );
}
