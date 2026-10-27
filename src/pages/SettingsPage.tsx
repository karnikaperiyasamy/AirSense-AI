import React, { useState } from 'react';
import { SimulationConfig, ComfortPreference, FanSpeedLevel } from '../types/simulation';
import { DEFAULT_CONFIG, clearStoredData } from '../services/storageService';
import {
  Settings as SettingsIcon,
  RotateCcw,
  Save,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  ShieldCheck,
  Zap,
  Thermometer,
  Clock,
} from 'lucide-react';

interface SettingsPageProps {
  config: SimulationConfig;
  onUpdateConfig: (newConfig: Partial<SimulationConfig>) => void;
  onResetSimulation: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  config,
  onUpdateConfig,
  onResetSimulation,
}) => {
  const [formState, setFormState] = useState<SimulationConfig>({ ...config });
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validate inputs
    if (formState.tempComfortMin >= formState.tempComfortMax) {
      setValidationError('Comfort Minimum temperature must be lower than Comfort Maximum temperature.');
      return;
    }
    if (formState.tempComfortMax >= formState.tempHighThreshold) {
      setValidationError('Comfort Maximum temperature must be lower than High Heat threshold.');
      return;
    }
    if (formState.occupancyTimeoutSec < 5 || formState.occupancyTimeoutSec > 300) {
      setValidationError('Occupancy timeout must be between 5 and 300 seconds.');
      return;
    }
    if (formState.fanRatedPowerBLDC < 15 || formState.fanRatedPowerBLDC > 120) {
      setValidationError('BLDC fan rated power must be between 15W and 120W.');
      return;
    }

    onUpdateConfig(formState);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleRestoreDefaults = () => {
    if (window.confirm('Restore all simulation settings to engineering factory defaults?')) {
      setFormState({ ...DEFAULT_CONFIG });
      onUpdateConfig(DEFAULT_CONFIG);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    }
  };

  const handleClearAllStorage = () => {
    if (window.confirm('Clear all stored simulation records and experiment history from LocalStorage?')) {
      clearStoredData();
      onResetSimulation();
      setFormState({ ...DEFAULT_CONFIG });
      onUpdateConfig(DEFAULT_CONFIG);
      alert('Local storage data cleared and simulation reset to baseline.');
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in max-w-4xl mx-auto">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center space-x-2">
            <SettingsIcon className="w-6 h-6 text-cyan-400" />
            <span>Simulation Engine Configuration & Thresholds</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Tune control parameters, comfort sensitivity, baseline characteristics, and energy ratings
          </p>
        </div>

        <button
          onClick={handleRestoreDefaults}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-navy-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restore Defaults</span>
        </button>
      </div>

      {/* Validation Error Banner */}
      {validationError && (
        <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Saved Success Notice */}
      {savedNotice && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center space-x-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Settings successfully saved and persisted to LocalStorage!</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Group 1: Thermal & Comfort Thresholds */}
        <div className="p-5 sm:p-6 rounded-2xl glass-panel border border-slate-700/60 shadow-xl space-y-4">
          <div className="flex items-center space-x-2 text-sm font-bold text-white pb-3 border-b border-slate-700/60">
            <Thermometer className="w-4 h-4 text-cyan-400" />
            <span>Thermal Comfort & Environmental Thresholds</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {/* Comfort Min Temp */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Comfort Minimum Temp (°C)
              </label>
              <input
                type="number"
                step="0.5"
                min="16"
                max="26"
                value={formState.tempComfortMin}
                onChange={(e) => setFormState({ ...formState, tempComfortMin: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Below this, gentle circulation runs</span>
            </div>

            {/* Comfort Max Temp */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Comfort Maximum Temp (°C)
              </label>
              <input
                type="number"
                step="0.5"
                min="22"
                max="30"
                value={formState.tempComfortMax}
                onChange={(e) => setFormState({ ...formState, tempComfortMax: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Target threshold for moderate breeze</span>
            </div>

            {/* High Heat Threshold */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                High Heat Threshold (°C)
              </label>
              <input
                type="number"
                step="0.5"
                min="27"
                max="36"
                value={formState.tempHighThreshold}
                onChange={(e) => setFormState({ ...formState, tempHighThreshold: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Triggers peak speed (Level 5)</span>
            </div>

            {/* Humidity Upper Comfort */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Humidity Comfort Limit (%)
              </label>
              <input
                type="number"
                step="1"
                min="40"
                max="85"
                value={formState.humidityComfortMax}
                onChange={(e) => setFormState({ ...formState, humidityComfortMax: parseInt(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Higher RH boosts fan speed</span>
            </div>

            {/* Hysteresis Band */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Hysteresis Deadband (±°C)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.2"
                max="2.0"
                value={formState.hysteresisBandC}
                onChange={(e) => setFormState({ ...formState, hysteresisBandC: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Damps rapid cycling oscillations</span>
            </div>

            {/* User Comfort Preference */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Comfort Optimization Bias
              </label>
              <select
                value={formState.comfortPreference}
                onChange={(e) => setFormState({ ...formState, comfortPreference: e.target.value as ComfortPreference })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-sans text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="comfort_first">Comfort First (Aggressive Cooling)</option>
                <option value="balanced">Balanced (Optimal Trade-off)</option>
                <option value="energy_saver">Energy Saver (Strict Conservation)</option>
              </select>
              <span className="text-[10px] text-slate-500 mt-1 block">Adjusts target threshold offsets</span>
            </div>
          </div>
        </div>

        {/* Group 2: Occupancy & Energy Standby Rules */}
        <div className="p-5 sm:p-6 rounded-2xl glass-panel border border-slate-700/60 shadow-xl space-y-4">
          <div className="flex items-center space-x-2 text-sm font-bold text-white pb-3 border-b border-slate-700/60">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Occupancy Timeout & Standby Conservation</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {/* Occupancy Timeout */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Occupancy Vacancy Timeout (seconds)
              </label>
              <input
                type="number"
                step="5"
                min="5"
                max="300"
                value={formState.occupancyTimeoutSec}
                onChange={(e) => setFormState({ ...formState, occupancyTimeoutSec: parseInt(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Delay before auto downshift</span>
            </div>

            {/* Eco Speed When Unoccupied */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Unoccupied Eco Mode Speed
              </label>
              <select
                value={formState.ecoSpeedWhenUnoccupied}
                onChange={(e) => setFormState({ ...formState, ecoSpeedWhenUnoccupied: parseInt(e.target.value) as FanSpeedLevel })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-sans text-white focus:outline-none focus:border-cyan-400"
              >
                <option value={0}>Speed 0 (Complete Standby 0.8W)</option>
                <option value={1}>Speed 1 (Gentle Background Circulation)</option>
              </select>
              <span className="text-[10px] text-slate-500 mt-1 block">Behavior when room is empty</span>
            </div>

            {/* Electricity Rate */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Electricity Tariff Rate ($/kWh)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.05"
                max="0.80"
                value={formState.electricityRatePerKwh}
                onChange={(e) => setFormState({ ...formState, electricityRatePerKwh: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-mono text-white focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Used for cost savings calculations</span>
            </div>
          </div>
        </div>

        {/* Group 3: Fan Hardware Specs & Baseline Model */}
        <div className="p-5 sm:p-6 rounded-2xl glass-panel border border-slate-700/60 shadow-xl space-y-4">
          <div className="flex items-center space-x-2 text-sm font-bold text-white pb-3 border-b border-slate-700/60">
            <Zap className="w-4 h-4 text-purple-400" />
            <span>Motor Rating & Baseline Comparison Models</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {/* BLDC Rated Power */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                AirSense BLDC Motor Rated Max (W)
              </label>
              <input
                type="number"
                step="1"
                min="20"
                max="80"
                value={formState.fanRatedPowerBLDC}
                onChange={(e) => setFormState({ ...formState, fanRatedPowerBLDC: parseInt(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-mono text-cyan-300 focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Speed 5 max draw (~50W typical)</span>
            </div>

            {/* Baseline Induction Rated Power */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Baseline Induction Fan Rated Max (W)
              </label>
              <input
                type="number"
                step="1"
                min="40"
                max="120"
                value={formState.fanRatedPowerBaseline}
                onChange={(e) => setFormState({ ...formState, fanRatedPowerBaseline: parseInt(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-mono text-slate-300 focus:outline-none focus:border-cyan-400"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Standard induction benchmark (~75W)</span>
            </div>

            {/* Baseline Fixed Speed */}
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Baseline Fixed Speed Setting
              </label>
              <select
                value={formState.baselineSpeed}
                onChange={(e) => setFormState({ ...formState, baselineSpeed: parseInt(e.target.value) as FanSpeedLevel })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-sans text-white focus:outline-none focus:border-cyan-400"
              >
                <option value={1}>Fixed Speed 1 (Low)</option>
                <option value={2}>Fixed Speed 2 (Med-Low)</option>
                <option value={3}>Fixed Speed 3 (Standard User Habit)</option>
                <option value={4}>Fixed Speed 4 (Med-High)</option>
                <option value={5}>Fixed Speed 5 (Constant Max)</option>
              </select>
              <span className="text-[10px] text-slate-500 mt-1 block">Speed used for baseline comparisons</span>
            </div>

            {/* Baseline Comparison Mode */}
            <div className="sm:col-span-2 lg:col-span-3 pt-2 border-t border-slate-800">
              <label className="block text-slate-400 mb-1.5 font-medium">
                Baseline Comparison Mode (Engineering Audit Control)
              </label>
              <select
                value={formState.baselineComparisonMode}
                onChange={(e) => setFormState({ ...formState, baselineComparisonMode: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 font-sans text-white focus:outline-none focus:border-cyan-400 text-xs font-semibold"
              >
                <option value="identical_fan">
                  Identical Fan (Pure Algorithmic Optimization — BLDC 50W vs Fixed BLDC 50W) [Recommended for Fair Evaluation]
                </option>
                <option value="legacy_induction">
                  Cross-Technology Comparison (Hardware + Software — BLDC 50W vs Legacy AC Induction 75W)
                </option>
              </select>
              <span className="text-[11px] text-cyan-400 mt-1 block">
                • <strong>Identical Fan</strong> ensures motor efficiency is NOT falsely attributed to the control algorithm.
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={handleClearAllStorage}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear LocalStorage Data</span>
          </button>

          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs sm:text-sm shadow-glow-cyan transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save & Apply Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};
