import type { SimSpeed } from '@/hooks/useGridSimulation';

interface SettingsModuleProps {
  speed: SimSpeed;
  setSpeed: (s: SimSpeed) => void;
  running: boolean;
  setRunning: (r: boolean) => void;
  trainingMode: boolean;
  setTrainingMode: (t: boolean) => void;
  assistedMode: boolean;
  generateReport: () => any;
}

export function SettingsModule({ speed, setSpeed, running, setRunning, trainingMode, setTrainingMode, assistedMode, generateReport }: SettingsModuleProps) {
  const speeds: SimSpeed[] = ['slow', 'normal', 'fast'];

  const handleExportReport = () => {
    const report = generateReport();
    const lines = [
      'SHIFT HANDOVER REPORT', `Generated: ${new Date(report.generatedAt).toLocaleString()}`, '',
      `GRID HEALTH: ${report.gridHealth}%`, `RISK SCORE: ${report.riskScore}/100`,
      `FATIGUE SCORE: ${report.fatigueScore}/100`, `OPERATOR CONFIDENCE: ${report.operatorConfidence}/100`, '',
      `ACTIVE FAULTS (${report.activeFaults.length}):`,
      ...report.activeFaults.map((f: any) => `  - ${f.feederName}: ${f.faultType}`), '',
      'RECOMMENDATIONS:', ...report.recommendations.map((r: string) => `  - ${r}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `shift-handover-${Date.now()}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Simulation Control */}
      <div>
        <span className="panel-title block mb-3">Simulation Control</span>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-rajdhani text-sm text-foreground">Simulation</span>
            <button
              onClick={() => setRunning(!running)}
              className={running ? 'btn-industrial-primary' : 'btn-industrial-danger'}
            >
              {running ? '⏸ PAUSE' : '▶ RUN'}
            </button>
          </div>

          <div>
            <span className="metric-label block mb-2">Speed</span>
            <div className="flex gap-2">
              {speeds.map(s => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={speed === s ? 'btn-industrial-primary' : 'btn-industrial'}
                >
                  {s.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mode */}
      <div>
        <span className="panel-title block mb-3">Mode</span>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-rajdhani text-sm text-foreground block">Training Mode</span>
              <span className="text-[10px] text-muted-foreground font-rajdhani">AI auto-resolves • Free fault injection</span>
            </div>
            <button
              onClick={() => setTrainingMode(!trainingMode)}
              className={trainingMode ? 'btn-industrial-primary' : 'btn-industrial'}
            >
              {trainingMode ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="font-rajdhani text-sm text-foreground block">Assisted Mode</span>
              <span className="text-[10px] text-muted-foreground font-rajdhani">Auto-activates at high risk/fatigue</span>
            </div>
            <span className={`font-orbitron text-[9px] px-2 py-1 rounded-full ${assistedMode ? 'neon-text-cyan bg-primary/10 border border-primary/15' : 'text-muted-foreground bg-secondary/30 border border-border/20'}`}>
              {assistedMode ? 'ACTIVE' : 'STANDBY'}
            </span>
          </div>
        </div>
      </div>

      {/* Shift Handover */}
      <div>
        <span className="panel-title block mb-3">Shift Handover</span>
        <button onClick={handleExportReport} className="btn-industrial-primary w-full">
          📋 GENERATE & EXPORT REPORT
        </button>
      </div>
    </div>
  );
}
