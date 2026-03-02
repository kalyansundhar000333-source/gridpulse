import { useState, useCallback, useEffect } from 'react';
import { useGridSimulation } from '@/hooks/useGridSimulation';
import { EnergyCoreScene } from '@/components/hub/EnergyCoreScene';
import { HubOverlay } from '@/components/hub/HubOverlay';
import { PopupPanel } from '@/components/popup/PopupPanel';
import { DashboardModule } from '@/components/modules/DashboardModule';
import { FaultsModule } from '@/components/modules/FaultsModule';
import { AIModule } from '@/components/modules/AIModule';
import { TwinModule } from '@/components/modules/TwinModule';
import { SettingsModule } from '@/components/modules/SettingsModule';
import { FaultProvider, useFault } from '@/contexts/FaultContext';
import IEEEModal from '@/components/IEEEModal';
import type { ModuleId } from '@/components/hub/OrbitButtons';
import { severityColors } from '@/lib/ieeeFaultMap';

const MODULE_CONFIG: Record<ModuleId, { title: string; accent: string }> = {
  dashboard: { title: 'Dashboard', accent: 'var(--neon-cyan)' },
  faults: { title: 'Fault Management', accent: 'var(--neon-red)' },
  ai: { title: 'AI Governance', accent: 'var(--neon-magenta)' },
  twin: { title: 'Digital Twin', accent: 'var(--neon-green)' },
  settings: { title: 'Settings', accent: '45 100% 55%' },
};

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${mins}m`;
}

const FaultListPanel = ({ onSelectFault }: { onSelectFault: (fault: any) => void }) => {
  const { activeFaults, requestResolve, confirmResolve, generatePDFReport } = useFault();

  if (activeFaults.length === 0) {
    return null;
  }

  const confidenceColors = {
    high: '#22c55e',
    medium: '#eab308',
    low: '#ef4444'
  };

  const statusColors: Record<string, { bg: string; border: string; text: string }> = {
    Active: { bg: 'rgba(220, 20, 60, 0.2)', border: 'rgba(220, 20, 60, 0.5)', text: '#ff4444' },
    UnderReview: { bg: 'rgba(234, 179, 8, 0.2)', border: 'rgba(234, 179, 8, 0.5)', text: '#eab308' },
    Resolved: { bg: 'rgba(34, 197, 94, 0.2)', border: 'rgba(34, 197, 94, 0.5)', text: '#22c55e' }
  };

  return (
    <div className="fixed top-24 right-6 z-40 w-80 max-h-[60vh] overflow-hidden flex flex-col rounded-xl" style={{
      background: 'rgba(10, 10, 30, 0.95)',
      border: '1px solid rgba(220, 20, 60, 0.3)',
      boxShadow: '0 0 30px rgba(220, 20, 60, 0.2)'
    }}>
      <div className="p-3 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-red-500 animate-pulse">⚠️</span>
          <h3 className="font-orbitron text-sm text-red-400">Faults ({activeFaults.length})</h3>
        </div>
        <button
          onClick={generatePDFReport}
          className="px-2 py-1 text-xs rounded bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 transition-colors"
          title="Generate PDF Report"
        >
          📄 Report
        </button>
      </div>
      
      <div className="overflow-y-auto flex-1 p-2 space-y-2">
        {activeFaults.map((fault) => {
          const severityColor = severityColors[fault.severity as keyof typeof severityColors] || '#ff8800';
          const confColor = confidenceColors[fault.confidence];
          const statusStyle = statusColors[fault.status] || statusColors.Active;
          
          return (
            <div 
              key={fault.id}
              className="p-3 rounded-lg cursor-pointer transition-all hover:scale-[1.02]"
              style={{ 
                background: `${fault.color}15`,
                border: `1px solid ${fault.color}40`
              }}
              onClick={() => onSelectFault(fault)}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-sm text-cyan-400">{fault.feeder}</span>
                <div className="flex items-center gap-2">
                  <span 
                    className="px-2 py-0.5 rounded text-[10px] uppercase font-bold"
                    style={{ 
                      background: `${severityColor}20`, 
                      color: severityColor 
                    }}
                  >
                    {fault.severity}
                  </span>
                  <span 
                    className="px-2 py-0.5 rounded text-[10px] uppercase font-bold"
                    style={{ 
                      background: statusStyle.bg, 
                      color: statusStyle.text 
                    }}
                  >
                    {fault.status}
                  </span>
                </div>
              </div>
              <p className="text-sm font-medium" style={{ color: fault.color }}>{fault.reason}</p>
              
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[10px] text-gray-400">Confidence:</span>
                <span 
                  className="px-2 py-0.5 rounded text-[10px] font-bold"
                  style={{ 
                    background: `${confColor}20`, 
                    color: confColor 
                  }}
                >
                  {fault.confidence.toUpperCase()}
                </span>
              </div>
              
              <p className="text-xs text-gray-500 mt-1">
                {fault.timestamp.toLocaleTimeString()}
              </p>

              <div className="mt-2 space-y-1">
                {fault.status === 'Active' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      requestResolve(fault.id);
                    }}
                    className="w-full py-1 px-2 rounded text-xs uppercase transition-all hover:bg-yellow-500/20"
                    style={{
                      background: 'rgba(234, 179, 8, 0.1)',
                      border: '1px solid rgba(234, 179, 8, 0.3)',
                      color: '#eab308'
                    }}
                  >
                    🔧 Mark as Repaired
                  </button>
                )}
                {fault.status === 'UnderReview' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      confirmResolve(fault.id, 'Operator confirmed resolution');
                    }}
                    className="w-full py-1 px-2 rounded text-xs uppercase transition-all hover:bg-green-500/20"
                    style={{
                      background: 'rgba(34, 197, 94, 0.1)',
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      color: '#22c55e'
                    }}
                  >
                    ✅ Confirm Resolution
                  </button>
                )}
                {fault.status === 'Resolved' && fault.resolvedAt && (
                  <p className="text-xs text-green-400 mt-1">
                    ✓ Resolved at {fault.resolvedAt.toLocaleTimeString()}
                    {fault.repairDuration && ` (${formatDuration(fault.repairDuration)})`}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const IndexContent = () => {
  const sim = useGridSimulation();
  const { activeFaults, triggerFault, resolveAllFaults, selectedFault, setSelectedFault, generatePDFReport } = useFault();
  const [activeModule, setActiveModule] = useState<ModuleId | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Entry animation
    setTimeout(() => setIsVisible(true), 50);
  }, []);

  const handleModuleSelect = useCallback((id: ModuleId) => {
    setActiveModule(id);
  }, []);

  const handleClose = useCallback(() => {
    setActiveModule(null);
  }, []);

  const handleTriggerFault = useCallback(() => {
    triggerFault();
    sim.injectFault();
  }, [triggerFault, sim.injectFault]);

  const handleResolveAllFaults = useCallback(() => {
    resolveAllFaults();
    sim.resolveAllFaults();
  }, [resolveAllFaults, sim.resolveAllFaults]);

  const handleSelectFault = useCallback((fault: any) => {
    setSelectedFault(fault);
  }, [setSelectedFault]);

  const isFaultActive = activeFaults.length > 0;

  return (
    <div 
      className="min-h-screen relative overflow-hidden bg-background"
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'scale(1)' : 'scale(0.95)',
        transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
      }}
    >
      {/* 3D Scene */}
      <EnergyCoreScene
        gridHealth={sim.gridHealth}
        riskScore={sim.riskScore}
        avgVoltage={sim.avgVoltage}
        totalPower={sim.totalPower}
        onModuleSelect={handleModuleSelect}
        activeModule={activeModule}
        fault={activeFaults.length > 0 ? activeFaults[0] : null}
        isFaultActive={isFaultActive}
      />

      {/* HUD Overlay */}
      <HubOverlay
        gridHealth={sim.gridHealth}
        riskScore={sim.riskScore}
        fatigueScore={sim.fatigueScore}
        trainingMode={sim.trainingMode}
        assistedMode={sim.assistedMode}
        activeModule={activeModule}
      />

      {/* Fault List Panel */}
      <FaultListPanel onSelectFault={handleSelectFault} />

      {/* Fault Control Buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex gap-3">
        <button
          onClick={handleTriggerFault}
          className="px-4 py-2 rounded-lg font-orbitron text-xs tracking-wider uppercase transition-all duration-300"
          style={{
            background: 'rgba(220, 38, 38, 0.2)',
            border: '1px solid rgba(220, 38, 38, 0.5)',
            color: '#ff4444',
            boxShadow: activeFaults.length > 0 ? '0 0 20px rgba(220, 38, 38, 0.5)' : 'none',
          }}
        >
          ⚠️ Trigger Fault ({activeFaults.length})
        </button>
        <button
          onClick={handleResolveAllFaults}
          disabled={activeFaults.length === 0}
          className="px-4 py-2 rounded-lg font-orbitron text-xs tracking-wider uppercase transition-all duration-300 disabled:opacity-50"
          style={{
            background: 'rgba(34, 197, 94, 0.2)',
            border: '1px solid rgba(34, 197, 94, 0.5)',
            color: '#22c55e',
          }}
        >
          ✅ Resolve All ({activeFaults.length})
        </button>
      </div>

      {/* Fault Alert Banner */}
      {activeFaults.length > 0 && (
        <div 
          className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg animate-pulse"
          style={{
            background: 'rgba(220, 20, 60, 0.15)',
            border: '1px solid rgba(220, 20, 60, 0.5)',
            boxShadow: '0 0 30px rgba(220, 20, 60, 0.3)',
          }}
        >
          <span className="font-orbitron text-sm tracking-wider text-red-400">
            ⚠️ {activeFaults.length} ACTIVE FAULT{activeFaults.length > 1 ? 'S' : ''} DETECTED
          </span>
        </div>
      )}

      {/* IEEE Modal */}
      {selectedFault && (
        <IEEEModal 
          fault={selectedFault} 
          onClose={() => setSelectedFault(null)} 
        />
      )}

      {/* Module Popups */}
      {activeModule && (
        <PopupPanel
          title={MODULE_CONFIG[activeModule].title}
          onClose={handleClose}
          accentColor={MODULE_CONFIG[activeModule].accent}
        >
          {activeModule === 'dashboard' && (
            <DashboardModule
              gridHealth={sim.gridHealth}
              riskScore={sim.riskScore}
              avgVoltage={sim.avgVoltage}
              totalCurrent={sim.totalCurrent}
              totalPower={sim.totalPower}
              feeders={sim.feeders}
              operatorConfidence={sim.operatorConfidence}
              fatigueScore={sim.fatigueScore}
            />
          )}
          {activeModule === 'faults' && (
            <FaultsModule
              feeders={sim.feeders}
              faultHistory={sim.faultHistory}
              activeFaults={sim.activeFaults}
              injectFault={sim.injectFault}
              resolveFault={sim.resolveFault}
              resolveAllFaults={sim.resolveAllFaults}
              exportFaultCSV={sim.exportFaultCSV}
              alertLevel={sim.alertLevel}
              alertThrottleReason={sim.alertThrottleReason}
            />
          )}
          {activeModule === 'ai' && (
            <AIModule
              riskScore={sim.riskScore}
              baseline={sim.baseline}
              anomalies={sim.anomalies}
              recommendations={sim.aiRecommendations}
              assistedMode={sim.assistedMode}
              trainingMode={sim.trainingMode}
              operatorConfidence={sim.operatorConfidence}
              fatigueScore={sim.fatigueScore}
              fatigueExplanation={sim.fatigueExplanation}
            />
          )}
          {activeModule === 'twin' && (
            <TwinModule
              feeders={sim.feeders}
              avgVoltage={sim.avgVoltage}
              totalCurrent={sim.totalCurrent}
              totalPower={sim.totalPower}
              gridHealth={sim.gridHealth}
              onResolveFault={sim.resolveFault}
            />
          )}
          {activeModule === 'settings' && (
            <SettingsModule
              speed={sim.speed}
              setSpeed={sim.setSpeed}
              running={sim.running}
              setRunning={sim.setRunning}
              trainingMode={sim.trainingMode}
              setTrainingMode={sim.setTrainingMode}
              assistedMode={sim.assistedMode}
              generateReport={sim.generateShiftReport}
            />
          )}
        </PopupPanel>
      )}
    </div>
  );
};

const Index = () => {
  return (
    <FaultProvider>
      <IndexContent />
    </FaultProvider>
  );
};

export default Index;
