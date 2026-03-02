/**
 * IEEE Fault Mapping - Standard Compliant
 * Based on IEEE Std 1159 (Power Quality) and IEEE Std 242 (Protection & Coordination)
 */

export const ieeeData = {
  Overload: {
    standard: "IEEE Std 242-2001",
    classification: "Thermal Overcurrent Condition",
    category: "Overload",
    basis: "Current exceeds rated transformer capacity for sustained duration (>100% rated load)",
    solution: "Load redistribution or transformer capacity upgrade. Consider implementing demand response.",
    severity: "moderate",
    iecStandard: "IEC 60947",
    protection: "Inverse-time overcurrent relay (51)",
    coordination: "Selective coordination with downstream protective devices"
  },
  Undervoltage: {
    standard: "IEEE Std 1159-2019",
    classification: "Voltage Sag (Sustained)",
    category: "Undervoltage",
    basis: "RMS voltage below 0.9 pu (207V for 230V system) for extended duration (>1 minute)",
    solution: "Feeder impedance inspection and transformer tap adjustment. Check load distribution.",
    severity: "moderate",
    iecStandard: "IEC 61000-4-11",
    protection: "Undervoltage relay (27)",
    coordination: "Time-delayed pickup coordination"
  },
  Overvoltage: {
    standard: "IEEE Std 1159-2019",
    classification: "Voltage Swell",
    category: "Overvoltage",
    basis: "RMS voltage above 1.1 pu (253V for 230V system)",
    solution: "AVR inspection and protection review. Verify capacitor bank operation.",
    severity: "high",
    iecStandard: "IEC 61000-4-11",
    protection: "Overvoltage relay (59)",
    coordination: "Coordination with surge protective devices"
  },
  "Short Circuit": {
    standard: "IEEE Std 242-2001",
    classification: "Symmetrical Fault Current Event",
    category: "Fault",
    basis: "Voltage collapse (<20% nominal) with significant current spike (>10x rated)",
    solution: "Isolate faulted section and repair conductor/insulation. Perform fault location survey.",
    severity: "critical",
    iecStandard: "IEC 60909",
    protection: "Instantaneous overcurrent (50), Distance relay (21)",
    coordination: "Zone-selective interlocking for fast clearing"
  },
  "Line Break": {
    standard: "IEEE Std 3003",
    classification: "Open-Conductor Fault",
    category: "Fault",
    basis: "Zero voltage and zero current condition on affected phase",
    solution: "Locate conductor discontinuity and restore line. Inspect for physical damage.",
    severity: "critical",
    iecStandard: "IEC 60255",
    protection: "Open-pole detector, Breaker failure relay (50BF)",
    coordination: "Automatic section isolation"
  }
};

// Color mapping for severity
export const severityColors = {
  critical: "#dc143c",
  high: "#ff4444",
  moderate: "#ff8800",
  low: "#22c55e"
};

export type FaultType = keyof typeof ieeeData;
