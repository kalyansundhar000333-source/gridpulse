export type DemoFault = {
  id: string
  type: string
  severity: "Low" | "Medium" | "High"
  location: string
  description: string
}

export const FAULT_POOL: DemoFault[] = [
  {
    id: "F-101",
    type: "Transformer Overload",
    severity: "High",
    location: "Zone A – Substation 3",
    description: "Load exceeded safe threshold"
  },
  {
    id: "F-102",
    type: "Voltage Fluctuation",
    severity: "Medium",
    location: "Zone C – Line 11",
    description: "Unstable voltage detected"
  },
  {
    id: "F-103",
    type: "Sensor Failure",
    severity: "Low",
    location: "Zone B – Node 7",
    description: "Sensor data unavailable"
  }
]
