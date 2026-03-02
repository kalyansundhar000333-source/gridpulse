import { useMemo } from 'react';
import type { Feeder } from '@/hooks/useGridSimulation';

interface FeederPanelProps {
  feeder: Feeder;
  onResolveFault: (id: string) => void;
  floatDelay?: number;
}

export function FeederPanel({ feeder, onResolveFault, floatDelay = 0 }: FeederPanelProps) {
  const isFault = feeder.status === 'fault';

  const borderStyle = useMemo(() => {
    if (isFault) return { borderColor: 'hsl(0 100% 55% / 0.35)', boxShadow: '0 0 20px hsl(0 100% 55% / 0.08)' };
    return {};
  }, [isFault]);

  return (
    <div
      className={`glass-panel p-3 relative z-10 transition-all duration-500 ${isFault ? '' : ''}`}
      style={{
        animation: `float-slow ${4.5 + floatDelay * 0.5}s ease-in-out ${floatDelay * 0.3}s infinite`,
        ...borderStyle,
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${isFault ? 'animate-pulse' : ''}`}
            style={{
              backgroundColor: isFault ? 'hsl(0 100% 55%)' : 'hsl(160 100% 45%)',
              boxShadow: `0 0 8px ${isFault ? 'hsl(0 100% 55% / 0.6)' : 'hsl(160 100% 45% / 0.5)'}`,
            }}
          />
          <span className="font-rajdhani text-sm font-bold text-foreground">{feeder.name}</span>
          <span className="font-mono text-[10px] text-muted-foreground">{feeder.id}</span>
        </div>
        {isFault && (
          <button onClick={() => onResolveFault(feeder.id)} className="btn-industrial-danger">
            RESOLVE
          </button>
        )}
      </div>

      {feeder.faultType && (
        <div className="status-critical text-[9px] mb-2 w-fit font-orbitron tracking-wider">{feeder.faultType.replace('_', ' ')}</div>
      )}

      <div className="grid grid-cols-3 gap-3">
        <DataCell label="Voltage" value={`${feeder.voltage}V`} warn={feeder.voltage < 200 || feeder.voltage > 250} />
        <DataCell label="Current" value={`${feeder.current}A`} warn={feeder.current > 250 || feeder.current < 5} />
        <DataCell label="Power" value={`${(feeder.power / 1000).toFixed(1)}kW`} />
      </div>
    </div>
  );
}

function DataCell({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex flex-col">
      <span className="metric-label">{label}</span>
      <span className={`data-value text-sm font-semibold ${warn ? 'neon-text-red' : 'text-foreground'}`}>{value}</span>
    </div>
  );
}
