import { createContext, useState, useCallback, ReactNode, useContext, useMemo } from "react";
import { faultReasons, faultSeverityMap } from "@/lib/faultEngine";
import { ieeeData, severityColors } from "@/lib/ieeeFaultMap";

export type FaultStatus = 'Active' | 'UnderReview' | 'Resolved';

export interface Fault {
  id: number;
  feeder: string;
  reason: string;
  timestamp: Date;
  time: Date;
  color: string;
  severity: string;
  confidence: 'high' | 'medium' | 'low';
  status: FaultStatus;
  // IEEE data
  ieeeStandard: string;
  classification: string;
  diagnosticBasis: string;
  recommendedAction: string;
  iecStandard: string;
  protection: string;
  // Resolution tracking
  resolvedAt?: Date;
  repairDuration?: number; // in seconds
  operatorAction?: string;
}

interface FaultContextType {
  faults: Fault[];
  activeFaults: Fault[];
  resolvedFaults: Fault[];
  triggerFault: (faultData?: Partial<Fault>) => void;
  resolveFault: (id: number) => void;
  resolveAllFaults: () => void;
  requestResolve: (id: number) => void;
  confirmResolve: (id: number, action?: string) => void;
  selectedFault: Fault | null;
  setSelectedFault: (fault: Fault | null) => void;
  generatePDFReport: () => void;
  getFaultById: (id: number) => Fault | undefined;
  getAuditLog: () => { id: number; feeder: string; reason: string; status: FaultStatus; timestamp: Date; }[];
}

export const FaultContext = createContext<FaultContextType | null>(null);

export function FaultProvider({ children }: { children: ReactNode }) {
  const [faults, setFaults] = useState<Fault[]>([]);
  const [selectedFault, setSelectedFault] = useState<Fault | null>(null);

  // Computed values
  const activeFaults = useMemo(() => 
    faults.filter(f => f.status === 'Active' || f.status === 'UnderReview'), 
    [faults]
  );
  
  const resolvedFaults = useMemo(() => 
    faults.filter(f => f.status === 'Resolved'), 
    [faults]
  );

  const triggerFault = useCallback((faultData?: Partial<Fault>) => {
    const reason = faultReasons[Math.floor(Math.random() * faultReasons.length)];
    const feederId = Math.floor(Math.random() * 200) + 1;
    const ieeeInfo = ieeeData[reason as keyof typeof ieeeData];
    
    // Calculate confidence based on fault type and random factor
    let confidence: 'high' | 'medium' | 'low' = 'high';
    const rand = Math.random();
    if (rand < 0.7) confidence = 'high';
    else if (rand < 0.9) confidence = 'medium';
    else confidence = 'low';
    
    const now = new Date();
    const newFault: Fault = {
      id: Date.now(),
      feeder: `F-${feederId.toString().padStart(3, '0')}`,
      reason,
      timestamp: now,
      time: now,
      color: faultSeverityMap[reason],
      severity: ieeeInfo?.severity || 'moderate',
      confidence,
      status: 'Active',
      ieeeStandard: ieeeInfo?.standard || 'N/A',
      classification: ieeeInfo?.classification || 'N/A',
      diagnosticBasis: ieeeInfo?.basis || 'N/A',
      recommendedAction: ieeeInfo?.solution || 'N/A',
      iecStandard: ieeeInfo?.iecStandard || 'N/A',
      protection: ieeeInfo?.protection || 'N/A',
      ...faultData,
    };

    setFaults(prev => [...prev, newFault]);
  }, []);

  // Request resolve - moves to UnderReview (operator inspection)
  const requestResolve = useCallback((id: number) => {
    setFaults(prev =>
      prev.map(f =>
        f.id === id
          ? { ...f, status: 'UnderReview' as FaultStatus }
          : f
      )
    );
  }, []);

  // Confirm resolve - moves to Resolved with timestamp
  const confirmResolve = useCallback((id: number, action?: string) => {
    setFaults(prev =>
      prev.map(f =>
        f.id === id
          ? {
              ...f,
              status: 'Resolved' as FaultStatus,
              resolvedAt: new Date(),
              repairDuration: Math.floor((new Date().getTime() - f.timestamp.getTime()) / 1000),
              operatorAction: action || 'Operator confirmed resolution'
            }
          : f
      )
    );
    setSelectedFault(null);
  }, []);

  // Original resolve - immediate resolve (kept for backward compatibility)
  const resolveFault = useCallback((id: number) => {
    setFaults(prev => {
      const fault = prev.find(f => f.id === id);
      if (fault) {
        return prev.map(f =>
          f.id === id
            ? {
                ...f,
                status: 'Resolved' as FaultStatus,
                resolvedAt: new Date(),
                repairDuration: Math.floor((new Date().getTime() - f.timestamp.getTime()) / 1000),
                operatorAction: 'Quick resolve'
              }
            : f
        );
      }
      return prev.filter(f => f.id !== id);
    });
    setSelectedFault(null);
  }, []);

  const resolveAllFaults = useCallback(() => {
    setFaults(prev =>
      prev.map(f => ({
        ...f,
        status: 'Resolved' as FaultStatus,
        resolvedAt: new Date(),
        repairDuration: Math.floor((new Date().getTime() - f.timestamp.getTime()) / 1000),
        operatorAction: 'Bulk resolve all faults'
      }))
    );
    setSelectedFault(null);
  }, []);

  const getFaultById = useCallback((id: number) => {
    return faults.find(f => f.id === id);
  }, [faults]);

  const getAuditLog = useCallback(() => {
    return faults
      .map(f => ({
        id: f.id,
        feeder: f.feeder,
        reason: f.reason,
        status: f.status,
        timestamp: f.status === 'Resolved' && f.resolvedAt ? f.resolvedAt : f.timestamp
      }))
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [faults]);

  // Generate PDF report
  const generatePDFReport = useCallback(() => {
    const active = faults.filter(f => f.status !== 'Resolved');
    const resolved = faults.filter(f => f.status === 'Resolved');
    
    const reportContent = `
GRIDPULSE FAULT REPORT
Generated: ${new Date().toLocaleString()}
=====================================

SUMMARY
-------
Active Faults: ${active.length}
Resolved Faults: ${resolved.length}

ACTIVE FAULTS
-------------
${active.length === 0 ? 'No active faults' : active.map((f, i) => `
${i + 1}. Feeder: ${f.feeder}
   Status: ${f.status}
   Type: ${f.reason}
   Severity: ${f.severity.toUpperCase()}
   Confidence: ${f.confidence.toUpperCase()}
   IEEE Standard: ${f.ieeeStandard}
   Classification: ${f.classification}
   Diagnostic Basis: ${f.diagnosticBasis}
   Recommended Action: ${f.recommendedAction}
   IEC Standard: ${f.iecStandard}
   Protection Device: ${f.protection}
   Timestamp: ${f.timestamp.toLocaleString()}
`).join('\n')}

RESOLVED FAULTS
---------------
${resolved.length === 0 ? 'No resolved faults' : resolved.map((f, i) => `
${i + 1}. Feeder: ${f.feeder}
   Type: ${f.reason}
   Severity: ${f.severity.toUpperCase()}
   Repair Duration: ${f.repairDuration ? formatDuration(f.repairDuration) : 'N/A'}
   Resolution: ${f.operatorAction || 'N/A'}
   Resolved At: ${f.resolvedAt?.toLocaleString() || 'N/A'}
   Timestamp: ${f.timestamp.toLocaleString()}
`).join('\n')}

=====================================
GridPulse Power Grid Monitoring System
    `.trim();

    // Create and download report
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GridPulse_Fault_Report_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [faults]);

  return (
    <FaultContext.Provider value={{ 
      faults, 
      activeFaults,
      resolvedFaults,
      triggerFault, 
      resolveFault, 
      resolveAllFaults,
      requestResolve,
      confirmResolve,
      selectedFault,
      setSelectedFault,
      generatePDFReport,
      getFaultById,
      getAuditLog
    }}>
      {children}
    </FaultContext.Provider>
  );
}

// Helper function to format duration
function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${mins}m`;
}

export function useFault() {
  const context = useContext(FaultContext);
  if (!context) {
    throw new Error("useFault must be used within a FaultProvider");
  }
  return context;
}
