import type { Feeder, FaultRecord } from '@/hooks/useGridSimulation';

interface FaultsModuleProps {
  feeders: Feeder[];
  faultHistory: FaultRecord[];
  activeFaults: Feeder[];
  injectFault: () => void;
  resolveFault: (id: string) => void;
  resolveAllFaults: () => void;
  exportFaultCSV: () => void;
  alertLevel: 'all' | 'medium' | 'critical';
  alertThrottleReason: string | null;
}

export function FaultsModule({ feeders, faultHistory, activeFaults, injectFault, resolveFault, resolveAllFaults, exportFaultCSV, alertLevel, alertThrottleReason }: FaultsModuleProps) {
  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={injectFault} className="btn-industrial-danger">⚡ INJECT FAULT</button>
        <button onClick={resolveAllFaults} className="btn-industrial-primary">✓ RESOLVE ALL</button>
        <button onClick={exportFaultCSV} className="btn-industrial">📥 EXPORT CSV</button>
      </div>

      {/* Active faults */}
      {activeFaults.length > 0 && (
        <div>
          <span className="panel-title block mb-2">Active Faults ({activeFaults.length})</span>
          <div className="space-y-1.5">
            {activeFaults.map(f => (
              <div key={f.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-critical/10 border border-critical/20">
                <div>
                  <span className="font-rajdhani text-sm neon-text-red">{f.name}</span>
                  <span className="font-orbitron text-[8px] ml-2 text-muted-foreground">{f.faultType}</span>
                </div>
                <button onClick={() => resolveFault(f.id)} className="btn-industrial-primary text-[8px]">RESOLVE</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alert throttling */}
      {alertThrottleReason && (
        <div className="py-2 px-3 rounded-lg bg-warning/10 border border-warning/20">
          <span className="font-rajdhani text-xs text-warning">{alertThrottleReason}</span>
        </div>
      )}

      {/* History */}
      <div>
        <span className="panel-title block mb-2">Fault History</span>
        <div className="space-y-1">
          {faultHistory.slice(0, 15).map(f => (
            <div key={f.id} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-secondary/20 border border-border/15">
              <div className="flex items-center gap-2">
                <span className="font-rajdhani text-xs text-foreground/80">{f.feederName}</span>
                <span className="font-orbitron text-[8px] text-muted-foreground">{f.faultType}</span>
              </div>
              <div className="flex items-center gap-2">
                {f.resolved ? (
                  <span className="font-orbitron text-[7px] neon-text-green">RESOLVED</span>
                ) : (
                  <span className="font-orbitron text-[7px] neon-text-red">ACTIVE</span>
                )}
                <span className="data-value text-[9px] text-muted-foreground">{new Date(f.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
          {faultHistory.length === 0 && (
            <span className="font-rajdhani text-xs text-muted-foreground">No faults recorded</span>
          )}
        </div>
      </div>
    </div>
  );
}
