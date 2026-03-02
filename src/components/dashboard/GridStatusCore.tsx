import { useMemo } from 'react';

interface GridStatusCoreProps {
  avgVoltage: number;
  totalCurrent: number;
  totalPower: number;
  gridHealth: number;
  riskScore: number;
}

export function GridStatusCore({ avgVoltage, totalCurrent, totalPower, gridHealth, riskScore }: GridStatusCoreProps) {
  const pulseClass = useMemo(() => {
    if (riskScore > 60) return 'subtle-glow-critical';
    if (riskScore > 30) return 'subtle-glow-warning';
    return 'subtle-glow';
  }, [riskScore]);

  const ringColor = useMemo(() => {
    if (gridHealth >= 80) return 'border-success/50';
    if (gridHealth >= 50) return 'border-warning/50';
    return 'border-critical/50';
  }, [gridHealth]);

  const pulseSpeed = useMemo(() => {
    if (riskScore > 60) return '1.5s';
    if (riskScore > 30) return '2.5s';
    return '4s';
  }, [riskScore]);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative">
        {/* Outer pulse ring */}
        <div
          className={`absolute inset-0 rounded-full border-2 ${ringColor} animate-pulse-ring`}
          style={{ animationDuration: pulseSpeed, margin: '-12px' }}
        />
        {/* Main circle */}
        <div
          className={`relative w-48 h-48 rounded-full border-2 ${ringColor} flex flex-col items-center justify-center glass-panel`}
          style={{ animation: `${pulseClass} ${pulseSpeed} ease-in-out infinite` }}
        >
          <span className="metric-label text-[9px] mb-3">GRID STATUS</span>

          <div className="flex flex-col items-center gap-1.5">
            <div className="flex flex-col items-center">
              <span className="metric-label text-[8px]">Voltage</span>
              <span className="data-value text-lg font-bold text-foreground">{avgVoltage}<span className="text-xs text-muted-foreground ml-0.5">V</span></span>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="metric-label text-[8px]">Current</span>
                <span className="data-value text-sm text-foreground">{totalCurrent.toFixed(0)}<span className="text-[10px] text-muted-foreground ml-0.5">A</span></span>
              </div>
              <div className="flex flex-col items-center">
                <span className="metric-label text-[8px]">Power</span>
                <span className="data-value text-sm text-foreground">{(totalPower / 1000).toFixed(1)}<span className="text-[10px] text-muted-foreground ml-0.5">kW</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
