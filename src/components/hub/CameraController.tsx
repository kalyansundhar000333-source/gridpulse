import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FaultState } from '@/lib/faultEngine';
import { CAMERA_LERP_FACTOR } from '@/lib/hubTargets';

interface CameraControllerProps {
  zoomedIn: boolean;
  fault: FaultState | null;
  isFaultActive?: boolean;
}

const HUB_POS = new THREE.Vector3(0, 1.5, 7);
const ZOOM_POS = new THREE.Vector3(0, 0.5, 3.5);
const LOOK_AT = new THREE.Vector3(0, 0, 0);

export function CameraController({ zoomedIn, fault, isFaultActive }: CameraControllerProps) {
  const { camera } = useThree();

  useFrame(() => {
    let target: THREE.Vector3;
    
    if (zoomedIn) {
      target = ZOOM_POS;
    } else {
      target = HUB_POS;
    }
    
    camera.position.lerp(target, CAMERA_LERP_FACTOR);
    
    // Camera shake during fault
    if (fault || isFaultActive) {
      const shakeIntensity = 0.015;
      camera.position.x += (Math.random() - 0.5) * shakeIntensity;
      camera.position.y += (Math.random() - 0.5) * shakeIntensity;
    }
    
    // Smooth look-at
    camera.lookAt(LOOK_AT);
  });

  return null;
}
