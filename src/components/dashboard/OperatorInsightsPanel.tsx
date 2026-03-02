interface OperatorInsightsPanelProps {
  operatorConfidence: number;
  fatigueScore: number;
  fatigueExplanation: string[];
}

export function OperatorInsightsPanel({ operatorConfidence, fatigueScore, fatigueExplanation }: OperatorInsightsPanelProps) {
  const confColor = operatorConfidence >= 70 ? 'hsl(190 100% 50%)' : operatorConfidence >= 40 ? 'hsl(310 100% 60%)' : 'hsl(0 100% 55%)';
  const confTextClass = operatorConfidence >= 70 ? 'neon-text-cyan' : operatorConfidence >= 40 ? 'neon-text-magenta' : 'neon-text-red';
  const fatColor = fatigueScore <= 30 ? 'hsl(160 100% 45%)' : fatigueScore <= 60 ? 'hsl(310 100% 60%)' : 'hsl(0 100% 55%)';
  const fatTextClass = fatigueScore <= 30 ? 'neon-text-green' : fatigueScore <= 60 ? 'neon-text-magenta' : 'neon-text-red';

  return (
    <div className="glass-panel p-4 h-full flex flex-col animate-float-slow" style={{ animationDelay: '0.8s' }}>
      <span className="panel-title mb-3">Operator Insights</span>

      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="metric-label">Confidence</span>
          <span className={`data-value text-base font-bold ${confTextClass}`}>{operatorConfidence}</span>
        </div>
        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${operatorConfidence}%`, backgroundColor: confColor, boxShadow: `0 0 10px ${confColor}60` }} />
        </div>
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="metric-label">Fatigue</span>
          <span className={`data-value text-base font-bold ${fatTextClass}`}>{fatigueScore}</span>
        </div>
        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${fatigueScore}%`, backgroundColor: fatColor, boxShadow: `0 0 10px ${fatColor}60` }} />
        </div>
      </div>

      <div className="flex-1">
        <span className="metric-label block mb-1">Fatigue Factors</span>
        <div className="space-y-1">
          {fatigueExplanation.map((e, i) => (
            <div key={i} className="text-[11px] py-1.5 px-2.5 rounded-lg bg-secondary/20 text-foreground/80 border border-border/20 font-rajdhani">
              {e}
            </div>
          ))}
        </div>
      </div>

      {fatigueScore > 70 && (
        <div className="mt-2 pt-2 border-t border-critical/20">
          <span className="text-[10px] neon-text-red font-rajdhani font-bold">
            ⚠ High fatigue — AI Assisted mode active. Shift handover recommended.
          </span>
        </div>
      )}
    </div>
  );
}
