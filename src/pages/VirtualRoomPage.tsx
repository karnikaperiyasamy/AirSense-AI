import React from 'react';
import {
  RoomState,
  FanState,
  FanSpeedLevel,
  AirflowDirection,
  ControlMode,
  ControllerRecommendation,
} from '../types/simulation';
import { VirtualRoomCanvas } from '../components/room/VirtualRoomCanvas';
import { RoomControls } from '../components/room/RoomControls';
import { DecisionCard } from '../components/dashboard/DecisionCard';
import { Info, Sparkles, Wind, ShieldCheck, Thermometer } from 'lucide-react';

interface VirtualRoomPageProps {
  roomState: RoomState;
  fanState: FanState;
  recommendation: ControllerRecommendation | null;
  onSetTemperature: (temp: number) => void;
  onSetHumidity: (hum: number) => void;
  onAddPerson: () => void;
  onRemovePerson: () => void;
  onSetManualFanSpeed: (speed: FanSpeedLevel) => void;
  onSetControlMode: (mode: ControlMode) => void;
  onSetAirflowDirection: (dir: AirflowDirection) => void;
}

export const VirtualRoomPage: React.FC<VirtualRoomPageProps> = ({
  roomState,
  fanState,
  recommendation,
  onSetTemperature,
  onSetHumidity,
  onAddPerson,
  onRemovePerson,
  onSetManualFanSpeed,
  onSetControlMode,
  onSetAirflowDirection,
}) => {
  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center space-x-2">
            <Wind className="w-6 h-6 text-cyan-400" />
            <span>Interactive Virtual Room Chamber</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time fluid dynamics simulation, thermal load generation, and occupant responsiveness
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono bg-navy-950 px-3 py-1.5 rounded-xl border border-slate-700">
          <span className="text-slate-400">Current Velocity:</span>
          <span className="text-cyan-300 font-bold">{roomState.airVelocityMps.toFixed(2)} m/s</span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400">Sensible Cooling ΔT:</span>
          <span className="text-emerald-400 font-bold">
            -{(roomState.heatIndex - roomState.apparentComfortTemp).toFixed(1)}°C
          </span>
        </div>
      </div>

      {/* Visual Stage */}
      <VirtualRoomCanvas roomState={roomState} fanState={fanState} />

      {/* Actuator & Interaction Panel */}
      <RoomControls
        roomState={roomState}
        fanState={fanState}
        onSetTemperature={onSetTemperature}
        onSetHumidity={onSetHumidity}
        onAddPerson={onAddPerson}
        onRemovePerson={onRemovePerson}
        onSetManualFanSpeed={onSetManualFanSpeed}
        onSetControlMode={onSetControlMode}
        onSetAirflowDirection={onSetAirflowDirection}
      />

      {/* Real-time Decision Explanation */}
      <DecisionCard recommendation={recommendation} />

      {/* Technical Thermal Comfort Card */}
      <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-slate-700/60 text-xs text-slate-300 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex items-start space-x-2.5">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 mt-0.5">
            <Thermometer className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-white mb-0.5">Apparent Temperature Index</div>
            <p className="text-slate-400 leading-relaxed">
              At <strong>{roomState.temperature.toFixed(1)}°C</strong> with <strong>{roomState.humidity.toFixed(0)}% RH</strong>,
              still air feels like <strong>{roomState.heatIndex.toFixed(1)}°C</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-2.5">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 mt-0.5">
            <Wind className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-white mb-0.5">Convective Cooling Gain</div>
            <p className="text-slate-400 leading-relaxed">
              Airflow at <strong>{roomState.airVelocityMps.toFixed(2)} m/s</strong> accelerates sweat evaporation, lowering perceived warmth to <strong>{roomState.apparentComfortTemp.toFixed(1)}°C</strong> without mechanical AC.
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-2.5">
          <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 mt-0.5">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-white mb-0.5">Occupancy Conservation</div>
            <p className="text-slate-400 leading-relaxed">
              When all occupants vacate, the system avoids wasting power on an empty space by ramping down to <strong>0.8W standby</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
