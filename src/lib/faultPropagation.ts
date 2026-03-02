import { TwinNode, NodeStatus } from "./digitalTwinTree";

// Propagate fault from a node up to the root
export function propagateFault(node: TwinNode, faultNodeId: string): TwinNode {
  if (node.id === faultNodeId) {
    return { ...node, status: "Fault" };
  }

  if (!node.children || node.children.length === 0) {
    return node;
  }

  let hasFaultChild = false;
  let hasAffectedChild = false;

  const updatedChildren = node.children.map((child) => {
    const updated = propagateFault(child, faultNodeId);
    if (updated.status === "Fault") {
      hasFaultChild = true;
    }
    if (updated.status === "Affected" || updated.status === "Fault") {
      hasAffectedChild = true;
    }
    return updated;
  });

  let newStatus: NodeStatus = "Normal";
  if (hasFaultChild) {
    newStatus = "Affected";
  }

  return {
    ...node,
    status: newStatus,
    children: updatedChildren,
  };
}

// Find path from root to a specific node
export function findPathToNode(
  node: TwinNode,
  targetId: string,
  path: string[] = []
): string[] | null {
  const newPath = [...path, node.id];

  if (node.id === targetId) {
    return newPath;
  }

  if (node.children) {
    for (const child of node.children) {
      const result = findPathToNode(child, targetId, newPath);
      if (result) {
        return result;
      }
    }
  }

  return null;
}

// Get all fault nodes from tree
export function getAllFaultNodes(node: TwinNode): TwinNode[] {
  const faults: TwinNode[] = [];

  if (node.status === "Fault") {
    faults.push(node);
  }

  if (node.children) {
    for (const child of node.children) {
      faults.push(...getAllFaultNodes(child));
    }
  }

  return faults;
}

// Get all affected nodes from tree
export function getAllAffectedNodes(node: TwinNode): TwinNode[] {
  const affected: TwinNode[] = [];

  if (node.status === "Affected") {
    affected.push(node);
  }

  if (node.children) {
    for (const child of node.children) {
      affected.push(...getAllAffectedNodes(child));
    }
  }

  return affected;
}

// Animate fault propagation with delay
export async function animateFaultPropagation(
  path: string[],
  setNodeStatus: (id: string, status: NodeStatus) => void,
  delayMs: number = 500
): Promise<void> {
  // Start from the fault node (last in path) and propagate up
  for (let i = path.length - 1; i >= 0; i--) {
    const nodeId = path[i];
    const isFaultNode = i === path.length - 1;

    // Set as animating first
    setNodeStatus(nodeId, "Animating");

    // Wait for animation
    await new Promise((resolve) => setTimeout(resolve, delayMs));

    // Set final status
    if (isFaultNode) {
      setNodeStatus(nodeId, "Fault");
    } else {
      setNodeStatus(nodeId, "Affected");
    }
  }
}

// Reset all nodes to normal
export function resetTree(node: TwinNode): TwinNode {
  const resetNode: TwinNode = {
    ...node,
    status: "Normal",
  };

  if (node.children) {
    resetNode.children = node.children.map(resetTree);
  }

  return resetNode;
}
