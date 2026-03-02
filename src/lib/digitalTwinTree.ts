import { Fault } from "@/contexts/FaultContext";

export type TwinNodeType = "Grid" | "Substation" | "Feeder" | "Transformer" | "Pole" | "Sensor";
export type NodeStatus = "Normal" | "Fault" | "Affected" | "Animating";

export interface TwinNode {
  id: string;
  type: TwinNodeType;
  name: string;
  status: NodeStatus;
  voltage?: number;
  current?: number;
  children?: TwinNode[];
  feederId?: string; // Link to feeder ID for fault mapping
}

// Sample Digital Twin Tree
export const digitalTwinTree: TwinNode = {
  id: "grid-1",
  type: "Grid",
  name: "Utility Grid",
  status: "Normal",
  voltage: 13800,
  children: [
    {
      id: "sub-1",
      type: "Substation",
      name: "Main Substation",
      status: "Normal",
      voltage: 13800,
      children: [
        {
          id: "feeder-101",
          type: "Feeder",
          name: "Feeder F-101",
          status: "Normal",
          voltage: 11500,
          current: 450,
          feederId: "F-101",
          children: [
            {
              id: "tx-11",
              type: "Transformer",
              name: "Transformer T-11",
              status: "Normal",
              voltage: 11500,
              children: [
                {
                  id: "pole-112",
                  type: "Pole",
                  name: "Pole 112",
                  status: "Normal",
                  voltage: 2400,
                  children: [
                    {
                      id: "sensor-a",
                      type: "Sensor",
                      name: "Sensor A",
                      status: "Normal",
                      voltage: 240,
                      current: 120
                    }
                  ]
                },
                {
                  id: "pole-113",
                  type: "Pole",
                  name: "Pole 113",
                  status: "Normal",
                  voltage: 2400,
                  children: [
                    {
                      id: "sensor-b",
                      type: "Sensor",
                      name: "Sensor B",
                      status: "Normal",
                      voltage: 240,
                      current: 95
                    }
                  ]
                }
              ]
            },
            {
              id: "tx-12",
              type: "Transformer",
              name: "Transformer T-12",
              status: "Normal",
              voltage: 11500,
              children: [
                {
                  id: "pole-114",
                  type: "Pole",
                  name: "Pole 114",
                  status: "Normal",
                  voltage: 2400,
                  children: [
                    {
                      id: "sensor-c",
                      type: "Sensor",
                      name: "Sensor C",
                      status: "Normal",
                      voltage: 240,
                      current: 150
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: "feeder-102",
          type: "Feeder",
          name: "Feeder F-102",
          status: "Normal",
          voltage: 11500,
          current: 380,
          feederId: "F-102",
          children: [
            {
              id: "tx-21",
              type: "Transformer",
              name: "Transformer T-21",
              status: "Normal",
              voltage: 11500,
              children: [
                {
                  id: "pole-201",
                  type: "Pole",
                  name: "Pole 201",
                  status: "Normal",
                  voltage: 2400,
                  children: [
                    {
                      id: "sensor-d",
                      type: "Sensor",
                      name: "Sensor D",
                      status: "Normal",
                      voltage: 240,
                      current: 85
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: "feeder-103",
          type: "Feeder",
          name: "Feeder F-103",
          status: "Normal",
          voltage: 11500,
          current: 520,
          feederId: "F-103",
          children: [
            {
              id: "tx-31",
              type: "Transformer",
              name: "Transformer T-31",
              status: "Normal",
              voltage: 11500,
              children: [
                {
                  id: "pole-301",
                  type: "Pole",
                  name: "Pole 301",
                  status: "Normal",
                  voltage: 2400,
                  children: [
                    {
                      id: "sensor-e",
                      type: "Sensor",
                      name: "Sensor E",
                      status: "Normal",
                      voltage: 240,
                      current: 110
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

// Get status color
export function getStatusColor(status: NodeStatus): string {
  switch (status) {
    case "Fault":
      return "#ef4444"; // Red
    case "Affected":
      return "#facc15"; // Yellow
    case "Animating":
      return "#f97316"; // Orange
    default:
      return "#22c55e"; // Green
  }
}

// Get status background color
export function getStatusBgColor(status: NodeStatus): string {
  switch (status) {
    case "Fault":
      return "rgba(239, 68, 68, 0.15)";
    case "Affected":
      return "rgba(250, 204, 21, 0.15)";
    case "Animating":
      return "rgba(249, 115, 22, 0.15)";
    default:
      return "rgba(34, 197, 94, 0.1)";
  }
}

// Update tree with faults from FaultContext
export function updateTreeWithFaults(tree: TwinNode, faults: Fault[]): TwinNode {
  // If no faults, return normal tree
  if (faults.length === 0) {
    return resetTreeToNormal(tree);
  }

  // Helper to update a node and its children
  const updateNode = (node: TwinNode): TwinNode => {
    const updatedChildren = node.children?.map(child => updateNode(child)) || [];
    
    // Check if any child has a fault
    const hasChildFault = updatedChildren.some(child => child.status === "Fault");
    const hasChildAffected = updatedChildren.some(child => child.status === "Fault" || child.status === "Affected");
    
    // Determine node status based on children and fault matching
    let newStatus: NodeStatus = node.status;
    
    // Check if this node's feeder matches any fault
    const matchingFault = faults.find(f => {
      // Extract feeder number from ID (e.g., "F-101" -> 101)
      const feederNum = parseInt(node.feederId?.replace('F-', '')?.replace('feeder-', '') || '0');
      const faultFeederNum = parseInt(f.feeder?.replace('F-', '') || '0');
      return feederNum === faultFeederNum && f.status !== 'Resolved';
    });

    if (matchingFault) {
      newStatus = "Fault";
    } else if (hasChildFault) {
      newStatus = "Affected";
    } else if (hasChildAffected) {
      newStatus = "Affected";
    } else if (node.status !== "Normal" && node.status !== "Animating") {
      newStatus = "Normal";
    }

    return {
      ...node,
      status: newStatus,
      children: updatedChildren
    };
  };

  return updateNode(tree);
}

// Reset tree to all normal status
function resetTreeToNormal(node: TwinNode): TwinNode {
  return {
    ...node,
    status: "Normal" as NodeStatus,
    children: node.children?.map(child => resetTreeToNormal(child)) || []
  };
}
