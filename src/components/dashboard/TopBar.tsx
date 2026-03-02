import { useMemo } from 'react';
import type { SimSpeed } from '@/hooks/useGridSimulation';
import { useFault } from '@/contexts/FaultContext';
import { useAuth } from '@/contexts/AuthContext';

interface TopBarProps {
  gridHealth: number;
  riskScore: number;
  fatigueScore: number;
  operatorConfidence: number;
  trainingMode: boolean;
  setTrainingMode: (v: boolean) => void;
  assistedMode: boolean;
  speed: SimSpeed;
  setSpeed: (s: SimSpeed) => void;
  running: boolean;
  setRunning: (v: boolean) => void;
}

export function TopBar({
  gridHealth, riskScore, fatigueScore, operatorConfidence,
  trainingMode, setTrainingMode, assistedMode, speed, setSpeed, running, setRunning,
}: TopBarProps) {
  const { activeFaults, resolvedFaults } = useFault();
  const { signOut } = useAuth();
  
  const hasActiveFaults = activeFaults.length > 0;
  const hasResolvedFaults = resolvedFaults.length > 0 && !hasActiveFaults;
  
  const healthColor = useMemo(() => {
    if (hasActiveFaults) return 'neon-text-red';
    if (hasResolvedFaults) return 'neon-text-green';
    return gridHealth >= 80 ? 'neon-text-cyan' : gridHealth >= 50 ? 'neon-text-green' : 'neon-text-red';
  }, [gridHealth, hasActiveFaults, hasResolvedFaults]);
  
  const riskColor = useMemo(() => riskScore <= 30 ? 'neon-text-green' : riskScore <= 60 ? 'neon-text-magenta' : 'neon-text-red', [riskScore]);
  const fatigueColor = useMemo(() => fatigueScore <= 30 ? 'neon-text-green' : fatigueScore <= 60 ? 'neon-text-magenta' : 'neon-text-red', [fatigueScore]);

  return (
    <div className="glass-panel px-5 py-3 flex items-center justify-between flex-wrap gap-3 relative z-10">
      <div className="flex items-center gap-3">
        <div 
          className="w-2 h-2 rounded-full" 
          style={{ 
            backgroundColor: hasActiveFaults ? 'hsl(0 100% 50%)' : hasResolvedFaults ? 'hsl(142 100% 50%)' : 'hsl(190 100% 50%)',
            boxShadow: `0 0 8px ${hasActiveFaults ? 'hsl(0 100% 50% / 0.7)' : hasResolvedFaults ? 'hsl(142 100% 50% / 0.7)' : 'hsl(190 100% 50% / 0.7)'}`,
            animation: hasActiveFaults ? 'pulse 1s infinite' : 'none'
          }} 
        />
        <span className="font-orbitron text-xs font-bold tracking-[0.2em] neon-text-cyan">GRID PULSE ANALYST</span>
        {hasActiveFaults && (
          <span className="font-orbitron text-[8px] font-bold tracking-widest px-2 py-0.5 rounded-full bg-red-500/10 neon-text-red border border-red-500/20 animate-pulse">
            {activeFaults.length} FAULT{activeFaults.length > 1 ? 'S' : ''}
          </span>
        )}
        {hasResolvedFaults && (
          <span className="font-orbitron text-[8px] font-bold tracking-widest px-2 py-0.5 rounded-full bg-green-500/10 neon-text-green border border-green-500/20">
            ALL RESOLVED
          </span>
        )}
        {trainingMode && (
          <span className="font-orbitron text-[8px] font-bold tracking-widest px-2 py-0.5 rounded-full bg-warning/10 neon-text-green border border-warning/20">TRAINING</span>
        )}
        {assistedMode && (
          <span className="font-orbitron text-[8px] font-bold tracking-widest px-2 py-0.5 rounded-full bg-primary/10 neon-text-cyan border border-primary/20">AI ASSIST</span>
        )}
      </div>

      <div className="flex items-center gap-8">
        <MetricChip label="Health" value={`${gridHealth}%`} colorClass={healthColor} />
        <MetricChip label="AI Risk" value={`${riskScore}`} colorClass={riskColor} />
        <MetricChip label="Fatigue" value={`${fatigueScore}`} colorClass={fatigueColor} />
        <MetricChip label="Confidence" value={`${operatorConfidence}`} colorClass="neon-text-cyan" />
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5 mr-1">
          {(['slow', 'normal', 'fast'] as SimSpeed[]).map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`font-orbitron text-[8px] uppercase px-2 py-1 rounded-md transition-all duration-300 tracking-wider ${
                speed === s ? 'bg-primary/15 neon-text-cyan border border-primary/20' : 'text-muted-foreground hover:text-foreground border border-transparent'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <button onClick={() => setRunning(!running)} className="btn-industrial-primary">
          {running ? '⏸ PAUSE' : '▶ RUN'}
        </button>

        <button
          onClick={() => setTrainingMode(!trainingMode)}
          className={`font-orbitron text-[8px] uppercase px-3 py-1.5 rounded-lg font-semibold tracking-widest transition-all duration-300 border ${
            trainingMode
              ? 'bg-warning/10 neon-text-green border-warning/25'
              : 'bg-secondary text-muted-foreground border-border hover:text-foreground hover:border-primary/20'
          }`}
        >
          {trainingMode ? 'TRAINING' : 'LIVE'}
        </button>

        <button
          onClick={signOut}
          className="font-orbitron text-[8px] uppercase px-3 py-1.5 rounded-lg font-semibold tracking-widest transition-all duration-300 border bg-secondary text-muted-foreground border-border hover:text-foreground hover:border-primary/20"
        >
          LOGOUT
        </button>
      </div>
    </div>
  );
}

function MetricChip({ label, value, colorClass }: { label: string; value: string; colorClass: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="metric-label">{label}</span>
      <span className={`data-value text-lg font-bold ${colorClass}`}>{value}</span>
    </div>
  );
}
