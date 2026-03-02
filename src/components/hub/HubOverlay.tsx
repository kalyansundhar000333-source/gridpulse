import { useFault } from "@/contexts/FaultContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

interface HubOverlayProps {
  gridHealth: number;
  riskScore: number;
  fatigueScore: number;
  trainingMode: boolean;
  assistedMode: boolean;
  activeModule: string | null;
}

export function HubOverlay({ gridHealth, riskScore, fatigueScore, trainingMode, assistedMode, activeModule }: HubOverlayProps) {
  const { activeFaults, resolvedFaults } = useFault();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  
  const hasActiveFaults = activeFaults.length > 0;
  const hasResolvedFaults = resolvedFaults.length > 0 && !hasActiveFaults;

  if (activeModule) return null;

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <>
      {/* Top HUD */}
      <div className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-3"
        style={{ background: 'linear-gradient(180deg, hsl(230 25% 3% / 0.7) 0%, transparent 100%)' }}>
        <div className="flex items-center gap-2">
          <div 
            className="w-2 h-2 rounded-full" 
            style={{ 
              backgroundColor: hasActiveFaults 
                ? 'hsl(0 100% 50%)' 
                : hasResolvedFaults 
                  ? 'hsl(142 100% 50%)' 
                  : gridHealth >= 80 
                    ? 'hsl(190 100% 50%)' 
                    : gridHealth >= 50 
                      ? 'hsl(45 100% 55%)' 
                      : 'hsl(0 100% 50%)',
              boxShadow: `0 0 8px ${hasActiveFaults 
                ? 'hsl(0 100% 50%)' 
                : hasResolvedFaults 
                  ? 'hsl(142 100% 50%)' 
                  : gridHealth >= 80 
                    ? 'hsl(190 100% 50%)' 
                    : 'hsl(0 100% 50%)'}`,
              animation: hasActiveFaults ? 'pulse 1s infinite' : 'none'
            }} 
          />
          <span className="font-orbitron text-[10px] tracking-[0.3em] uppercase neon-text-cyan">
            Grid Pulse Analyst
          </span>
          {hasActiveFaults && (
            <span className="font-orbitron text-[8px] px-2 py-0.5 rounded-full bg-red-500/20 neon-text-red border border-red-500/30 animate-pulse">
              {activeFaults.length} FAULT{activeFaults.length > 1 ? 'S' : ''}
            </span>
          )}
          {hasResolvedFaults && (
            <span className="font-orbitron text-[8px] px-2 py-0.5 rounded-full bg-green-500/20 neon-text-green border border-green-500/30">
              ALL RESOLVED
            </span>
          )}
        </div>

        <div className="flex items-center gap-5">
          <div className="text-center">
            <span className="metric-label block">Health</span>
            <span className="data-value text-xs font-bold" style={{ color: hasActiveFaults ? 'hsl(0 100% 50%)' : hasResolvedFaults ? 'hsl(142 100% 50%)' : gridHealth >= 80 ? 'hsl(190 100% 50%)' : gridHealth >= 50 ? 'hsl(45 100% 55%)' : 'hsl(0 100% 50%)' }}>{gridHealth}%</span>
          </div>
          <div className="text-center">
            <span className="metric-label block">Risk</span>
            <span className="data-value text-xs font-bold" style={{ color: riskScore <= 30 ? 'hsl(142 100% 50%)' : riskScore <= 60 ? 'hsl(320 100% 50%)' : 'hsl(0 100% 50%)' }}>{riskScore}</span>
          </div>
          <div className="text-center">
            <span className="metric-label block">Fatigue</span>
            <span className="data-value text-xs font-bold" style={{ color: fatigueScore <= 30 ? 'hsl(142 100% 50%)' : fatigueScore <= 60 ? 'hsl(320 100% 50%)' : 'hsl(0 100% 50%)' }}>{fatigueScore}</span>
          </div>
          {trainingMode && <span className="font-orbitron text-[8px] px-2 py-0.5 rounded-full bg-warning/10 neon-text-green border border-warning/15">TRAINING</span>}
          {assistedMode && <span className="font-orbitron text-[8px] px-2 py-0.5 rounded-full bg-primary/10 neon-text-cyan border border-primary/15">ASSISTED</span>}
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="font-orbitron text-[10px] px-3 py-1.5 rounded-md uppercase tracking-wider transition-all hover:bg-red-500/20"
            style={{
              background: 'rgba(255, 68, 68, 0.1)',
              border: '1px solid rgba(255, 68, 68, 0.3)',
              color: '#ff4444',
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Bottom label */}
      <div className="fixed bottom-6 left-0 right-0 z-20 text-center">
        <span className="font-orbitron text-[9px] tracking-[0.4em] uppercase text-muted-foreground">
          Immersive Command Mode • Select a Module
        </span>
      </div>
    </>
  );
}
