import { useMemo } from 'react';

interface HeartCorePowerProps {
  avgVoltage: number;
  totalCurrent: number;
  totalPower: number;
  gridHealth: number;
  riskScore: number;
}

export function HeartCorePower({ avgVoltage, totalCurrent, totalPower, gridHealth, riskScore }: HeartCorePowerProps) {
  const glowAnim = useMemo(() => {
    if (riskScore > 60) return 'heart-glow-critical';
    if (riskScore > 30) return 'heart-glow-warning';
    return 'heart-glow';
  }, [riskScore]);

  const beatSpeed = useMemo(() => {
    if (riskScore > 60) return '0.8s';
    if (riskScore > 30) return '1.2s';
    return '1.8s';
  }, [riskScore]);

  const ringColor = useMemo(() => {
    if (gridHealth >= 80) return 'hsl(190 100% 50%)';
    if (gridHealth >= 50) return 'hsl(45 100% 55%)';
    return 'hsl(0 100% 55%)';
  }, [gridHealth]);

  const ekgColor = useMemo(() => {
    if (riskScore > 60) return 'hsl(0 100% 55%)';
    if (riskScore > 30) return 'hsl(45 100% 55%)';
    return 'hsl(190 100% 50%)';
  }, [riskScore]);

  return (
    <div className="relative flex flex-col items-center justify-center" id="heart-core">
      {/* Expanding rings */}
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="absolute rounded-full border"
          style={{
            width: 220,
            height: 220,
            borderColor: `${ringColor}`,
            opacity: 0.15,
            animation: `ring-expand 3s ease-out ${i * 1}s infinite`,
          }}
        />
      ))}

      {/* Main heart container */}
      <div
        className="relative rounded-full flex items-center justify-center"
        style={{
          width: 200,
          height: 200,
          animation: `heartbeat ${beatSpeed} ease-in-out infinite, ${glowAnim} ${beatSpeed} ease-in-out infinite`,
          background: `radial-gradient(circle at 40% 35%, hsl(230 20% 14%) 0%, hsl(230 25% 6%) 100%)`,
          border: `2px solid ${ringColor}`,
        }}
      >
        {/* Inner glow */}
        <div
          className="absolute inset-2 rounded-full"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${ringColor}10 0%, transparent 70%)`,
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center gap-1">
          <span className="metric-label" style={{ fontSize: 7 }}>POWER CORE</span>
          
          {/* EKG line */}
          <svg width="120" height="24" viewBox="0 0 120 24" className="my-1">
            <path
              d="M0,12 L20,12 L25,12 L30,4 L35,20 L40,2 L45,22 L50,12 L55,12 L65,12 L70,8 L75,16 L80,12 L120,12"
              fill="none"
              stroke={ekgColor}
              strokeWidth="1.5"
              className="ekg-line"
              style={{ filter: `drop-shadow(0 0 4px ${ekgColor})` }}
            />
          </svg>

          <div className="flex flex-col items-center">
            <span
              className="data-value text-2xl font-bold"
              style={{ color: ringColor, textShadow: `0 0 15px ${ringColor}80` }}
            >
              {avgVoltage}
              <span className="text-xs opacity-60 ml-0.5">V</span>
            </span>
          </div>

          <div className="flex gap-4 mt-1">
            <div className="flex flex-col items-center">
              <span className="metric-label" style={{ fontSize: 6 }}>CURRENT</span>
              <span className="data-value text-xs text-foreground">{totalCurrent.toFixed(0)}<span className="text-[8px] text-muted-foreground">A</span></span>
            </div>
            <div className="flex flex-col items-center">
              <span className="metric-label" style={{ fontSize: 6 }}>POWER</span>
              <span className="data-value text-xs text-foreground">{(totalPower / 1000).toFixed(1)}<span className="text-[8px] text-muted-foreground">kW</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Heart label */}
      <div className="mt-3 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: ringColor, boxShadow: `0 0 6px ${ringColor}` }} />
        <span className="font-orbitron text-[9px] tracking-widest text-muted-foreground uppercase">
          Grid Health {gridHealth}%
        </span>
      </div>
    </div>
  );
}
