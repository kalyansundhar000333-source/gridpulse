import { useState, useCallback } from "react";
import { TwinNode, NodeStatus, getStatusColor, getStatusBgColor } from "@/lib/digitalTwinTree";
import { findPathToNode, animateFaultPropagation } from "@/lib/faultPropagation";

interface TreeNodeProps {
  node: TwinNode;
  depth: number;
  onSelect: (node: TwinNode) => void;
  expandedNodes: Set<string>;
  toggleExpand: (id: string) => void;
}

function TreeNodeComponent({ node, depth, onSelect, expandedNodes, toggleExpand }: TreeNodeProps) {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedNodes.has(node.id);

  const getNodeIcon = (type: string) => {
    switch (type) {
      case "Grid":
        return "⚡";
      case "Substation":
        return "🏛️";
      case "Feeder":
        return "🔌";
      case "Transformer":
        return "🔄";
      case "Pole":
        return "📡";
      case "Sensor":
        return "📊";
      default:
        return "•";
    }
  };

  const statusColor = getStatusColor(node.status);
  const statusBg = getStatusBgColor(node.status);

  return (
    <div className="select-none">
      <div
        className={`flex items-center gap-2 py-1.5 px-2 rounded cursor-pointer transition-all duration-200 hover:scale-[1.01]`}
        style={{
          marginLeft: `${depth * 16}px`,
          background: statusBg,
          borderLeft: `3px solid ${statusColor}`,
        }}
        onClick={() => onSelect(node)}
      >
        {/* Expand/Collapse Button */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleExpand(node.id);
            }}
            className="w-4 h-4 flex items-center justify-center text-xs text-gray-400 hover:text-white transition-colors"
          >
            {isExpanded ? "▼" : "▶"}
          </button>
        ) : (
          <span className="w-4" />
        )}

        {/* Node Icon */}
        <span className="text-sm">{getNodeIcon(node.type)}</span>

        {/* Node Name */}
        <span
          className="font-medium text-sm flex-1"
          style={{ color: statusColor }}
        >
          {node.name}
        </span>

        {/* Status Badge */}
        <span
          className="px-2 py-0.5 rounded text-[10px] uppercase font-bold"
          style={{
            background: `${statusColor}20`,
            color: statusColor,
          }}
        >
          {node.status}
        </span>

        {/* Voltage/Current Info */}
        {node.voltage && (
          <span className="text-xs text-gray-500 font-mono">
            {node.voltage}V
          </span>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="relative">
          {/* Vertical connector line */}
          <div
            className="absolute border-l border-gray-700"
            style={{
              left: `${depth * 16 + 8}px`,
              top: "0",
              height: "100%",
            }}
          />
          {node.children!.map((child) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              depth={depth + 1}
              onSelect={onSelect}
              expandedNodes={expandedNodes}
              toggleExpand={toggleExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface DigitalTwinTreeProps {
  tree: TwinNode;
  onSelectNode: (node: TwinNode) => void;
  onFaultTriggered?: (nodeId: string) => void;
}

export default function DigitalTwinTree({
  tree,
  onSelectNode,
  onFaultTriggered,
}: DigitalTwinTreeProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set([tree.id, "sub-1", "feeder-101", "tx-11"])
  );
  const [animatingPath, setAnimatingPath] = useState<string[]>([]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleSelectNode = useCallback(
    async (node: TwinNode) => {
      // If there's an animation in progress, don't allow new selection
      if (animatingPath.length > 0) return;

      // If fault is triggered, animate propagation
      if (node.status === "Normal" && onFaultTriggered) {
        // Find path to this node
        const path = findPathToNode(tree, node.id);
        if (path) {
          setAnimatingPath(path);

          // Animate the fault propagation
          const setNodeStatus = (id: string, status: NodeStatus) => {
            // This would update the tree state - simplified for demo
            console.log(`Setting ${id} to ${status}`);
          };

          await animateFaultPropagation(path, setNodeStatus, 400);
          setAnimatingPath([]);
          onFaultTriggered(node.id);
        }
      }

      onSelectNode(node);
    },
    [tree, onSelectNode, onFaultTriggered, animatingPath]
  );

  // Count stats
  const countByStatus = (node: TwinNode) => {
    const stats = { normal: 0, affected: 0, fault: 0 };
    if (node.status === "Normal") stats.normal++;
    else if (node.status === "Affected") stats.affected++;
    else if (node.status === "Fault") stats.fault++;

    if (node.children) {
      node.children.forEach((child) => {
        const childStats = countByStatus(child);
        stats.normal += childStats.normal;
        stats.affected += childStats.affected;
        stats.fault += childStats.fault;
      });
    }
    return stats;
  };

  const stats = countByStatus(tree);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h3 className="font-orbitron text-sm text-cyan-400 mb-3">
          🌳 Digital Twin Tree
        </h3>

        {/* Stats */}
        <div className="flex gap-2 text-xs">
          <span
            className="px-2 py-1 rounded"
            style={{ background: "rgba(34, 197, 94, 0.15)", color: "#22c55e" }}
          >
            ✓ {stats.normal} Normal
          </span>
          <span
            className="px-2 py-1 rounded"
            style={{ background: "rgba(250, 204, 21, 0.15)", color: "#facc15" }}
          >
            ⚠ {stats.affected} Affected
          </span>
          <span
            className="px-2 py-1 rounded"
            style={{ background: "rgba(239, 68, 68, 0.15)", color: "#ef4444" }}
          >
            ⚡ {stats.fault} Fault
          </span>
        </div>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-auto p-2">
        <TreeNodeComponent
          node={tree}
          depth={0}
          onSelect={handleSelectNode}
          expandedNodes={expandedNodes}
          toggleExpand={toggleExpand}
        />
      </div>

      {/* Legend */}
      <div className="p-3 border-t border-gray-700 text-xs text-gray-500">
        <p className="mb-1">Click node to inspect • Green = Normal • Yellow = Affected • Red = Fault</p>
      </div>
    </div>
  );
}
