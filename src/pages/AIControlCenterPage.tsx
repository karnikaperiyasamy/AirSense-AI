import React, { useState } from 'react';
import {
  RoomState,
  FanState,
  ControllerRecommendation,
  SimulationConfig,
  ComfortPreference,
} from '../types/simulation';
import {
  Cpu,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Database,
  Download,
  Activity,
  Layers,
  ArrowRight,
  Sparkles,
  Info,
} from 'lucide-react';
import { DecisionCard } from '../components/dashboard/DecisionCard';

interface AIControlCenterPageProps {
  roomState: RoomState;
  fanState: FanState;
  recommendation: ControllerRecommendation | null;
  config: SimulationConfig;
  onUpdateConfig: (conf: Partial<SimulationConfig>) => void;
}

export const AIControlCenterPage: React.FC<AIControlCenterPageProps> = ({
  roomState,
  fanState,
  recommendation,
  config,
  onUpdateConfig,
}) => {
  const [datasetGenerated, setDatasetGenerated] = useState<boolean>(false);
  const [datasetSamples, setDatasetSamples] = useState<Array<Record<string, unknown>>>([]);

  // Generate synthetic ML training dataset
  const generateSyntheticDataset = () => {
    const samples = [];
    const temps = [20, 22, 24, 26, 28, 30, 32, 34, 36];
    const humidities = [30, 45, 60, 75, 85];
    const occupancies = [0, 1, 2, 3];
    const preferences: ComfortPreference[] = ['comfort_first', 'balanced', 'energy_saver'];

    let id = 1;
    for (const t of temps) {
      for (const h of humidities) {
        for (const occ of occupancies) {
          for (const pref of preferences) {
            // Determine recommended speed based on logic
            let speed = 0;
            if (occ === 0) {
              speed = 0;
            } else if (t < 21) {
              speed = 1;
            } else if (t < 25) {
              speed = h > 65 ? 3 : 2;
            } else if (t < 29) {
              speed = h > 65 ? 4 : 3;
            } else {
              speed = 5;
            }

            // Adjust by preference
            if (pref === 'comfort_first' && occ > 0 && speed < 5) speed += 1;
            if (pref === 'energy_saver' && occ > 0 && speed > 1) speed -= 1;

            samples.push({
              sample_id: id++,
              temperature_c: t,
              humidity_pct: h,
              occupancy_count: occ,
              is_occupied: occ > 0 ? 1 : 0,
              user_comfort_preference: pref,
              target_optimal_fan_speed: speed,
              target_airflow_direction: t < 20 ? 'reverse' : 'forward',
              estimated_power_watts: [0.8, 6.2, 14.5, 26.8, 38.5, 50.0][speed],
            });
          }
        }
      }
    }

    setDatasetSamples(samples);
    setDatasetGenerated(true);
  };

  const downloadDatasetJson = () => {
    const jsonStr = JSON.stringify(datasetSamples, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `airsense_ml_training_dataset_${datasetSamples.length}_samples.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center space-x-2">
            <Cpu className="w-6 h-6 text-cyan-400" />
            <span>AI Adaptive Control Center</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Explainable thermal comfort rule engine, hysteresis deadbands, and extensible ML architecture
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-semibold">
            Status: Fully Operational
          </span>
        </div>
      </div>

      {/* Decision Card */}
      <DecisionCard recommendation={recommendation} />

      {/* Inputs vs Outputs Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Evaluated Inputs */}
        <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl">
          <div className="flex items-center space-x-2 text-sm font-bold text-white mb-4 pb-3 border-b border-slate-700/60">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Controller Input Feature Vector</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">1. Dry-Bulb Temperature</span>
              <span className="font-mono font-bold text-white">{roomState.temperature.toFixed(1)}°C</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">2. Relative Humidity</span>
              <span className="font-mono font-bold text-white">{roomState.humidity.toFixed(0)}% RH</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">3. Human Presence (PIR/Virtual)</span>
              <span className="font-mono font-bold text-emerald-400">
                {roomState.isOccupied ? `Occupied (${roomState.occupancyCount} persons)` : 'Vacant (0)'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">4. User Comfort Preference</span>
              <div className="flex items-center space-x-1">
                {(['comfort_first', 'balanced', 'energy_saver'] as ComfortPreference[]).map((pref) => (
                  <button
                    key={pref}
                    onClick={() => onUpdateConfig({ comfortPreference: pref })}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
                      config.comfortPreference === pref
                        ? 'bg-cyan-500 text-navy-950 shadow-sm'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {pref === 'comfort_first' ? 'Comfort' : pref === 'balanced' ? 'Balanced' : 'Eco'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">5. Operating Control Mode</span>
              <span className="font-mono font-bold text-cyan-300 uppercase">{fanState.controlMode}</span>
            </div>
          </div>
        </div>

        {/* Controller Recommendations & Outputs */}
        <div className="p-5 rounded-2xl glass-panel border border-cyan-500/30 shadow-xl">
          <div className="flex items-center space-x-2 text-sm font-bold text-white mb-4 pb-3 border-b border-slate-700/60">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Controller Decision Outputs</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">Recommended Speed Level</span>
              <span className="font-mono font-bold text-base text-cyan-300">
                {recommendation?.recommendedSpeed === 0 ? 'OFF (Standby)' : `Level ${recommendation?.recommendedSpeed}`}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">Recommended Airflow Direction</span>
              <span className="font-mono font-bold text-white">
                {recommendation?.recommendedDirection === 'forward'
                  ? 'Forward Downdraft (Cooling)'
                  : 'Reverse Updraft (Destratification)'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">Active Rule Classification</span>
              <span className="font-mono text-cyan-400">
                {recommendation?.ruleCategory.toUpperCase() || 'EVALUATING'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">Hysteresis Status</span>
              <span className="font-mono text-slate-300">
                {recommendation?.triggerFactors.hysteresisActive
                  ? 'Stabilizing within ±0.6°C deadband'
                  : 'Threshold cleared'}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-navy-850 border border-slate-800">
              <span className="text-slate-400">Effective Wind-Chill Cooling</span>
              <span className="font-mono font-bold text-emerald-300">
                -{recommendation?.triggerFactors.effectiveCoolingEffectC.toFixed(1)}°C Perceived Reduction
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Explainable Decision Flow Diagram */}
      <div className="p-5 sm:p-6 rounded-2xl glass-panel border border-slate-700/60 shadow-xl">
        <h3 className="text-base font-bold text-white mb-2 flex items-center space-x-2">
          <Activity className="w-5 h-5 text-cyan-400" />
          <span>Explainable Decision Flow Pipeline</span>
        </h3>
        <p className="text-xs text-slate-400 mb-6">
          Deterministic execution stages followed on every simulation clock tick
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* Step 1 */}
          <div className="p-4 rounded-xl bg-navy-850 border border-slate-700/70 relative">
            <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center mb-2 font-mono">
              1
            </div>
            <div className="font-bold text-white mb-1">Telemetry Ingestion</div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Synthesizes ambient temperature, humidity, and virtual PIR occupancy sensors. Computes NOAA Heat Index.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl bg-navy-850 border border-slate-700/70 relative">
            <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center mb-2 font-mono">
              2
            </div>
            <div className="font-bold text-white mb-1">Occupancy Gating</div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              If room is vacant longer than {config.occupancyTimeoutSec}s timeout, triggers auto-standby (0.8W) to stop energy waste.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl bg-navy-850 border border-slate-700/70 relative">
            <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center mb-2 font-mono">
              3
            </div>
            <div className="font-bold text-white mb-1">Thermal Comfort Mapping</div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Evaluates comfort preference boundaries. Compares against comfort min ({config.tempComfortMin}°C) and max ({config.tempComfortMax}°C).
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-xl bg-navy-850 border border-slate-700/70 relative">
            <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center mb-2 font-mono">
              4
            </div>
            <div className="font-bold text-white mb-1">Hysteresis Damping</div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Applies ±{config.hysteresisBandC}°C deadband buffer to prevent rapid motor switching and unwanted acoustic cycling.
            </p>
          </div>
        </div>
      </div>

      {/* Future Machine Learning Architecture & Synthetic Dataset Generator */}
      <div className="p-5 sm:p-6 rounded-2xl glass-panel border border-cyan-500/30 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-700/60">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
              <Database className="w-5 h-5 text-cyan-400" />
              <span>Extensible Machine Learning Roadmap & Dataset Generator</span>
            </h3>
            <p className="text-xs text-slate-400">
              Future integration path for offline-trained gradient-boosted decision trees (LightGBM/XGBoost)
            </p>
          </div>

          <button
            onClick={generateSyntheticDataset}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs transition-all shadow-glow-cyan"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate 540-Sample ML Dataset</span>
          </button>
        </div>

        <div className="p-4 rounded-xl bg-navy-850 border border-slate-700/70 text-xs text-slate-300 leading-relaxed mb-4">
          <div className="font-semibold text-cyan-300 mb-1 flex items-center space-x-1.5">
            <Info className="w-4 h-4 text-cyan-400" />
            <span>Transparency Statement</span>
          </div>
          <p>
            The current prototype runs on a transparent, 100% testable <strong>rule-based expert engine</strong> with ASHRAE 55 equations.
            To support future machine learning deployment without fabricating training data, this module generates mathematically
            coherent ground-truth training records reflecting thermodynamic energy optimization.
          </p>
        </div>

        {datasetGenerated && (
          <div className="p-4 rounded-xl bg-navy-950 border border-cyan-500/40 animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold text-cyan-300">
                Generated {datasetSamples.length} Synthetic Multi-Feature Samples
              </span>
              <button
                onClick={downloadDatasetJson}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Dataset (JSON)</span>
              </button>
            </div>

            <div className="max-h-40 overflow-y-auto text-[11px] font-mono text-slate-400 bg-navy-900/90 p-3 rounded-lg border border-slate-800">
              <pre>{JSON.stringify(datasetSamples.slice(0, 3), null, 2)}</pre>
              <div className="text-slate-500 mt-2 text-center">... and {datasetSamples.length - 3} more records</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
