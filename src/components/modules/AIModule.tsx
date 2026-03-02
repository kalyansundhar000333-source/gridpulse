import type { Feeder, AIBaseline } from '@/hooks/useGridSimulation';

interface AIModuleProps {
  riskScore: number;
  baseline: AIBaseline;
  anomalies: Feeder[];
  recommendations: string[];
  assistedMode: boolean;
  trainingMode: boolean;
  operatorConfidence: number;
  fatigueScore: number;
  fatigueExplanation: string[];
}

export function AIModule({ riskScore, baseline, anomalies, recommendations, assistedMode, trainingMode, operatorConfidence, fatigueScore, fatigueExplanation }: AIModuleProps) {
  const riskColor = riskScore <= 30 ? 'var(--neon-green)' : riskScore <= 60 ? 'var(--neon-magenta)' : 'var(--neon-red)';

  return (
    <div className="space-y-4">
      {/* Risk Score */}
      <div className="glass-panel p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="metric-label">Risk Score</span>
          <span className="data-value text-xl font-bold" style={{ color: `hsl(${riskColor})`, textShadow: `0 0 12px hsl(${riskColor} / 0.5)` }}>
            {riskScore}
          </span>
        </div>
        <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${riskScore}%`, backgroundColor: `hsl(${riskColor})`, boxShadow: `0 0 10px hsl(${riskColor} / 0.5)` }}
          />
        </div>
      </div>

      {/* Mode Indicators */}
      <div className="flex gap-2">
        {assistedMode && <span className="font-orbitron text-[8px] px-2.5 py-1 rounded-full bg-primary/10 neon-text-cyan border border-primary/15">ASSISTED MODE</span>}
        {trainingMode && <span className="font-orbitron text-[8px] px-2.5 py-1 rounded-full bg-warning/10 neon-text-green border border-warning/15">TRAINING</span>}
      </div>

      {/* Baseline */}
      <div>
        <span className="panel-title block mb-2">AI Learned Baseline</span>
        <div className="grid grid-cols-2 gap-2">
          <div className="glass-panel p-3">
            <span className="metric-label block">Learned Voltage</span>
            <span className="data-value text-sm text-foreground">{baseline.avgVoltage}V</span>
          </div>
          <div className="glass-panel p-3">
            <span className="metric-label block">Learned Current</span>
            <span className="data-value text-sm text-foreground">{baseline.avgCurrent}A</span>
          </div>
          <div className="glass-panel p-3">
            <span className="metric-label block">Samples</span>
            <span className="data-value text-sm text-foreground">{baseline.samples}</span>
          </div>
          <div className="glass-panel p-3">
            <span className="metric-label block">V Deviation</span>
            <span className="data-value text-sm text-foreground">±{baseline.voltageDeviation}V</span>
          </div>
        </div>
      </div>

      {/* Anomalies */}
      {anomalies.length > 0 && (
        <div>
          <span className="panel-title block mb-2" style={{ color: 'hsl(var(--neon-magenta) / 0.7)' }}>⚠ Anomalies ({anomalies.length})</span>
          {anomalies.map(a => (
            <div key={a.id} className="py-1.5 px-3 rounded-lg bg-secondary/20 border border-neon-magenta/15 mb-1">
              <span className="data-value text-[10px] text-muted-foreground">{a.name}: V={a.voltage}, A={a.current}</span>
            </div>
          ))}
        </div>
      )}

      {/* Operator Metrics */}
      <div>
        <span className="panel-title block mb-2">Operator Intelligence</span>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="glass-panel p-3">
            <span className="metric-label block">Confidence</span>
            <span className="data-value text-sm" style={{ color: operatorConfidence >= 70 ? 'hsl(var(--neon-cyan))' : 'hsl(var(--neon-red))' }}>
              {operatorConfidence}
            </span>
          </div>
          <div className="glass-panel p-3">
            <span className="metric-label block">Fatigue</span>
            <span className="data-value text-sm" style={{ color: fatigueScore <= 30 ? 'hsl(var(--neon-green))' : fatigueScore <= 60 ? 'hsl(var(--neon-magenta))' : 'hsl(var(--neon-red))' }}>
              {fatigueScore}
            </span>
          </div>
        </div>
        <div className="space-y-1">
          {fatigueExplanation.map((e, i) => (
            <div key={i} className="text-[11px] py-1.5 px-2.5 rounded-lg bg-secondary/20 text-foreground/80 border border-border/20 font-rajdhani">{e}</div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div>
        <span className="panel-title block mb-2">AI Recommendations</span>
        {recommendations.map((r, i) => (
          <div key={i} className="text-[11px] text-foreground/80 py-2 px-3 bg-secondary/20 rounded-lg border border-border/20 font-rajdhani mb-1">{r}</div>
        ))}
      </div>

      <div className="pt-2 border-t border-border/20">
        <span className="text-[8px] text-muted-foreground italic font-rajdhani">Deterministic AI • {baseline.samples} samples • All decisions explainable</span>
      </div>
    </div>
  );
}
