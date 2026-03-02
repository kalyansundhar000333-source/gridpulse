import type { FaultRecord } from '@/hooks/useGridSimulation';

interface FaultHistoryPanelProps {
  faultHistory: FaultRecord[];
  onExportCSV: () => void;
  alertLevel: 'all' | 'medium' | 'critical';
  alertThrottleReason: string | null;
}

export function FaultHistoryPanel({ faultHistory, onExportCSV, alertLevel, alertThrottleReason }: FaultHistoryPanelProps) {
  const filtered = faultHistory.slice(0, 10).filter(f => {
    if (alertLevel === 'all') return true;
    if (alertLevel === 'medium') return f.faultType !== 'UNDERVOLT';
    return f.faultType === 'OVERLOAD' || f.faultType === 'LINE_BREAK';
  });

  return (
    <div className="glass-panel p-4 h-full flex flex-col animate-float-slow" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="panel-title">Fault History</span>
        <button onClick={onExportCSV} className="btn-industrial">EXPORT CSV</button>
      </div>

      {alertThrottleReason && (
        <div className="text-[10px] bg-warning/8 rounded-lg px-2.5 py-1.5 mb-2 border border-warning/15 neon-text-green">
          ⚡ {alertThrottleReason}
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-1.5">
        {filtered.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6 font-rajdhani">No faults recorded</p>
        ) : (
          filtered.map(f => (
            <div key={f.id} className="flex items-center justify-between text-[11px] py-2 px-2.5 rounded-lg bg-secondary/30 border border-border/50">
              <div className="flex items-center gap-2">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: f.resolved ? 'hsl(160 100% 45%)' : 'hsl(0 100% 55%)',
                    boxShadow: `0 0 6px ${f.resolved ? 'hsl(160 100% 45% / 0.5)' : 'hsl(0 100% 55% / 0.5)'}`,
                  }}
                />
                <span className="text-muted-foreground font-mono text-[10px]">{new Date(f.timestamp).toLocaleTimeString()}</span>
                <span className="text-foreground font-semibold font-rajdhani">{f.feederName}</span>
              </div>
              <span className={`font-mono text-[9px] font-bold tracking-wider ${f.resolved ? 'neon-text-green' : 'neon-text-red'}`}>
                {f.faultType}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
