import React from 'react';
import {
  RoomState,
  FanState,
  PowerMetrics,
  BaselineMetrics,
  EnergyComparison,
  ControllerRecommendation,
  SimulationEvent,
  FanSpeedLevel,
  AirflowDirection,
  ControlMode,
} from '../types/simulation';
import {
  Thermometer,
  Droplets,
  Users,
  Wind,
  Zap,
  TrendingDown,
  RotateCw,
  Sliders,
  Play,
  Pause,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Leaf,
  Activity,
} from 'lucide-react';
import { DecisionCard } from '../components/dashboard/DecisionCard';
import { LiveEventLog } from '../components/dashboard/LiveEventLog';
import { VirtualRoomCanvas } from '../components/room/VirtualRoomCanvas';
import { FAN_SPEED_RPM_MAP } from '../simulation/energyModel';

interface OverviewPageProps {
  roomState: RoomState;
  fanState: FanState;
  powerMetrics: PowerMetrics;
  baselineMetrics: BaselineMetrics;
  energyComparison: EnergyComparison;
  recommendation: ControllerRecommendation | null;
  events: SimulationEvent[];
  isRunning: boolean;
  onToggleRunning: () => void;
  onNavigateToRoom: () => void;
  onSetControlMode: (mode: ControlMode) => void;
  onSetManualFanSpeed: (speed: FanSpeedLevel) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  roomState,
  fanState,
  powerMetrics,
  baselineMetrics,
  energyComparison,
  recommendation,
  events,
  isRunning,
  onToggleRunning,
  onNavigateToRoom,
  onSetControlMode,
  onSetManualFanSpeed,
}) => {
  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* System Status & Engine Control Bar */}
      <div className="p-3 sm:p-4 rounded-2xl glass-panel border border-slate-700/60 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
        <div className="flex items-center space-x-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isRunning ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isRunning ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
          </span>
          <span className="font-semibold text-white">
            {isRunning ? 'System Active' : 'System Paused'}
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400">
            {isRunning ? 'Closed-loop adaptive comfort and energy optimization active' : 'Engine cycles paused'}
          </span>
        </div>
        <button
          onClick={onToggleRunning}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl font-bold transition-all text-xs ${
            isRunning
              ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30'
              : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30'
          }`}
        >
          {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span>{isRunning ? 'Pause Engine' : 'Resume Engine'}</span>
        </button>
      </div>

      {/* 9 Core Primary Telemetry Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* 1. Room Temperature */}
        <div className="p-4 rounded-2xl glass-panel border border-slate-700/60 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Room Temp</span>
            <Thermometer className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white">
            {roomState.temperature.toFixed(1)}°C
          </div>
          <div className="text-[11px] text-cyan-300 font-mono mt-1">
            Feels like: {roomState.apparentComfortTemp.toFixed(1)}°C
          </div>
        </div>

        {/* 2. Room Humidity */}
        <div className="p-4 rounded-2xl glass-panel border border-slate-700/60 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Humidity</span>
            <Droplets className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white">
            {roomState.humidity.toFixed(0)}%
          </div>
          <div className="text-[11px] text-sky-300 font-mono mt-1">
            Heat Index: {roomState.heatIndex.toFixed(1)}°C
          </div>
        </div>

        {/* 3. Occupancy Status */}
        <div className="p-4 rounded-2xl glass-panel border border-slate-700/60 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Occupancy</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white flex items-center space-x-1.5">
            <span>{roomState.occupancyCount}</span>
            <span className="text-xs font-normal text-slate-400">
              {roomState.occupancyCount === 1 ? 'Person' : 'People'}
            </span>
          </div>
          <div className="text-[11px] font-semibold mt-1">
            {roomState.isOccupied ? (
              <span className="text-emerald-400">Active Presence</span>
            ) : (
              <span className="text-amber-400">Room Vacant</span>
            )}
          </div>
        </div>

        {/* 4. Virtual Fan Speed */}
        <div className="p-4 rounded-2xl glass-panel border border-slate-700/60 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Fan Speed</span>
            <Wind className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-300">
            {fanState.currentSpeed === 0 ? 'OFF' : `Level ${fanState.currentSpeed}`}
          </div>
          <div className="text-[11px] text-slate-400 font-mono mt-1">
            {fanState.rpm} RPM ({roomState.airVelocityMps.toFixed(2)} m/s)
          </div>
        </div>

        {/* 5. Airflow Direction */}
        <div className="p-4 rounded-2xl glass-panel border border-slate-700/60 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Airflow Dir</span>
            <RotateCw className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-base sm:text-lg font-bold text-white mt-0.5 truncate">
            {fanState.airflowDirection === 'forward' ? 'Downdraft' : 'Updraft'}
          </div>
          <div className="text-[11px] text-purple-300 mt-1">
            {fanState.airflowDirection === 'forward' ? 'Direct Cooling' : 'Destratification'}
          </div>
        </div>

        {/* 6. Operating Mode */}
        <div className="p-4 rounded-2xl glass-panel border border-slate-700/60 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Control Mode</span>
            <Sliders className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-base sm:text-lg font-bold text-white uppercase mt-0.5">
            {fanState.controlMode}
          </div>
          <div className="text-[11px] text-cyan-300 mt-1 flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>{fanState.controlMode === 'auto' ? 'AI Dynamic' : 'User Override'}</span>
          </div>
        </div>
      </div>

      {/* Energy Metrics Row: Instant Power, Cumulative Wh, and Savings vs Baseline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 7. Instantaneous Power */}
        <div className="p-5 rounded-2xl glass-panel border border-cyan-500/30 shadow-xl flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-1.5 text-xs text-slate-400 mb-1">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Instantaneous Electrical Power</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-300">
              {powerMetrics.instantaneousPowerWatts.toFixed(1)}{' '}
              <span className="text-base font-normal text-slate-400">Watts</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Baseline ({baselineMetrics.motorType} Speed {baselineMetrics.fixedSpeed}): <strong>{baselineMetrics.instantaneousPowerWatts.toFixed(1)}W</strong>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* 8. Cumulative Energy */}
        <div className="p-5 rounded-2xl glass-panel border border-slate-700/60 shadow-xl flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-1.5 text-xs text-slate-400 mb-1">
              <Zap className="w-4 h-4 text-sky-400" />
              <span>Simulated Energy Consumed</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white">
              {powerMetrics.cumulativeEnergyWh.toFixed(3)}{' '}
              <span className="text-base font-normal text-slate-400">Wh</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Baseline consumed: <strong>{baselineMetrics.cumulativeEnergyWh.toFixed(3)} Wh</strong>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
            <Zap className="w-6 h-6" />
          </div>
        </div>

        {/* 9. Estimated Energy Savings vs Baseline (Positive or Negative) */}
        <div className={`p-5 rounded-2xl glass-panel shadow-xl flex items-center justify-between ${
          energyComparison.energySavedPercent >= 0
            ? 'border border-emerald-500/40 glow-border-green'
            : 'border border-amber-500/40'
        }`}>
          <div>
            <div className={`flex items-center space-x-1.5 text-xs mb-1 font-semibold ${
              energyComparison.energySavedPercent >= 0 ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              <Leaf className="w-4 h-4" />
              <span>
                {energyComparison.energySavedPercent >= 0
                  ? 'Net Algorithmic Savings'
                  : 'Elevated Draw for Comfort Priority'}
              </span>
            </div>
            <div className={`text-2xl sm:text-3xl font-extrabold font-mono ${
              energyComparison.energySavedPercent >= 0 ? 'text-emerald-300' : 'text-amber-300'
            }`}>
              {energyComparison.energySavedPercent >= 0 ? '+' : ''}
              {energyComparison.energySavedPercent.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-300 mt-1 font-mono">
              Delta: <strong>{energyComparison.energySavedWh.toFixed(3)} Wh</strong> (~${energyComparison.costSavedUSD.toFixed(4)})
            </div>
          </div>
          <div className={`p-3 rounded-2xl ${
            energyComparison.energySavedPercent >= 0
              ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/15 border border-amber-500/30 text-amber-300'
          }`}>
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Real-Time Decision Explanation Banner */}
      <DecisionCard recommendation={recommendation} />

      {/* Split Section: Virtual Room Preview & Live Event Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Virtual Room Interactive Stage */}
        <div className="lg:col-span-7 flex flex-col space-y-3">
          <VirtualRoomCanvas roomState={roomState} fanState={fanState} />
          <div className="flex justify-end">
            <button
              onClick={onNavigateToRoom}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-semibold transition-all"
            >
              <span>Open Full Room Controls & Sliders</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 10. Live Event Log */}
        <div className="lg:col-span-5">
          <LiveEventLog events={events} />
        </div>
      </div>
    </div>
  );
};
