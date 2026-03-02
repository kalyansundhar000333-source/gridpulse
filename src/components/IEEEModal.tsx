import { Fault } from "@/contexts/FaultContext";
import { severityColors } from "@/lib/ieeeFaultMap";

interface IEEEModalProps {
  fault: Fault;
  onClose: () => void;
}

export default function IEEEModal({ fault, onClose }: IEEEModalProps) {
  const severityColor = severityColors[fault.severity as keyof typeof severityColors] || '#ff8800';
  
  const confidenceColors = {
    high: '#22c55e',
    medium: '#eab308',
    low: '#ef4444'
  };
  
  const confidenceColor = confidenceColors[fault.confidence];

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: 'rgba(0, 0, 0, 0.85)' }}
      onClick={onClose}
    >
      <div 
        className="bg-gray-900 p-6 rounded-xl w-[700px] max-h-[90vh] overflow-y-auto"
        style={{ 
          border: `2px solid ${severityColor}40`,
          boxShadow: `0 0 60px ${severityColor}30`
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <span className="text-3xl">📋</span>
            <div>
              <h3 className="text-xl font-bold text-white font-orbitron tracking-wider">
                IEEE Classification Report
              </h3>
              <p className="text-xs text-gray-400">Fault ID: {fault.id}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Fault Info */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-800/50 p-4 rounded-lg">
            <p className="text-xs text-gray-400 mb-1">Feeder</p>
            <p className="text-lg font-mono text-cyan-400">{fault.feeder}</p>
          </div>
          <div className="bg-gray-800/50 p-4 rounded-lg">
            <p className="text-xs text-gray-400 mb-1">Fault Type</p>
            <p className="text-lg font-semibold" style={{ color: severityColor }}>
              {fault.reason}
            </p>
          </div>
        </div>

        {/* Confidence Score */}
        <div className="mb-6 p-4 rounded-lg" style={{ 
          background: `${confidenceColor}10`,
          border: `1px solid ${confidenceColor}30`
        }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🎯</span>
              <span className="text-sm text-gray-400">AI Confidence Score</span>
            </div>
            <span 
              className="px-4 py-1 rounded-full text-sm font-bold"
              style={{ 
                background: `${confidenceColor}20`, 
                color: confidenceColor 
              }}
            >
              {fault.confidence.toUpperCase()} ({(fault.confidence === 'high' ? 95 : fault.confidence === 'medium' ? 75 : 50).toFixed(0)}%)
            </span>
          </div>
        </div>

        {/* IEEE Standards */}
        <div className="space-y-4">
          <div className="bg-gray-800/30 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-blue-400">📚</span>
            <p className="text-sm text-gray-400">IEEE Standard</p>
            </div>
            <p className="text-white font-semibold">{fault.ieeeStandard}</p>
          </div>

          <div className="bg-gray-800/30 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-purple-400">🏷️</span>
              <p className="text-sm text-gray-400">Classification</p>
            </div>
            <p className="text-white">{fault.classification}</p>
          </div>

          <div className="bg-gray-800/30 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-yellow-400">🔬</span>
              <p className="text-sm text-gray-400">Diagnostic Basis</p>
            </div>
            <p className="text-gray-300">{fault.diagnosticBasis}</p>
          </div>

          <div className="bg-gray-800/30 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-400">✅</span>
              <p className="text-sm text-gray-400">Recommended Action</p>
            </div>
            <p className="text-green-400">{fault.recommendedAction}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-800/30 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-orange-400">⚡</span>
                <p className="text-sm text-gray-400">IEC Standard</p>
              </div>
              <p className="text-gray-300">{fault.iecStandard}</p>
            </div>
            <div className="bg-gray-800/30 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-red-400">🛡️</span>
                <p className="text-sm text-gray-400">Protection Device</p>
              </div>
              <p className="text-gray-300">{fault.protection}</p>
            </div>
          </div>

          {/* Severity Badge */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-700">
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Severity Level:</span>
              <span 
                className="px-3 py-1 rounded-full text-xs font-bold uppercase"
                style={{ 
                  background: `${severityColor}30`, 
                  color: severityColor,
                  border: `1px solid ${severityColor}`
                }}
              >
                {fault.severity}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Generated: {new Date().toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
