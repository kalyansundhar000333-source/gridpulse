import { Button } from "@/components/ui/button"
import { useDemoFault } from "@/hooks/useDemoFault"

export function FaultControlPanel() {
  const { activeFault, triggerFault, resolveFault } = useDemoFault()

  return (
    <div className="space-y-4">
      {!activeFault ? (
        <Button
          className="bg-red-600 hover:bg-red-700"
          onClick={triggerFault}
        >
          🚨 Trigger Demo Fault
        </Button>
      ) : (
        <Button
          className="bg-green-600 hover:bg-green-700"
          onClick={resolveFault}
        >
          ✅ Resolve Fault
        </Button>
      )}
    </div>
  )
}
