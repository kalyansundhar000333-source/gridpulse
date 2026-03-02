/**
 * GridPulse Fault Engine - IEEE Standard Compliant
 * 
 * Uses rule-based hypothesis testing for fault diagnosis
 * Based on IEEE Std 1159 (Power Quality) and IEEE Std 242 (Protection & Coordination)
 */

export const faultReasons = [
  "Overload",
  "Undervoltage", 
  "Overvoltage",
  "Short Circuit",
  "Line Break"
];

// IEEE Std 1159 severity color mapping
export const faultSeverityMap: Record<string, string> = {
  Overload: "#ff4444",
  Undervoltage: "#ff8800",
  Overvoltage: "#aa44ff",
  "Short Circuit": "#dc143c",
  "Line Break": "#8b0000"
};

/**
 * IEEE Standard Fault Classification
 * Based on measured electrical quantities
 */
export interface FaultHypothesis {
  id: string;
  name: string;
  ieeeTerm: string;
  diagnosticBasis: string;
  rejectedConditions: string[];
  confirmedCondition: string;
  recommendedAction: string;
  confidence: 'high' | 'medium' | 'low';
}

// IEEE-mapped fault reasoning data
export const faultReasoningData: Record<string, FaultHypothesis> = {
  Overload: {
    id: "H1",
    name: "Transformer Overload",
    ieeeTerm: "Thermal Overcurrent Condition (IEEE Std 242)",
    diagnosticBasis: "Current exceeds rated value for sustained duration",
    rejectedConditions: [
      "Undervoltage - current would decrease proportionally",
      "Short Circuit - voltage collapse not detected",
      "Line Break - zero current with zero voltage"
    ],
    confirmedCondition: "Load current exceeds transformer rating with normal voltage profile",
    recommendedAction: "Implement load shedding or schedule transformer capacity upgrade",
    confidence: "high"
  },
  Undervoltage: {
    id: "H2",
    name: "Undervoltage",
    ieeeTerm: "Voltage Sag - Sustained (IEEE Std 1159)",
    diagnosticBasis: "RMS voltage reduction to 0.1-0.9 pu for sustained duration",
    rejectedConditions: [
      "Overload - current would increase, not decrease",
      "Short Circuit - fault current spike would occur",
      "Line Break - no fault current flow"
    ],
    confirmedCondition: "RMS voltage below 0.9 pu with proportional current decrease",
    recommendedAction: "Inspect feeder impedance and adjust transformer tap settings",
    confidence: "high"
  },
  Overvoltage: {
    id: "H3",
    name: "Overvoltage",
    ieeeTerm: "Voltage Swell (IEEE Std 1159)",
    diagnosticBasis: "RMS voltage exceeds 1.1 pu for sustained duration",
    rejectedConditions: [
      "Undervoltage - voltage is below nominal",
      "Overload - current would be within normal range",
      "Line Break - voltage would collapse"
    ],
    confirmedCondition: "RMS voltage exceeds 1.1 pu with normal current profile",
    recommendedAction: "Review AVR settings and protection coordination",
    confidence: "high"
  },
  "Short Circuit": {
    id: "H4",
    name: "Short Circuit",
    ieeeTerm: "Symmetrical/Asymmetrical Fault (IEEE Std 242)",
    diagnosticBasis: "High fault current with voltage collapse",
    rejectedConditions: [
      "Overload - voltage would remain stable",
      "Undervoltage - current would decrease, not spike",
      "Line Break - no fault current flow"
    ],
    confirmedCondition: "Sudden voltage collapse with current surge exceeding fault thresholds",
    recommendedAction: "Isolate faulted section and conduct conductor/insulation inspection",
    confidence: "high"
  },
  "Line Break": {
    id: "H5",
    name: "Line Break",
    ieeeTerm: "Open-Conductor Fault (IEEE Std 242)",
    diagnosticBasis: "Zero voltage and zero current on affected phase",
    rejectedConditions: [
      "Overload - current would be present",
      "Undervoltage - voltage would be measurable",
      "Short Circuit - fault current would flow"
    ],
    confirmedCondition: "Zero RMS voltage and zero current indicating physical disconnection",
    recommendedAction: "Locate conductor break and restore physical connection",
    confidence: "high"
  }
};

export function generateFaultValues(reason: string) {
  switch (reason) {
    case "Overload":
      return { voltage: 220, current: 18 };
    case "Undervoltage":
      return { voltage: 170, current: 6 };
    case "Overvoltage":
      return { voltage: 260, current: 7 };
    case "Short Circuit":
      return { voltage: 100, current: 20 };
    case "Line Break":
      return { voltage: 0, current: 0 };
    default:
      return { voltage: 230, current: 8 };
  }
}

// Legacy interface for 3D components - compatible with new Fault from context
export interface FaultState {
  id: number;
  feeder?: string;
  reason: string;
  color: string;
  time: Date;
  sensor?: string;
  severity?: string;
  // IEEE reasoning data
  hypothesis?: FaultHypothesis;
}
