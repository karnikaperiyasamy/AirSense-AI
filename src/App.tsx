import React, { useState } from 'react';
import { useSimulation } from './hooks/useSimulation';
import { Navbar, ActiveTab } from './components/common/Navbar';
import { AssumptionsModal } from './components/common/AssumptionsModal';
import { DemoModal } from './components/common/DemoModal';
import { OverviewPage } from './pages/OverviewPage';
import { VirtualRoomPage } from './pages/VirtualRoomPage';
import { AIControlCenterPage } from './pages/AIControlCenterPage';
import { EnergyAnalyticsPage } from './pages/EnergyAnalyticsPage';
import { ExperimentLabPage } from './pages/ExperimentLabPage';
import { PerformanceReportPage } from './pages/PerformanceReportPage';
import { SettingsPage } from './pages/SettingsPage';
import { Sparkles, X, ShieldAlert } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [isAssumptionsOpen, setIsAssumptionsOpen] = useState<boolean>(false);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(true);

  const {
    config,
    updateConfig,
    isRunning,
    setIsRunning,
    timeMultiplier,
    setTimeMultiplier,
    formattedTime,
    roomState,
    fanState,
    powerMetrics,
    baselineMetrics,
    energyComparison,
    recommendation,
    events,
    history,
    setTemperature,
    setHumidity,
    addPerson,
    removePerson,
    setManualFanSpeed,
    setControlMode,
    setAirflowDirection,
    resetSimulation,
    demoActive,
    demoStep,
    demoMessage,
    startGuidedDemo,
    nextDemoStep,
    cancelDemo,
  } = useSimulation();

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-navy-950 font-sans">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isRunning={isRunning}
        setIsRunning={setIsRunning}
        timeMultiplier={timeMultiplier}
        setTimeMultiplier={setTimeMultiplier}
        formattedTime={formattedTime}
        onReset={resetSimulation}
        onStartDemo={() => {
          setShowOnboarding(false);
          startGuidedDemo();
        }}
        onOpenAssumptions={() => setIsAssumptionsOpen(true)}
      />

      {/* First-Launch Onboarding Banner */}
      {showOnboarding && !demoActive && (
        <div className="bg-gradient-to-r from-cyan-950/80 via-navy-900 to-blue-950/80 border-b border-cyan-500/30 px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center space-x-2 text-cyan-300">
              <Sparkles className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              <span>
                <strong>Welcome to AirSense AI:</strong> This software-only prototype demonstrates adaptive fan control and energy optimization for atomQUEST 2026.
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  setShowOnboarding(false);
                  startGuidedDemo();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs shadow-glow-cyan transition-all"
              >
                Start Guided Demo
              </button>
              <button
                onClick={() => setShowOnboarding(false)}
                className="text-slate-400 hover:text-slate-200 transition-colors p-1"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Page Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && (
          <OverviewPage
            roomState={roomState}
            fanState={fanState}
            powerMetrics={powerMetrics}
            baselineMetrics={baselineMetrics}
            energyComparison={energyComparison}
            recommendation={recommendation}
            events={events}
            isRunning={isRunning}
            onToggleRunning={() => setIsRunning(!isRunning)}
            onNavigateToRoom={() => setActiveTab('room')}
            onSetControlMode={setControlMode}
            onSetManualFanSpeed={setManualFanSpeed}
          />
        )}

        {activeTab === 'room' && (
          <VirtualRoomPage
            roomState={roomState}
            fanState={fanState}
            recommendation={recommendation}
            onSetTemperature={setTemperature}
            onSetHumidity={setHumidity}
            onAddPerson={addPerson}
            onRemovePerson={removePerson}
            onSetManualFanSpeed={setManualFanSpeed}
            onSetControlMode={setControlMode}
            onSetAirflowDirection={setAirflowDirection}
          />
        )}

        {activeTab === 'ai' && (
          <AIControlCenterPage
            roomState={roomState}
            fanState={fanState}
            recommendation={recommendation}
            config={config}
            onUpdateConfig={updateConfig}
          />
        )}

        {activeTab === 'energy' && (
          <EnergyAnalyticsPage
            powerMetrics={powerMetrics}
            baselineMetrics={baselineMetrics}
            energyComparison={energyComparison}
            history={history}
            config={config}
          />
        )}

        {activeTab === 'experiment' && (
          <ExperimentLabPage config={config} />
        )}

        {activeTab === 'report' && (
          <PerformanceReportPage
            roomState={roomState}
            fanState={fanState}
            powerMetrics={powerMetrics}
            baselineMetrics={baselineMetrics}
            energyComparison={energyComparison}
            config={config}
            events={events}
            history={history}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPage
            config={config}
            onUpdateConfig={updateConfig}
            onResetSimulation={resetSimulation}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-navy-950 py-4 px-4 text-center text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>AirSense AI — Adaptive Airflow & Energy Optimization System</span>
          <span className="font-mono text-[11px] text-cyan-400/80">atomQUEST 2026 Fan Track Prototype • Round 2 Submission</span>
          <button
            onClick={() => setIsAssumptionsOpen(true)}
            className="text-slate-400 hover:text-cyan-300 underline transition-colors"
          >
            Assumptions & Scope Disclosures
          </button>
        </div>
      </footer>

      {/* Modals */}
      <AssumptionsModal
        isOpen={isAssumptionsOpen}
        onClose={() => setIsAssumptionsOpen(false)}
      />

      <DemoModal
        isOpen={demoActive}
        step={demoStep}
        message={demoMessage}
        onNext={nextDemoStep}
        onCancel={cancelDemo}
      />
    </div>
  );
}

export default App;
