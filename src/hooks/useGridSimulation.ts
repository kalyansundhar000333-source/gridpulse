import { useState, useCallback, useRef, useEffect, useMemo } from 'react';

// === TYPES ===

export type FaultType = 'OVERLOAD' | 'UNDERVOLT' | 'OVERVOLT' | 'LINE_BREAK';
export type SimSpeed = 'slow' | 'normal' | 'fast';

export interface Feeder {
  id: string;
  name: string;
  voltage: number;
  current: number;
  power: number;
  status: 'normal' | 'fault';
  faultType: FaultType | null;
  baseVoltage: number;
  baseCurrent: number;
}

export interface FaultRecord {
  id: string;
  feederId: string;
  feederName: string;
  faultType: FaultType;
  timestamp: number;
  resolved: boolean;
  resolvedAt?: number;
}

export interface OperatorAction {
  type: string;
  timestamp: number;
  feederId?: string;
}

export interface AIBaseline {
  avgVoltage: number;
  avgCurrent: number;
  samples: number;
  voltageDeviation: number;
  currentDeviation: number;
}

export interface ShiftReport {
  generatedAt: number;
  activeFaults: FaultRecord[];
  recentFaults: FaultRecord[];
  riskScore: number;
  fatigueScore: number;
  gridHealth: number;
  recommendations: string[];
  operatorConfidence: number;
}

const FAULT_TYPES: FaultType[] = ['OVERLOAD', 'UNDERVOLT', 'OVERVOLT', 'LINE_BREAK'];

const SPEED_MS: Record<SimSpeed, number> = { slow: 2000, normal: 1000, fast: 400 };

const INITIAL_FEEDERS: Feeder[] = [
  { id: 'F1', name: 'Feeder Alpha', voltage: 230, current: 120, power: 27600, status: 'normal', faultType: null, baseVoltage: 230, baseCurrent: 120 },
  { id: 'F2', name: 'Feeder Beta', voltage: 228, current: 95, power: 21660, status: 'normal', faultType: null, baseVoltage: 228, baseCurrent: 95 },
  { id: 'F3', name: 'Feeder Gamma', voltage: 231, current: 150, power: 34650, status: 'normal', faultType: null, baseVoltage: 231, baseCurrent: 150 },
  { id: 'F4', name: 'Feeder Delta', voltage: 229, current: 80, power: 18320, status: 'normal', faultType: null, baseVoltage: 229, baseCurrent: 80 },
  { id: 'F5', name: 'Feeder Epsilon', voltage: 232, current: 110, power: 25520, status: 'normal', faultType: null, baseVoltage: 232, baseCurrent: 110 },
  { id: 'F6', name: 'Feeder Zeta', voltage: 227, current: 140, power: 31780, status: 'normal', faultType: null, baseVoltage: 227, baseCurrent: 140 },
];

function clamp(v: number, min: number, max: number) { return Math.max(min, Math.min(max, v)); }
function rand(min: number, max: number) { return min + Math.random() * (max - min); }

export function useGridSimulation() {
  const [feeders, setFeeders] = useState<Feeder[]>(INITIAL_FEEDERS);
  const [faultHistory, setFaultHistory] = useState<FaultRecord[]>([]);
  const [speed, setSpeed] = useState<SimSpeed>('normal');
  const [running, setRunning] = useState(true);
  const [trainingMode, setTrainingMode] = useState(false);
  const [assistedMode, setAssistedMode] = useState(false);
  const [tick, setTick] = useState(0);

  // Operator tracking
  const [operatorActions, setOperatorActions] = useState<OperatorAction[]>([]);
  const sessionStartRef = useRef(Date.now());
  const lastFaultTimeRef = useRef<number | null>(null);
  const [responseTimes, setResponseTimes] = useState<number[]>([]);
  const [missedAlerts, setMissedAlerts] = useState(0);

  // AI baseline
  const [baseline, setBaseline] = useState<AIBaseline>({
    avgVoltage: 229.5, avgCurrent: 115.8, samples: 10,
    voltageDeviation: 2, currentDeviation: 8,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // === SIMULATION TICK ===
  const simulateTick = useCallback(() => {
    setFeeders(prev => prev.map(f => {
      if (f.status === 'fault') return { ...f, power: f.voltage * f.current };
      const voltage = clamp(f.baseVoltage + rand(-3, 3), 210, 250);
      const current = clamp(f.baseCurrent + rand(-5, 5), 20, 300);
      return { ...f, voltage: +voltage.toFixed(1), current: +current.toFixed(1), power: +(voltage * current).toFixed(0) };
    }));
    setTick(t => t + 1);
  }, []);

  // AI learning - update baseline periodically
  useEffect(() => {
    if (tick > 0 && tick % 5 === 0) {
      const normalFeeders = feeders.filter(f => f.status === 'normal');
      if (normalFeeders.length > 0) {
        const avgV = normalFeeders.reduce((s, f) => s + f.voltage, 0) / normalFeeders.length;
        const avgC = normalFeeders.reduce((s, f) => s + f.current, 0) / normalFeeders.length;
        setBaseline(prev => {
          const n = Math.min(prev.samples + 1, 100);
          const newAvgV = (prev.avgVoltage * prev.samples + avgV) / (prev.samples + 1);
          const newAvgC = (prev.avgCurrent * prev.samples + avgC) / (prev.samples + 1);
          const devV = Math.abs(avgV - newAvgV);
          const devC = Math.abs(avgC - newAvgC);
          return {
            avgVoltage: +newAvgV.toFixed(1),
            avgCurrent: +newAvgC.toFixed(1),
            samples: n,
            voltageDeviation: +(prev.voltageDeviation * 0.9 + devV * 0.1).toFixed(2),
            currentDeviation: +(prev.currentDeviation * 0.9 + devC * 0.1).toFixed(2),
          };
        });
      }
    }
  }, [tick, feeders]);

  // Missed alert detection
  useEffect(() => {
    const faultedFeeders = feeders.filter(f => f.status === 'fault');
    if (faultedFeeders.length > 0 && lastFaultTimeRef.current) {
      const elapsed = (Date.now() - lastFaultTimeRef.current) / 1000;
      if (elapsed > 30) setMissedAlerts(m => m + 1);
    }
  }, [tick, feeders]);

  // Simulation interval
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (running) {
      intervalRef.current = setInterval(simulateTick, SPEED_MS[speed]);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, speed, simulateTick]);

  // === FAULT INJECTION ===
  const injectFault = useCallback((feederId?: string, faultType?: FaultType) => {
    const ft = faultType || FAULT_TYPES[Math.floor(Math.random() * FAULT_TYPES.length)];
    setFeeders(prev => {
      const targetId = feederId || (() => {
        const normals = prev.filter(f => f.status === 'normal');
        return normals.length > 0 ? normals[Math.floor(Math.random() * normals.length)].id : null;
      })();
      if (!targetId) return prev;
      return prev.map(f => {
        if (f.id !== targetId) return f;
        let voltage = f.voltage, current = f.current;
        switch (ft) {
          case 'OVERLOAD': current = f.baseCurrent * rand(2, 3); break;
          case 'UNDERVOLT': voltage = f.baseVoltage * rand(0.6, 0.8); break;
          case 'OVERVOLT': voltage = f.baseVoltage * rand(1.2, 1.4); break;
          case 'LINE_BREAK': current = rand(0, 2); voltage = f.baseVoltage * rand(0.3, 0.6); break;
        }
        const record: FaultRecord = {
          id: `${Date.now()}-${f.id}`,
          feederId: f.id,
          feederName: f.name,
          faultType: ft,
          timestamp: Date.now(),
          resolved: false,
        };
        setFaultHistory(h => [record, ...h]);
        lastFaultTimeRef.current = Date.now();
        return { ...f, voltage: +voltage.toFixed(1), current: +current.toFixed(1), power: +(voltage * current).toFixed(0), status: 'fault' as const, faultType: ft };
      });
    });
    logAction('inject_fault', feederId);
  }, []);

  // === FAULT RESOLUTION ===
  const resolveFault = useCallback((feederId: string) => {
    if (lastFaultTimeRef.current) {
      const rt = Date.now() - lastFaultTimeRef.current;
      setResponseTimes(prev => [...prev.slice(-19), rt]);
    }
    setFeeders(prev => prev.map(f => {
      if (f.id !== feederId) return f;
      return { ...f, voltage: f.baseVoltage, current: f.baseCurrent, power: +(f.baseVoltage * f.baseCurrent).toFixed(0), status: 'normal' as const, faultType: null };
    }));
    setFaultHistory(h => h.map(r => r.feederId === feederId && !r.resolved ? { ...r, resolved: true, resolvedAt: Date.now() } : r));
    logAction('resolve_fault', feederId);
  }, []);

  const resolveAllFaults = useCallback(() => {
    feeders.filter(f => f.status === 'fault').forEach(f => resolveFault(f.id));
    logAction('resolve_all');
  }, [feeders, resolveFault]);

  // === OPERATOR LOGGING ===
  const logAction = useCallback((type: string, feederId?: string) => {
    setOperatorActions(prev => [...prev.slice(-99), { type, timestamp: Date.now(), feederId }]);
  }, []);

  // === DERIVED METRICS ===
  const gridHealth = useMemo(() => {
    const normal = feeders.filter(f => f.status === 'normal').length;
    return +((normal / feeders.length) * 100).toFixed(0);
  }, [feeders]);

  const activeFaults = useMemo(() => feeders.filter(f => f.status === 'fault'), [feeders]);

  const riskScore = useMemo(() => {
    const faultRatio = activeFaults.length / feeders.length;
    const avgV = feeders.reduce((s, f) => s + f.voltage, 0) / feeders.length;
    const vDeviation = Math.abs(avgV - baseline.avgVoltage) / baseline.avgVoltage;
    const instability = feeders.reduce((s, f) => s + (f.status === 'fault' ? 20 : Math.abs(f.voltage - f.baseVoltage)), 0) / feeders.length;
    const score = clamp(faultRatio * 50 + vDeviation * 100 + instability * 2, 0, 100);
    return +score.toFixed(0);
  }, [activeFaults, feeders, baseline]);

  const anomalies = useMemo(() => {
    return feeders.filter(f => {
      if (f.status === 'fault') return false;
      const vDev = Math.abs(f.voltage - baseline.avgVoltage);
      const cDev = Math.abs(f.current - baseline.avgCurrent);
      return vDev > baseline.voltageDeviation * 3 || cDev > baseline.currentDeviation * 3;
    });
  }, [feeders, baseline]);

  const operatorConfidence = useMemo(() => {
    const recentActions = operatorActions.filter(a => Date.now() - a.timestamp < 60000);
    const rapidClicks = recentActions.length > 10 ? -20 : 0;
    const riskyActions = recentActions.filter(a => a.type === 'inject_fault').length;
    const riskyPenalty = riskyActions > 3 ? -15 : 0;
    const resolveBonus = recentActions.filter(a => a.type === 'resolve_fault').length * 5;
    return clamp(80 + resolveBonus + rapidClicks + riskyPenalty, 0, 100);
  }, [operatorActions]);

  const sessionDuration = useMemo(() => (Date.now() - sessionStartRef.current) / 1000, [tick]);

  const fatigueScore = useMemo(() => {
    const timeFactor = clamp(sessionDuration / 3600 * 30, 0, 30);
    const avgResponseTime = responseTimes.length > 0 ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length : 0;
    const responseFactor = clamp(avgResponseTime / 1000 * 2, 0, 25);
    const missedFactor = clamp(missedAlerts * 8, 0, 25);
    const recentActions = operatorActions.filter(a => Date.now() - a.timestamp < 30000);
    const rapidFactor = recentActions.length > 15 ? 20 : recentActions.length > 8 ? 10 : 0;
    return clamp(+(timeFactor + responseFactor + missedFactor + rapidFactor).toFixed(0), 0, 100);
  }, [sessionDuration, responseTimes, missedAlerts, operatorActions]);

  const fatigueExplanation = useMemo(() => {
    const parts: string[] = [];
    if (sessionDuration > 1800) parts.push(`Session active for ${(sessionDuration / 60).toFixed(0)}min`);
    if (responseTimes.length > 0) {
      const avg = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length / 1000;
      if (avg > 5) parts.push(`Avg response time: ${avg.toFixed(1)}s`);
    }
    if (missedAlerts > 0) parts.push(`${missedAlerts} missed alert(s)`);
    const recentActions = operatorActions.filter(a => Date.now() - a.timestamp < 30000);
    if (recentActions.length > 8) parts.push('Rapid interaction detected');
    return parts.length > 0 ? parts : ['Operator metrics within normal range'];
  }, [sessionDuration, responseTimes, missedAlerts, operatorActions]);

  // Alert throttling
  const alertLevel = useMemo(() => {
    if (fatigueScore < 30) return 'all' as const;
    if (fatigueScore < 60) return 'medium' as const;
    return 'critical' as const;
  }, [fatigueScore]);

  const alertThrottleReason = useMemo(() => {
    if (alertLevel === 'all') return null;
    if (alertLevel === 'medium') return 'Low-priority alerts hidden — operator fatigue detected (medium)';
    return 'Only critical alerts shown — high operator fatigue detected';
  }, [alertLevel]);

  // Assisted mode auto-activation
  useEffect(() => {
    if (trainingMode || fatigueScore > 70 || riskScore > 80) {
      setAssistedMode(true);
    }
  }, [trainingMode, fatigueScore, riskScore]);

  // Auto-resolve in training + assisted mode
  useEffect(() => {
    if (trainingMode && assistedMode && activeFaults.length > 0) {
      const timer = setTimeout(() => {
        activeFaults.forEach(f => resolveFault(f.id));
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [trainingMode, assistedMode, activeFaults, resolveFault]);

  // AI recommendations
  const aiRecommendations = useMemo(() => {
    const recs: string[] = [];
    if (activeFaults.length > 0) recs.push(`Resolve ${activeFaults.length} active fault(s) immediately`);
    if (anomalies.length > 0) recs.push(`Monitor ${anomalies.length} feeder(s) showing deviation from baseline`);
    if (riskScore > 60) recs.push('Consider load redistribution — risk score elevated');
    if (fatigueScore > 50) recs.push('Operator break recommended — fatigue indicators rising');
    if (riskScore > 80) recs.push('CRITICAL: Immediate intervention required');
    if (recs.length === 0) recs.push('Grid operating within normal parameters');
    return recs;
  }, [activeFaults, anomalies, riskScore, fatigueScore]);

  // Shift handover report
  const generateShiftReport = useCallback((): ShiftReport => {
    return {
      generatedAt: Date.now(),
      activeFaults: faultHistory.filter(f => !f.resolved),
      recentFaults: faultHistory.slice(0, 10),
      riskScore,
      fatigueScore,
      gridHealth,
      recommendations: aiRecommendations,
      operatorConfidence,
    };
  }, [faultHistory, riskScore, fatigueScore, gridHealth, aiRecommendations, operatorConfidence]);

  const exportFaultCSV = useCallback(() => {
    const headers = 'ID,Feeder,Fault Type,Timestamp,Resolved,Resolved At\n';
    const rows = faultHistory.map(f =>
      `${f.id},${f.feederName},${f.faultType},${new Date(f.timestamp).toISOString()},${f.resolved},${f.resolvedAt ? new Date(f.resolvedAt).toISOString() : ''}`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fault-history-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [faultHistory]);

  const totalPower = useMemo(() => feeders.reduce((s, f) => s + f.power, 0), [feeders]);
  const avgVoltage = useMemo(() => +(feeders.reduce((s, f) => s + f.voltage, 0) / feeders.length).toFixed(1), [feeders]);
  const totalCurrent = useMemo(() => +(feeders.reduce((s, f) => s + f.current, 0)).toFixed(1), [feeders]);

  return {
    feeders, faultHistory, speed, setSpeed, running, setRunning,
    trainingMode, setTrainingMode, assistedMode, setAssistedMode,
    injectFault, resolveFault, resolveAllFaults,
    gridHealth, activeFaults, riskScore, anomalies,
    operatorConfidence, fatigueScore, fatigueExplanation,
    alertLevel, alertThrottleReason,
    baseline, aiRecommendations,
    generateShiftReport, exportFaultCSV,
    totalPower, avgVoltage, totalCurrent, tick,
  };
}
