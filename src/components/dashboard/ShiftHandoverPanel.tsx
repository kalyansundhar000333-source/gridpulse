import { useState, useCallback } from 'react';
import type { ShiftReport } from '@/hooks/useGridSimulation';

interface ShiftHandoverPanelProps {
  generateReport: () => ShiftReport;
}

export function ShiftHandoverPanel({ generateReport }: ShiftHandoverPanelProps) {
  const [report, setReport] = useState<ShiftReport | null>(null);

  const handleGenerate = useCallback(() => setReport(generateReport()), [generateReport]);

  const handleExport = useCallback(() => {
    if (!report) return;
    const lines = [
      'SHIFT HANDOVER REPORT', `Generated: ${new Date(report.generatedAt).toLocaleString()}`, '',
      `GRID HEALTH: ${report.gridHealth}%`, `RISK SCORE: ${report.riskScore}/100`,
      `FATIGUE SCORE: ${report.fatigueScore}/100`, `OPERATOR CONFIDENCE: ${report.operatorConfidence}/100`, '',
      `ACTIVE FAULTS (${report.activeFaults.length}):`,
      ...report.activeFaults.map(f => `  - ${f.feederName}: ${f.faultType}`), '',
      'RECOMMENDATIONS:', ...report.recommendations.map(r => `  - ${r}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `shift-handover-${Date.now()}.txt`; a.click();
    URL.revokeObjectURL(url);
  }, [report]);

  return (
    <div className="glass-panel p-4 h-full flex flex-col animate-float-slow" style={{ animationDelay: '1.1s' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="panel-title">Shift Handover</span>
        <div className="flex gap-1.5">
          <button onClick={handleGenerate} className="btn-industrial-primary">GENERATE</button>
          {report && <button onClick={handleExport} className="btn-industrial">EXPORT</button>}
        </div>
      </div>

      {!report ? (
        <p className="text-xs text-muted-foreground text-center py-8 font-rajdhani">Generate a shift report for incoming operator</p>
      ) : (
        <div className="flex-1 overflow-y-auto scrollbar-thin space-y-2 text-[11px]">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Health', value: `${report.gridHealth}%` },
              { label: 'Risk', value: `${report.riskScore}` },
              { label: 'Fatigue', value: `${report.fatigueScore}` },
              { label: 'Confidence', value: `${report.operatorConfidence}` },
            ].map(s => (
              <div key={s.label} className="bg-secondary/30 rounded-lg p-2 border border-border/20">
                <span className="metric-label block">{s.label}</span>
                <span className="data-value font-bold text-foreground">{s.value}</span>
              </div>
            ))}
          </div>

          <div>
            <span className="metric-label">Active Faults ({report.activeFaults.length})</span>
            {report.activeFaults.length === 0 ? (
              <div className="neon-text-green text-[10px] mt-1 font-rajdhani">No active faults</div>
            ) : report.activeFaults.map(f => (
              <div key={f.id} className="text-foreground/80 py-0.5 font-rajdhani">{f.feederName} — {f.faultType}</div>
            ))}
          </div>

          <div>
            <span className="metric-label">Recommendations</span>
            {report.recommendations.map((r, i) => (
              <div key={i} className="text-foreground/80 py-1 px-2 bg-secondary/20 rounded-lg mt-0.5 font-rajdhani">{r}</div>
            ))}
          </div>

          <div className="text-[8px] text-muted-foreground pt-1 border-t border-border/20 font-mono">
            {new Date(report.generatedAt).toLocaleString()}
          </div>
        </div>
      )}
    </div>
  );
}
