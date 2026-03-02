import { useState } from "react"
import { FAULT_POOL, DemoFault } from "@/lib/demoFaults"

export function useDemoFault() {
  const [activeFault, setActiveFault] = useState<DemoFault | null>(null)

  const triggerFault = () => {
    const randomFault =
      FAULT_POOL[Math.floor(Math.random() * FAULT_POOL.length)]
    setActiveFault({ ...randomFault })
  }

  const resolveFault = () => {
    setActiveFault(null)
  }

  return {
    activeFault,
    triggerFault,
    resolveFault
  }
}
