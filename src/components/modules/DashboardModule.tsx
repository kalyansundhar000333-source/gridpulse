import type { Feeder } from '@/hooks/useGridSimulation';

interface DashboardModuleProps {
  gridHealth: number;
  riskScore: number;
  avgVoltage: number;
  totalCurrent: number;
  totalPower: number;
  feeders: Feeder[];
  operatorConfidence: number;
  fatigueScore: number;
}

export function DashboardModule({ gridHealth, riskScore, avgVoltage, totalCurrent, totalPower, feeders, operatorConfidence, fatigueScore }: DashboardModuleProps) {
  const healthColor = gridHealth >= 80 ? 'var(--neon-cyan)' : gridHealth >= 50 ? '45 100% 55%' : 'var(--neon-red)';

  return (
    <div className="space-y-4">
      {/* Core Metrics */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Grid Health', value: `${gridHealth}%`, color: healthColor },
          { label: 'Risk Score', value: `${riskScore}/100`, color: riskScore <= 30 ? 'var(--neon-green)' : riskScore <= 60 ? 'var(--neon-magenta)' : 'var(--neon-red)' },
          { label: 'Avg Voltage', value: `${avgVoltage}V`, color: 'var(--neon-cyan)' },
          { label: 'Total Power', value: `${(totalPower / 1000).toFixed(1)}kW`, color: 'var(--neon-cyan)' },
          { label: 'Total Current', value: `${totalCurrent.toFixed(0)}A`, color: 'var(--neon-cyan)' },
          { label: 'Confidence', value: `${operatorConfidence}`, color: operatorConfidence >= 70 ? 'var(--neon-cyan)' : 'var(--neon-red)' },
        ].map(m => (
          <div key={m.label} className="glass-panel p-3">
            <span className="metric-label block mb-1">{m.label}</span>
            <span className="data-value text-lg font-bold" style={{ color: `hsl(${m.color})`, textShadow: `0 0 10px hsl(${m.color} / 0.4)` }}>
              {m.value}
            </span>
          </div>
        ))}
      </div>

      {/* Feeder Status */}
      <div>
        <span className="panel-title block mb-2">Feeder Status</span>
        <div className="space-y-1.5">
          {feeders.map(f => (
            <div key={f.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/30 border border-border/20">
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: f.status === 'normal' ? 'hsl(var(--neon-green))' : 'hsl(var(--neon-red))',
                    boxShadow: `0 0 6px ${f.status === 'normal' ? 'hsl(var(--neon-green))' : 'hsl(var(--neon-red))'}`,
                  }}
                />
                <span className="font-rajdhani text-sm text-foreground">{f.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="data-value text-xs text-muted-foreground">{f.voltage}V</span>
                <span className="data-value text-xs text-muted-foreground">{f.current}A</span>
                {f.faultType && (
                  <span className="font-orbitron text-[8px] px-1.5 py-0.5 rounded bg-critical/15 neon-text-red">
                    {f.faultType}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
