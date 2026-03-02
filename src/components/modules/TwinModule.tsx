import { useState, useCallback, useEffect } from 'react';
import type { Feeder } from '@/hooks/useGridSimulation';
import DigitalTwinTree from '@/components/DigitalTwinTree';
import { digitalTwinTree, TwinNode, updateTreeWithFaults } from '@/lib/digitalTwinTree';
import { propagateFault } from '@/lib/faultPropagation';
import { useFault } from '@/contexts/FaultContext';

interface TwinModuleProps {
  feeders: Feeder[];
  avgVoltage: number;
  totalCurrent: number;
  totalPower: number;
  gridHealth: number;
  onResolveFault: (id: string) => void;
}

export function TwinModule({ feeders, avgVoltage, totalCurrent, totalPower, gridHealth, onResolveFault }: TwinModuleProps) {
  const [tree, setTree] = useState(digitalTwinTree);
  const [activeTab, setActiveTab] = useState<'tree' | 'feeders'>('tree');
  const { activeFaults } = useFault();

  // Update tree when activeFaults change
  useEffect(() => {
    const updatedTree = updateTreeWithFaults(digitalTwinTree, activeFaults);
    setTree(updatedTree);
  }, [activeFaults]);

  const handleNodeSelect = useCallback((node: TwinNode) => {
    console.log('Selected node:', node);
  }, []);

  const handleFaultTriggered = useCallback((nodeId: string) => {
    setTree(prev => propagateFault(prev, nodeId));
  }, []);

  return (
    <div className="space-y-4">
      {/* Tab Switcher */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('tree')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-orbitron tracking-wider transition-all ${
            activeTab === 'tree' 
              ? 'bg-neon-green/20 text-neon-green border border-neon-green/30' 
              : 'bg-gray-800/50 text-gray-400 border border-gray-700'
          }`}
        >
          🌐 Digital Twin
        </button>
        <button
          onClick={() => setActiveTab('feeders')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-orbitron tracking-wider transition-all ${
            activeTab === 'feeders' 
              ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30' 
              : 'bg-gray-800/50 text-gray-400 border border-gray-700'
          }`}
        >
          ⚡ Feeders
        </button>
      </div>

      {/* Digital Twin Tree View */}
      {activeTab === 'tree' && (
        <div className="h-[400px] overflow-hidden rounded-xl" style={{
          background: 'rgba(10, 10, 30, 0.95)',
          border: '1px solid rgba(34, 197, 94, 0.3)',
        }}>
          <DigitalTwinTree
            tree={tree}
            onSelectNode={handleNodeSelect}
            onFaultTriggered={handleFaultTriggered}
          />
        </div>
      )}

      {/* Feeders View */}
      {activeTab === 'feeders' && (
        <>
          {/* Grid Core Summary */}
          <div className="glass-panel p-4 text-center">
            <span className="metric-label block mb-2">Power Core</span>
            <div className="flex items-center justify-center gap-6">
              <div>
                <span className="data-value text-2xl font-bold neon-text-cyan">{avgVoltage}</span>
                <span className="text-xs text-muted-foreground ml-1">V</span>
              </div>
              <div>
                <span className="data-value text-lg text-foreground">{totalCurrent.toFixed(0)}</span>
                <span className="text-xs text-muted-foreground ml-1">A</span>
              </div>
              <div>
                <span className="data-value text-lg text-foreground">{(totalPower / 1000).toFixed(1)}</span>
                <span className="text-xs text-muted-foreground ml-1">kW</span>
              </div>
            </div>
            <div className="mt-2">
              <span className="font-orbitron text-[9px] text-muted-foreground">Grid Health {gridHealth}%</span>
            </div>
          </div>

          {/* Feeder Cards */}
          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
            {feeders.map(f => {
              const isFault = f.status === 'fault';
              return (
                <div
                  key={f.id}
                  className="p-3 rounded-xl border transition-all duration-300"
                  style={{
                    background: isFault
                      ? 'linear-gradient(135deg, hsl(0 85% 55% / 0.08), hsl(0 85% 55% / 0.03))'
                      : 'linear-gradient(135deg, hsl(230 20% 8% / 0.5), hsl(230 20% 6% / 0.3))',
                    borderColor: isFault ? 'hsl(var(--neon-red) / 0.3)' : 'hsl(var(--border) / 0.3)',
                    boxShadow: isFault ? '0 0 15px hsl(var(--neon-red) / 0.08)' : 'none',
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: isFault ? 'hsl(var(--neon-red))' : 'hsl(var(--neon-green))',
                          boxShadow: `0 0 6px ${isFault ? 'hsl(var(--neon-red))' : 'hsl(var(--neon-green))'}`,
                        }}
                      />
                      <span className="font-orbitron text-[9px] tracking-wider text-foreground">{f.name}</span>
                    </div>
                    {isFault && (
                      <button onClick={() => onResolveFault(f.id)} className="btn-industrial-primary text-[8px]">
                        RESOLVE
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <span className="metric-label block">Voltage</span>
                      <span className="data-value text-sm text-foreground">{f.voltage}V</span>
                    </div>
                    <div>
                      <span className="metric-label block">Current</span>
                      <span className="data-value text-sm text-foreground">{f.current}A</span>
                    </div>
                    <div>
                      <span className="metric-label block">Power</span>
                      <span className="data-value text-sm text-foreground">{(f.power / 1000).toFixed(1)}kW</span>
                    </div>
                  </div>

                  {f.faultType && (
                    <div className="mt-2 pt-2 border-t border-critical/20">
                      <span className="font-orbitron text-[8px] neon-text-red">⚠ {f.faultType}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
