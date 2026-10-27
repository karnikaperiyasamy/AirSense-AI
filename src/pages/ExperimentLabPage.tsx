import React, { useState } from 'react';
import {
  ExperimentScenario,
  ExperimentResult,
  SimulationConfig,
} from '../types/simulation';
import {
  PREDEFINED_SCENARIOS,
  runFullExperiment,
} from '../simulation/experimentRunner';
import {
  FlaskConical,
  Play,
  RotateCcw,
  Download,
  CheckCircle2,
  TrendingDown,
  Layers,
  Clock,
  Sparkles,
  Zap,
  Thermometer,
  Users,
  Activity,
  FileSpreadsheet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { exportHistoricalDataToCsv, exportObjectToJson } from '../services/exportService';
import { saveExperimentResult, loadStoredExperiments } from '../services/storageService';

interface ExperimentLabPageProps {
  config: SimulationConfig;
}

export const ExperimentLabPage: React.FC<ExperimentLabPageProps> = ({ config }) => {
  const [selectedScenario, setSelectedScenario] = useState<ExperimentScenario>(PREDEFINED_SCENARIOS[0]);
  const [isRunningExp, setIsRunningExp] = useState<boolean>(false);
  const [currentResult, setCurrentResult] = useState<ExperimentResult | null>(null);
  const [savedHistory, setSavedHistory] = useState<ExperimentResult[]>(() => loadStoredExperiments());

  // Run the selected experiment
  const handleRunExperiment = () => {
    setIsRunningExp(true);
    setTimeout(() => {
      const result = runFullExperiment(selectedScenario, config);
      setCurrentResult(result);
      saveExperimentResult(result);
      setSavedHistory(loadStoredExperiments());
      setIsRunningExp(false);
    }, 400); // Brief realistic computing pause
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center space-x-2">
            <FlaskConical className="w-6 h-6 text-cyan-400" />
            <span>Experiment Laboratory & Scenario Benchmarks</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Repeatable, deterministic test scenarios (A through H) validating Adaptive vs Baseline controller performance
          </p>
        </div>

        <button
          onClick={handleRunExperiment}
          disabled={isRunningExp}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-navy-950 font-bold text-xs sm:text-sm shadow-glow-cyan transition-all disabled:opacity-50"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{isRunningExp ? 'Simulating Physics...' : `Execute ${selectedScenario.code}`}</span>
        </button>
      </div>

      {/* Scenario Selection Grid (Scenarios A through H) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {PREDEFINED_SCENARIOS.map((sc) => {
          const isSelected = selectedScenario.id === sc.id;
          return (
            <button
              key={sc.id}
              onClick={() => {
                setSelectedScenario(sc);
                setCurrentResult(null);
              }}
              className={`p-3 rounded-xl text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-cyan-500/20 border-2 border-cyan-400 shadow-glow-cyan'
                  : 'bg-navy-850/60 hover:bg-slate-800 border border-slate-700/60'
              }`}
            >
              <div>
                <span className="text-[10px] font-mono font-bold text-cyan-400 block mb-1">
                  {sc.code}
                </span>
                <span className="text-xs font-semibold text-white line-clamp-2 leading-snug">
                  {sc.name}
                </span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 font-mono mt-2 w-max">
                {sc.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Scenario Details Card */}
      <div className="p-5 rounded-2xl glass-panel border border-cyan-500/30 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300">
              {selectedScenario.code}
            </span>
            <h3 className="text-lg font-bold text-white">{selectedScenario.name}</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            {selectedScenario.description}
          </p>
          <div className="flex flex-wrap gap-3 text-xs text-slate-400">
            <div className="flex items-center space-x-1">
              <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Initial Temp: <strong>{selectedScenario.initialTemp}°C</strong></span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              <span>Occupancy: <strong>{selectedScenario.initialOccupancy}</strong></span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              <span>Duration: <strong>{selectedScenario.targetDurationSec}s</strong></span>
            </div>
          </div>
        </div>

        <button
          onClick={handleRunExperiment}
          disabled={isRunningExp}
          className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-sm shadow-glow-cyan transition-all disabled:opacity-50 flex items-center space-x-2"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{isRunningExp ? 'Running...' : 'Run Benchmark'}</span>
        </button>
      </div>

      {/* Experiment Results View */}
      {currentResult && (
        <div className="space-y-6 animate-fade-in">
          {/* Summary Scorecards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl glass-panel border border-cyan-500/30 shadow-xl">
              <div className="text-xs text-slate-400 mb-1">Adaptive Total Energy</div>
              <div className="text-2xl font-extrabold font-mono text-cyan-300">
                {currentResult.adaptiveTotalWh.toFixed(3)} Wh
              </div>
              <div className="text-[11px] text-slate-400 mt-1">BLDC motor optimization</div>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl">
              <div className="text-xs text-slate-400 mb-1">Baseline Total Energy</div>
              <div className="text-2xl font-extrabold font-mono text-slate-300">
                {currentResult.baselineTotalWh.toFixed(3)} Wh
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Fixed Speed {config.baselineSpeed}</div>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-emerald-500/40 shadow-xl glow-border-green">
              <div className="text-xs text-emerald-400 font-semibold mb-1">Net Energy Saved</div>
              <div className="text-2xl font-extrabold font-mono text-emerald-300">
                {currentResult.percentSaved >= 0 ? '+' : ''}{currentResult.percentSaved.toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-300 mt-1">
                {currentResult.netSavedWh.toFixed(3)} Wh (~${currentResult.costSavedUSD.toFixed(4)})
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl">
              <div className="text-xs text-slate-400 mb-1">Comfort Compliance</div>
              <div className="text-2xl font-extrabold font-mono text-white">
                {currentResult.comfortMaintainedPercent}%
              </div>
              <div className="text-[11px] text-cyan-400 mt-1 font-mono">
                {currentResult.decisionCount} automated control transitions
              </div>
            </div>
          </div>

          {/* Time Series Charts: Power & Fan Speeds */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Speed Timeline Chart */}
            <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
                <div>
                  <h4 className="text-sm font-bold text-white">Fan Speed Response Profile</h4>
                  <p className="text-[11px] text-slate-400">Controller response to thermal and occupancy events</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={currentResult.history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="timeSec" stroke="#64748B" fontSize={10} tickFormatter={(val) => `${val}s`} />
                    <YAxis stroke="#64748B" fontSize={10} domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0B132B', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Line
                      type="stepAfter"
                      dataKey="baselineSpeed"
                      name="Baseline Speed (Fixed)"
                      stroke="#94A3B8"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="stepAfter"
                      dataKey="adaptiveSpeed"
                      name="AirSense Speed (Adaptive)"
                      stroke="#06B6D4"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Instant Power Comparison */}
            <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
                <div>
                  <h4 className="text-sm font-bold text-white">Instantaneous Power Comparison (Watts)</h4>
                  <p className="text-[11px] text-slate-400">Power trajectory throughout benchmark execution</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={currentResult.history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="timeSec" stroke="#64748B" fontSize={10} tickFormatter={(val) => `${val}s`} />
                    <YAxis stroke="#64748B" fontSize={10} domain={[0, 75]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0B132B', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Line
                      type="monotone"
                      dataKey="baselinePowerW"
                      name="Baseline Draw (W)"
                      stroke="#94A3B8"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="adaptivePowerW"
                      name="Adaptive BLDC Draw (W)"
                      stroke="#10B981"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Export Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl glass-panel border border-cyan-500/30">
            <div className="text-xs text-slate-300">
              Completed benchmark run for <strong>{currentResult.scenarioName}</strong> ({currentResult.completedDurationSec}s elapsed).
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => exportHistoricalDataToCsv(currentResult.history, `${currentResult.scenarioId}_history.csv`)}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-navy-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Export Run CSV</span>
              </button>
              <button
                onClick={() => exportObjectToJson(currentResult, `${currentResult.scenarioId}_report.json`)}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-semibold text-cyan-300 transition-colors"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                <span>Export Run JSON</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
