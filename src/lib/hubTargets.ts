import { TwinNodeType } from "./digitalTwinTree";

export interface HubTarget {
  x: number;
  y: number;
  z: number;
  label: string;
}

// Camera targets for different node types in the 3D hub
export const hubTargets: Record<TwinNodeType, HubTarget> = {
  Grid: {
    x: 0,
    y: 8,
    z: 20,
    label: "Utility Grid"
  },
  Substation: {
    x: 0,
    y: 5,
    z: 15,
    label: "Main Substation"
  },
  Feeder: {
    x: -4,
    y: 3,
    z: 10,
    label: "Distribution Feeder"
  },
  Transformer: {
    x: 3,
    y: 2,
    z: 7,
    label: "Transformer Unit"
  },
  Pole: {
    x: 5,
    y: 1,
    z: 5,
    label: "Pole Mount"
  },
  Sensor: {
    x: 6,
    y: 0,
    z: 3,
    label: "End Sensor"
  }
};

// Get camera target for a specific node type
export function getHubTarget(type: TwinNodeType): HubTarget {
  return hubTargets[type] || hubTargets.Grid;
}

// Smooth interpolation factor for camera movement
export const CAMERA_LERP_FACTOR = 0.05;
