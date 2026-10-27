import React from 'react';
import {
  FanSpeedLevel,
  AirflowDirection,
  ControlMode,
  RoomState,
  FanState
} from '../../types/simulation';
import {
  Thermometer,
  Droplets,
  Users,
  Plus,
  Minus,
  Wind,
  RotateCw,
  Sliders,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { FAN_SPEED_RPM_MAP } from '../../simulation/energyModel';

interface RoomControlsProps {
  roomState: RoomState;
  fanState: FanState;
  onSetTemperature: (temp: number) => void;
  onSetHumidity: (hum: number) => void;
  onAddPerson: () => void;
  onRemovePerson: () => void;
  onSetManualFanSpeed: (speed: FanSpeedLevel) => void;
  onSetControlMode: (mode: ControlMode) => void;
  onSetAirflowDirection: (dir: AirflowDirection) => void;
}

export const RoomControls: React.FC<RoomControlsProps> = ({
  roomState,
  fanState,
  onSetTemperature,
  onSetHumidity,
  onAddPerson,
  onRemovePerson,
  onSetManualFanSpeed,
  onSetControlMode,
  onSetAirflowDirection,
}) => {
  const speedLevels: FanSpeedLevel[] = [0, 1, 2, 3, 4, 5];

  return (
    <div className="w-full rounded-2xl glass-panel border border-slate-700/60 p-4 sm:p-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-700/60">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <span>Interactive Room & Control Actuators</span>
          </h3>
          <p className="text-xs text-slate-400">
            Dynamically inject thermal load, occupant transitions, or manual fan commands
          </p>
        </div>

        {/* Control Mode Toggle */}
        <div className="flex items-center space-x-1.5 p-1 rounded-xl bg-navy-950 border border-slate-700/70">
          <button
            onClick={() => onSetControlMode('auto')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              fanState.controlMode === 'auto'
                ? 'bg-cyan-500 text-navy-950 shadow-glow-cyan'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Auto Adaptive</span>
          </button>

          <button
            onClick={() => onSetControlMode('manual')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              fanState.controlMode === 'manual'
                ? 'bg-amber-500 text-navy-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Manual Override</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 1. Temperature Control */}
        <div className="p-4 rounded-xl bg-navy-850/60 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
              <Thermometer className="w-4 h-4 text-cyan-400" />
              <span>Simulated Room Temp</span>
            </span>
            <span className="font-mono text-base font-bold text-cyan-300">
              {roomState.temperature.toFixed(1)}°C
            </span>
          </div>

          <input
            type="range"
            min={16}
            max={40}
            step={0.5}
            value={roomState.temperature}
            onChange={(e) => onSetTemperature(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400 mb-3"
          />

          <div className="flex items-center justify-between text-xs text-slate-400">
            <button
              onClick={() => onSetTemperature(roomState.temperature - 0.5)}
              className="px-2.5 py-1 rounded-lg bg-navy-950 hover:bg-slate-800 border border-slate-700 flex items-center space-x-1 text-slate-200"
            >
              <Minus className="w-3 h-3" />
              <span>0.5°C</span>
            </button>
            <span className="text-[11px] font-mono">Range: 16°C — 40°C</span>
            <button
              onClick={() => onSetTemperature(roomState.temperature + 0.5)}
              className="px-2.5 py-1 rounded-lg bg-navy-950 hover:bg-slate-800 border border-slate-700 flex items-center space-x-1 text-slate-200"
            >
              <Plus className="w-3 h-3" />
              <span>0.5°C</span>
            </button>
          </div>
        </div>

        {/* 2. Humidity Control */}
        <div className="p-4 rounded-xl bg-navy-850/60 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
              <Droplets className="w-4 h-4 text-sky-400" />
              <span>Relative Humidity</span>
            </span>
            <span className="font-mono text-base font-bold text-sky-300">
              {roomState.humidity.toFixed(0)}% RH
            </span>
          </div>

          <input
            type="range"
            min={20}
            max={95}
            step={1}
            value={roomState.humidity}
            onChange={(e) => onSetHumidity(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-400 mb-3"
          />

          <div className="flex items-center justify-between text-xs text-slate-400">
            <button
              onClick={() => onSetHumidity(roomState.humidity - 5)}
              className="px-2.5 py-1 rounded-lg bg-navy-950 hover:bg-slate-800 border border-slate-700 flex items-center space-x-1 text-slate-200"
            >
              <Minus className="w-3 h-3" />
              <span>5%</span>
            </button>
            <span className="text-[11px] font-mono">Range: 20% — 95%</span>
            <button
              onClick={() => onSetHumidity(roomState.humidity + 5)}
              className="px-2.5 py-1 rounded-lg bg-navy-950 hover:bg-slate-800 border border-slate-700 flex items-center space-x-1 text-slate-200"
            >
              <Plus className="w-3 h-3" />
              <span>5%</span>
            </button>
          </div>
        </div>

        {/* 3. Occupancy Control */}
        <div className="p-4 rounded-xl bg-navy-850/60 border border-slate-700/50 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Virtual Occupancy</span>
            </span>
            <span className="font-mono text-base font-bold text-emerald-300">
              {roomState.occupancyCount} {roomState.occupancyCount === 1 ? 'Person' : 'People'}
            </span>
          </div>

          <div className="flex items-center justify-center space-x-3 my-2">
            <button
              onClick={onRemovePerson}
              disabled={roomState.occupancyCount === 0}
              className="flex-1 py-2 rounded-xl bg-navy-950 hover:bg-slate-800 border border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center space-x-1 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
              <span>Leave Room</span>
            </button>

            <button
              onClick={onAddPerson}
              className="flex-1 py-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/40 border border-emerald-500/50 flex items-center justify-center space-x-1 text-xs font-semibold text-emerald-300 transition-colors shadow-glow-green"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Enter Room</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-400 text-center">
            {roomState.isOccupied
              ? `Thermal emission: ~${roomState.occupancyCount * 85}W sensible heat`
              : 'Room is vacant (auto-standby armed)'}
          </p>
        </div>
      </div>

      {/* Fan Speed Actuator Buttons & Airflow Direction */}
      <div className="mt-6 pt-5 border-t border-slate-700/60 flex flex-wrap items-center justify-between gap-4">
        {/* Fan Speed Levels */}
        <div className="flex-1 min-w-[280px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
              <Wind className="w-4 h-4 text-cyan-400" />
              <span>Virtual Fan Speed Level</span>
            </span>
            <span className="text-xs font-mono text-cyan-300">
              {fanState.currentSpeed === 0 ? 'OFF (0 RPM)' : `Level ${fanState.currentSpeed} (${fanState.rpm} RPM)`}
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {speedLevels.map((lvl) => {
              const isActive = fanState.currentSpeed === lvl;
              return (
                <button
                  key={lvl}
                  onClick={() => onSetManualFanSpeed(lvl)}
                  className={`py-2 px-1 rounded-xl text-center transition-all ${
                    isActive
                      ? 'bg-gradient-to-b from-cyan-400 to-blue-500 text-navy-950 font-bold shadow-glow-cyan'
                      : 'bg-navy-950/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
                  }`}
                >
                  <div className="text-xs font-bold">{lvl === 0 ? 'OFF' : `L${lvl}`}</div>
                  <div className="text-[9px] font-mono opacity-80 mt-0.5">
                    {lvl === 0 ? '0 RPM' : `${FAN_SPEED_RPM_MAP[lvl]}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Airflow Direction Toggle */}
        <div className="flex flex-col sm:items-end justify-between">
          <span className="text-xs font-semibold text-slate-300 mb-2">
            Airflow Aerodynamic Mode
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onSetAirflowDirection('forward')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                fanState.airflowDirection === 'forward'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'bg-navy-950 text-slate-400 border border-slate-700 hover:text-white'
              }`}
            >
              <span>Forward (Cooling)</span>
            </button>

            <button
              onClick={() => onSetAirflowDirection('reverse')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                fanState.airflowDirection === 'reverse'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'bg-navy-950 text-slate-400 border border-slate-700 hover:text-white'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Reverse (Destrat)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
