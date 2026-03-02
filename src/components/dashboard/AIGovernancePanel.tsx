import type { Feeder, AIBaseline } from '@/hooks/useGridSimulation';

interface AIGovernancePanelProps {
  riskScore: number;
  baseline: AIBaseline;
  anomalies: Feeder[];
  recommendations: string[];
  assistedMode: boolean;
  trainingMode: boolean;
}

export function AIGovernancePanel({ riskScore, baseline, anomalies, recommendations, assistedMode, trainingMode }: AIGovernancePanelProps) {
  const riskColor = riskScore <= 30 ? 'hsl(160 100% 45%)' : riskScore <= 60 ? 'hsl(310 100% 60%)' : 'hsl(0 100% 55%)';
  const riskTextClass = riskScore <= 30 ? 'neon-text-green' : riskScore <= 60 ? 'neon-text-magenta' : 'neon-text-red';

  return (
    <div className="glass-panel-magenta p-4 h-full flex flex-col animate-float-slow" style={{ animationDelay: '0.5s' }}>
      <span className="panel-title mb-3" style={{ color: 'hsl(310 100% 60% / 0.7)', textShadow: '0 0 10px hsl(310 100% 60% / 0.3)' }}>AI Governance</span>

      {/* Risk bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="metric-label">Risk Score</span>
          <span className={`data-value text-base font-bold ${riskTextClass}`}>{riskScore}</span>
        </div>
        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${riskScore}%`, backgroundColor: riskColor, boxShadow: `0 0 10px ${riskColor}60` }}
          />
        </div>
      </div>

      {/* Baseline */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-secondary/40 rounded-lg p-2 border border-border/30">
          <span className="metric-label block">Learned V</span>
          <span className="data-value text-sm text-foreground">{baseline.avgVoltage}V</span>
        </div>
        <div className="bg-secondary/40 rounded-lg p-2 border border-border/30">
          <span className="metric-label block">Learned A</span>
          <span className="data-value text-sm text-foreground">{baseline.avgCurrent}A</span>
        </div>
      </div>

      {/* Anomalies */}
      {anomalies.length > 0 && (
        <div className="mb-3">
          <span className="text-[10px] font-rajdhani font-bold neon-text-magenta">⚠ {anomalies.length} Anomal{anomalies.length === 1 ? 'y' : 'ies'}</span>
          <div className="mt-1 space-y-0.5">
            {anomalies.map(a => (
              <span key={a.id} className="text-[10px] text-muted-foreground block font-mono">{a.name}: V={a.voltage}, A={a.current}</span>
            ))}
          </div>
        </div>
      )}

      {/* Mode indicators */}
      <div className="flex gap-2 mb-3">
        {assistedMode && <span className="font-orbitron text-[8px] px-2 py-0.5 rounded-full bg-primary/10 neon-text-cyan border border-primary/15">ASSISTED</span>}
        {trainingMode && <span className="font-orbitron text-[8px] px-2 py-0.5 rounded-full bg-warning/10 neon-text-green border border-warning/15">TRAINING</span>}
      </div>

      {/* Recommendations */}
      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-1">
        <span className="metric-label">Recommendations</span>
        {recommendations.map((r, i) => (
          <div key={i} className="text-[11px] text-foreground/80 py-1.5 px-2.5 bg-secondary/20 rounded-lg border border-border/20 font-rajdhani">
            {r}
          </div>
        ))}
      </div>

      <div className="mt-2 pt-2 border-t border-border/30">
        <span className="text-[8px] text-muted-foreground italic font-rajdhani">
          Deterministic AI • {baseline.samples} samples learned • No hidden restrictions
        </span>
      </div>
    </div>
  );
}
